import json
from datetime import datetime, timedelta

from asgiref.sync import async_to_sync
from bson import ObjectId
from channels.layers import get_channel_layer
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from ..authentication import require_auth, require_role
from ..cache_utils import cache_delete, cache_get_json, cache_set_json, rate_limit
from ..models import (
    AUTO_DEACTIVATE_HOURS,
    Quiz,
    Submission,
    VIOLATION_RETENTION_DAYS,
    get_quiz_created_at,
    run_lifecycle_maintenance,
    submissions_collection,
)


def _strip_question_answers(questions):
    """Return questions without correctAnswer so students cannot inspect answers pre-submit."""
    sanitized = []
    for q in (questions or []):
        if isinstance(q, dict):
            sanitized.append({k: v for k, v in q.items() if k != 'correctAnswer'})
        else:
            sanitized.append(q)
    return sanitized


def serialize_quiz(quiz, include_answers=True, submissions_count=None):
    """Convert MongoDB quiz to JSON-serializable format with lifecycle metadata"""
    quiz = dict(quiz)
    quiz_id = str(quiz['_id'])
    quiz['_id'] = quiz_id
    quiz['id'] = quiz_id  # Add 'id' field for frontend compatibility
    quiz['teacher_id'] = str(quiz['teacher_id'])
    if not include_answers:
        quiz['questions'] = _strip_question_answers(quiz.get('questions'))
    if submissions_count is not None:
        quiz['submissions_count'] = int(submissions_count)

    created_dt = get_quiz_created_at(quiz)
    expires_dt = created_dt + timedelta(days=VIOLATION_RETENTION_DAYS)
    quiz['created_at'] = created_dt.isoformat() + 'Z'
    quiz['violations_expires_at'] = expires_dt.isoformat() + 'Z'
    quiz['violations_expired'] = datetime.utcnow() >= expires_dt

    for dt_field in ('activated_at', 'auto_deactivate_at'):
        val = quiz.get(dt_field)
        if isinstance(val, datetime):
            quiz[dt_field] = val.replace(tzinfo=None).isoformat() + 'Z'

    return quiz


def _broadcast_quiz_submission_to_teacher(quiz, quiz_id, student_user, submission_id, score, correct, total):
    """Push live result to teacher WebSocket; never raises (submit must always succeed)."""
    try:
        channel_layer = get_channel_layer()
        if not channel_layer:
            return
        tid = quiz.get('teacher_id')
        if tid is None:
            return
        group = f'teacher_monitor_{str(tid)}'
        student_name = (
            student_user.get('name')
            or student_user.get('username')
            or 'Unknown Student'
        )
        payload = {
            'submission_id': str(submission_id),
            'quiz_id': str(quiz_id),
            'quiz_title': quiz.get('title') or '',
            'student_id': str(student_user['_id']),
            'student_name': student_name,
            'student_email': student_user.get('email', ''),
            'score': round(float(score), 1),
            'correct_answers': int(correct),
            'total_questions': int(total),
            'submitted_at': datetime.utcnow().isoformat() + 'Z',
        }
        async_to_sync(channel_layer.group_send)(
            group,
            {'type': 'submission_broadcast', 'submission': payload},
        )
    except Exception:
        pass


@csrf_exempt
@require_auth
@rate_limit('quizzes_handler', limit=120, window_seconds=60, key_type='user')
def quizzes_handler(request):
    """Handle both GET (list) and POST (create) for /quizzes/"""
    run_lifecycle_maintenance()
    if request.method == 'GET':
        try:
            role = (request.user.get('role') or '').strip().lower()
            if role == 'teacher':
                quizzes = Quiz.find_all(request.user['_id'])
            else:
                quizzes = Quiz.find_all()

            quiz_oids = [q['_id'] for q in quizzes if q.get('_id') is not None]
            sub_counts = {}
            if quiz_oids:
                for row in submissions_collection.aggregate([
                    {'$match': {'quiz_id': {'$in': quiz_oids}}},
                    {'$group': {'_id': '$quiz_id', 'count': {'$sum': 1}}},
                ]):
                    sub_counts[str(row['_id'])] = row['count']

            include_answers = (role == 'teacher' or role == 'admin')
            return JsonResponse(
                [
                    serialize_quiz(
                        q,
                        include_answers=include_answers,
                        submissions_count=sub_counts.get(str(q['_id']), 0),
                    )
                    for q in quizzes
                ],
                safe=False,
            )
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    
    elif request.method == 'POST':
        # Check if user is teacher
        role = (request.user.get('role') or '').strip().lower()
        if role != 'teacher':
            return JsonResponse({'error': 'Only teachers can create quizzes (you are signed in as ' + (role or 'unknown') + ')'}, status=403)
        
        try:
            data = json.loads(request.body)
            title = data.get('title')
            description = data.get('description', '')
            duration = data.get('duration', 30)
            questions = data.get('questions', [])
            max_students = data.get('max_students', 0)  # 0 = unlimited
            
            if not title or not questions:
                return JsonResponse({'error': 'Missing required fields'}, status=400)
            
            quiz = Quiz.create(title, description, duration, questions, request.user['_id'], max_students)
            
            return JsonResponse(serialize_quiz(quiz))
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    
    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
@rate_limit('get_quiz', limit=60, window_seconds=60, key_type='user')
def get_quiz(request, quiz_id):
    try:
        run_lifecycle_maintenance()
        cache_key = f'quiz_raw:{quiz_id}'
        quiz = cache_get_json(cache_key)
        if not quiz:
            quiz = Quiz.find_by_id(quiz_id)
            if not quiz:
                return JsonResponse({'error': 'Quiz not found'}, status=404)
            # Cache serialized full quiz briefly (15s) to absorb 100+ student exam-start spikes
            cache_set_json(cache_key, serialize_quiz(quiz, include_answers=True), ttl_seconds=15)
        else:
            # Ensure _id / teacher_id work consistently with downstream logic
            quiz = dict(quiz)

        role = (request.user.get('role') or '').strip().lower()
        is_student = role == 'student'
        my_sub = (
            Submission.find_by_quiz_and_student(quiz_id, str(request.user['_id']))
            if is_student
            else None
        )

        # Students who have NOT submitted must not fetch draft/inactive quiz content.
        if is_student and not quiz.get('is_active', False) and my_sub is None:
            return JsonResponse({'error': 'This quiz is not active. Please contact your teacher.'}, status=403)

        # Strip correctAnswer for students who haven't submitted yet
        include_answers = (not is_student) or (my_sub is not None)
        serialized = serialize_quiz(quiz, include_answers=include_answers)

        if my_sub is not None:
            sub_answers = my_sub.get('answers') or {}
            questions = quiz.get('questions') or []
            correct_count = 0
            attempted_count = 0
            for idx, q in enumerate(questions):
                q_id = str(q.get('_id') or q.get('id') or idx)
                submitted_val = sub_answers.get(q_id)
                if submitted_val is not None and str(submitted_val).strip() != '':
                    attempted_count += 1
                    expected_val = q.get('correctAnswer')
                    try:
                        if int(submitted_val) == int(expected_val):
                            correct_count += 1
                            continue
                    except (TypeError, ValueError):
                        pass
                    if submitted_val == expected_val:
                        correct_count += 1

            total_q = len(questions)
            wrong_count = max(0, attempted_count - correct_count)
            raw_score = my_sub.get('score')
            pct = round(float(raw_score)) if raw_score is not None else (
                round((correct_count / total_q) * 100) if total_q else 0
            )
            sub_dt = my_sub.get('submitted_at')
            serialized['my_submission'] = {
                'id': str(my_sub['_id']),
                'answers': sub_answers,
                'score': raw_score,
                'percentage': pct,
                'correct_answers': correct_count,
                'wrong_answers': wrong_count,
                'total_questions': total_q,
                'time_spent': my_sub.get('time_spent', 0),
                'proctoring_report': my_sub.get('proctoring_report') or {},
                'submitted_at': sub_dt.replace(tzinfo=None).isoformat() + 'Z' if isinstance(sub_dt, datetime) else None,
            }

        return JsonResponse(serialized)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_auth
@rate_limit('quiz_by_code', limit=60, window_seconds=60, key_type='user')
def get_quiz_by_code(request, code):
    try:
        run_lifecycle_maintenance()
        quiz = Quiz.find_by_code(code)
        if not quiz:
            return JsonResponse({'error': 'Quiz not found'}, status=404)
        
        role = (request.user.get('role') or '').strip().lower()
        # Students can only join active quizzes
        if role == 'student' and not quiz.get('is_active', False):
            return JsonResponse({'error': 'This quiz is not active. Please contact your teacher.'}, status=403)
        
        if role == 'student':
            quiz_id = str(quiz['_id'])
            student_id = str(request.user['_id'])

            # ✅ Check: One attempt per student
            if Submission.has_student_submitted(quiz_id, student_id):
                return JsonResponse(
                    {'error': 'Aapne yeh quiz pehle se de diya hai. Ek student sirf ek baar quiz de sakta hai.'},
                    status=403
                )

            # ✅ Check: Max students quota
            max_students = quiz.get('max_students', 0)
            if max_students and max_students > 0:
                submission_count = Submission.count_submissions_for_quiz(quiz_id)
                if submission_count >= max_students:
                    return JsonResponse(
                        {'error': f'Yeh quiz full ho gayi hai. Maximum {max_students} students allowed hain.'},
                        status=403
                    )
        
        return JsonResponse(serialize_quiz(quiz, include_answers=(role != 'student')))
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@require_role('teacher')
def toggle_quiz_active(request, quiz_id):
    try:
        run_lifecycle_maintenance()
        quiz = Quiz.find_by_id(quiz_id)
        if not quiz:
            return JsonResponse({'error': 'Quiz not found'}, status=404)
        
        if str(quiz['teacher_id']) != str(request.user['_id']):
            return JsonResponse({'error': 'Unauthorized'}, status=403)
        
        new_status = not quiz.get('is_active', False)
        now = datetime.utcnow()
        if new_status:
            auto_deactivate_at = now + timedelta(hours=AUTO_DEACTIVATE_HOURS)
            update_fields = {
                'is_active': True,
                'activated_at': now,
                'auto_deactivate_at': auto_deactivate_at,
                'deactivated_reason': None,
            }
        else:
            auto_deactivate_at = None
            update_fields = {
                'is_active': False,
                'auto_deactivate_at': None,
                'deactivated_reason': 'manual',
            }

        Quiz.update(quiz_id, update_fields)
        cache_delete(f'quiz_raw:{quiz_id}')
        
        return JsonResponse({
            'is_active': new_status,
            'auto_deactivate_at': auto_deactivate_at.isoformat() + 'Z' if auto_deactivate_at else None,
            'deactivated_reason': update_fields['deactivated_reason'],
            'message': f"Quiz {'activated (auto-pauses after 24h)' if new_status else 'deactivated'} successfully",
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
@require_role('student')
@rate_limit('submit_quiz', limit=10, window_seconds=60, key_type='user')
def submit_quiz(request, quiz_id):
    try:
        data = json.loads(request.body)
        answers = data.get('answers', {})
        proctoring_report = data.get('proctoringReport', {})
        time_spent = data.get('timeSpent', 0)

        quiz = Quiz.find_by_id(quiz_id)
        if not quiz:
            return JsonResponse({'error': 'Quiz not found'}, status=404)

        if request.user.get('role') == 'student' and not quiz.get('is_active', False):
            return JsonResponse({'error': 'This quiz is not active. Please contact your teacher.'}, status=403)

        student_id = str(request.user['_id'])

        # ✅ Double-check: One attempt per student (prevent duplicate submissions)
        if Submission.has_student_submitted(quiz_id, student_id):
            return JsonResponse(
                {'error': 'Aapne yeh quiz pehle se submit kar diya hai. Duplicate submission allowed nahi hai.'},
                status=403
            )

        # ✅ Double-check: Max students quota before saving
        max_students = quiz.get('max_students', 0)
        if max_students and max_students > 0:
            submission_count = Submission.count_submissions_for_quiz(quiz_id)
            if submission_count >= max_students:
                return JsonResponse(
                    {'error': f'Yeh quiz full ho gayi hai. Maximum {max_students} students allowed hain.'},
                    status=403
                )

        # Calculate score
        correct = 0
        for idx, question in enumerate(quiz['questions']):
            q_id = str(question.get('_id') or question.get('id') or idx)
            submitted = answers.get(q_id)
            expected = question.get('correctAnswer')

            # Normalize numeric answers (common path: option index based checking)
            try:
                submitted_num = int(submitted)
            except (TypeError, ValueError):
                submitted_num = None
            try:
                expected_num = int(expected)
            except (TypeError, ValueError):
                expected_num = None

            if submitted_num is not None and expected_num is not None and submitted_num == expected_num:
                correct += 1
                continue

            # Fallback path for legacy text-based answers
            if submitted == expected:
                correct += 1

        score = (correct / len(quiz['questions'])) * 100 if quiz['questions'] else 0

        from pymongo.errors import DuplicateKeyError
        try:
            submission_id = Submission.create(
                ObjectId(quiz_id),
                request.user['_id'],
                answers,
                score,
                proctoring_report=proctoring_report,
                time_spent=time_spent,
            )
        except DuplicateKeyError:
            return JsonResponse(
                {'error': 'Aapne yeh quiz pehle se submit kar diya hai. Duplicate submission allowed nahi hai.'},
                status=403,
            )

        _broadcast_quiz_submission_to_teacher(
            quiz,
            quiz_id,
            request.user,
            submission_id,
            score,
            correct,
            len(quiz['questions']),
        )

        return JsonResponse({
            'submission_id': str(submission_id),
            'score': score,
            'correct': correct,
            'total': len(quiz['questions'])
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["DELETE"])
@require_role('teacher')
def delete_quiz(request, quiz_id):
    try:
        result = Quiz.delete(quiz_id)
        if result.deleted_count == 0:
            return JsonResponse({'error': 'Quiz not found'}, status=404)
        cache_delete(f'quiz_raw:{quiz_id}')
        
        return JsonResponse({'message': 'Quiz deleted successfully'})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT"])
@require_role('teacher')
def update_quiz(request, quiz_id):
    try:
        data = json.loads(request.body)
        
        # Get the quiz to verify it exists and belongs to the teacher
        quiz = Quiz.find_by_id(quiz_id)
        if not quiz:
            return JsonResponse({'error': 'Quiz not found'}, status=404)
        
        # Check if the teacher owns this quiz
        if str(quiz['teacher_id']) != str(request.user['_id']):
            return JsonResponse({'error': 'Unauthorized'}, status=403)
        
        # Prepare update data
        update_data = {}
        if 'title' in data:
            update_data['title'] = data['title']
        if 'description' in data:
            update_data['description'] = data['description']
        if 'duration' in data:
            update_data['duration'] = data['duration']
        if 'questions' in data:
            update_data['questions'] = data['questions']
        if 'status' in data:
            update_data['status'] = data['status']
        if 'max_students' in data:
            update_data['max_students'] = int(data['max_students']) if data['max_students'] else 0
        
        # Update the quiz
        result = Quiz.update(quiz_id, update_data)
        
        if result.modified_count == 0 and result.matched_count == 0:
            return JsonResponse({'error': 'Quiz not found'}, status=404)
        
        # Get updated quiz
        cache_delete(f'quiz_raw:{quiz_id}')
        updated_quiz = Quiz.find_by_id(quiz_id)
        return JsonResponse(serialize_quiz(updated_quiz))
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
