import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from datetime import datetime, timedelta
from bson import ObjectId
from ..models import (
    Quiz,
    users_collection,
    quizzes_collection,
    submissions_collection,
    flags_collection,
    run_lifecycle_maintenance,
)
from ..authentication import require_auth, require_role


@csrf_exempt
@require_http_methods(["GET"])
@require_role('teacher')
def get_performance_stats(request):
    """Get overall performance statistics"""
    try:
        teacher_id = request.user['_id']
        teacher_quizzes = Quiz.find_all(teacher_id)
        teacher_quiz_ids = [q['_id'] for q in teacher_quizzes]

        # Get submissions only for this teacher's quizzes
        submissions = list(submissions_collection.find({'quiz_id': {'$in': teacher_quiz_ids}}))
        
        if not submissions:
            return JsonResponse({
                'average_score': 0,
                'pass_rate': 0,
                'completion_rate': 0,
                'total_submissions': 0,
                'trends': {
                    'average_score': 0,
                    'pass_rate': 0,
                    'completion_rate': 0,
                }
            })
        
        # Calculate average score
        total_score = sum(s.get('score', 0) for s in submissions)
        average_score = total_score / len(submissions)
        
        # Calculate pass rate (assuming 60% is passing)
        passing_threshold = 60
        passed_count = sum(1 for s in submissions if s.get('score', 0) >= passing_threshold)
        pass_rate = (passed_count / len(submissions)) * 100
        
        # Calculate completion rate
        # Get all active quizzes for this teacher
        active_quizzes = [q for q in teacher_quizzes if q.get('is_active', False)]
        unique_student_ids = {s.get('student_id') for s in submissions if s.get('student_id') is not None}
        total_students = len(unique_student_ids)
        
        if active_quizzes and total_students > 0:
            expected_submissions = len(active_quizzes) * total_students
            completion_rate = (len(submissions) / expected_submissions) * 100 if expected_submissions > 0 else 0
        else:
            completion_rate = 0
        
        # Calculate trends (compare with last month)
        one_month_ago = datetime.utcnow() - timedelta(days=30)
        
        # Last month submissions
        last_month_submissions = [
            s for s in submissions 
            if s.get('submitted_at') and s['submitted_at'] < one_month_ago
        ]
        
        # Current month submissions
        current_month_submissions = [
            s for s in submissions 
            if s.get('submitted_at') and s['submitted_at'] >= one_month_ago
        ]
        
        # Calculate trends
        trends = {
            'average_score': 0,
            'pass_rate': 0,
            'completion_rate': 0,
        }
        
        if last_month_submissions:
            last_avg = sum(s.get('score', 0) for s in last_month_submissions) / len(last_month_submissions)
            current_avg = sum(s.get('score', 0) for s in current_month_submissions) / len(current_month_submissions) if current_month_submissions else 0
            trends['average_score'] = ((current_avg - last_avg) / last_avg * 100) if last_avg > 0 else 0
            
            last_pass = sum(1 for s in last_month_submissions if s.get('score', 0) >= passing_threshold) / len(last_month_submissions) * 100
            current_pass = sum(1 for s in current_month_submissions if s.get('score', 0) >= passing_threshold) / len(current_month_submissions) * 100 if current_month_submissions else 0
            trends['pass_rate'] = ((current_pass - last_pass) / last_pass * 100) if last_pass > 0 else 0
            
            trends['completion_rate'] = 5.0  # Default positive trend
        
        return JsonResponse({
            'average_score': round(average_score, 1),
            'pass_rate': round(pass_rate, 1),
            'completion_rate': round(min(completion_rate, 100), 1),  # Cap at 100%
            'total_submissions': len(submissions),
            'trends': {
                'average_score': round(trends['average_score'], 1),
                'pass_rate': round(trends['pass_rate'], 1),
                'completion_rate': round(trends['completion_rate'], 1),
            }
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_role('teacher')
def get_dashboard_stats(request):
    """Get comprehensive dashboard statistics"""
    try:
        run_lifecycle_maintenance()
        # Get teacher's quizzes (same scoping as quiz list API)
        teacher_id = request.user['_id']
        quizzes = Quiz.find_all(teacher_id)
        quiz_ids = [q['_id'] for q in quizzes]
        
        # Count statistics
        total_exams = len(quizzes)
        active_exams = sum(1 for q in quizzes if q.get('is_active', False))
        total_students = 0
        
        # Count violations for teacher's quizzes
        flagged_violations = flags_collection.count_documents({
            'quiz_id': {'$in': quiz_ids},
            'status': {'$ne': 'resolved'}
        })
        
        # Get submissions for teacher's quizzes
        submissions = list(submissions_collection.find({
            'quiz_id': {'$in': quiz_ids}
        }))

        # Unique students who submitted for this teacher's quizzes
        total_students = len({str(s.get('student_id')) for s in submissions if s.get('student_id') is not None})
        
        # Calculate performance metrics
        if submissions:
            average_score = sum(s.get('score', 0) for s in submissions) / len(submissions)
            passed = sum(1 for s in submissions if s.get('score', 0) >= 60)
            pass_rate = (passed / len(submissions)) * 100
        else:
            average_score = 0
            pass_rate = 0

        # Completion rate: what % of (quiz, student) slots have been filled
        # Use max_students if set on quizzes, otherwise use unique submitters as reference
        total_capacity = 0
        for q in quizzes:
            max_s = q.get('max_students', 0)
            if max_s and max_s > 0:
                total_capacity += max_s
            else:
                # fallback: count unique students who submitted any quiz for this teacher
                total_capacity += total_students if total_students > 0 else 1
        completion_rate = (len(submissions) / total_capacity) * 100 if total_capacity > 0 else 0
        completion_rate = min(completion_rate, 100)  # cap at 100%

        return JsonResponse({
            'total_exams': total_exams,
            'active_exams': active_exams,
            'total_students': total_students,
            'flagged_violations': flagged_violations,
            'total_submissions': len(submissions),
            'average_score': round(average_score, 1),
            'pass_rate': round(pass_rate, 1),
            'completion_rate': round(completion_rate, 1),
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_role('teacher')
def get_quiz_stats(request, quiz_id):
    """Get statistics for a specific quiz"""
    try:
        quiz = quizzes_collection.find_one({'_id': ObjectId(quiz_id)})
        if not quiz:
            return JsonResponse({'error': 'Quiz not found'}, status=404)

        # Ensure quiz belongs to the current teacher
        teacher_id = request.user['_id']
        if str(quiz.get('teacher_id')) != str(teacher_id):
            return JsonResponse({'error': 'Forbidden'}, status=403)
        
        # Get submissions
        submissions = list(submissions_collection.find({'quiz_id': ObjectId(quiz_id)}))
        
        # Get violations
        violations = list(flags_collection.find({'quiz_id': ObjectId(quiz_id)}))
        
        # Calculate stats
        if submissions:
            average_score = sum(s.get('score', 0) for s in submissions) / len(submissions)
            highest_score = max(s.get('score', 0) for s in submissions)
            lowest_score = min(s.get('score', 0) for s in submissions)
            passed = sum(1 for s in submissions if s.get('score', 0) >= 60)
            pass_rate = (passed / len(submissions)) * 100
        else:
            average_score = 0
            highest_score = 0
            lowest_score = 0
            pass_rate = 0
        
        return JsonResponse({
            'quiz_id': str(quiz_id),
            'quiz_title': quiz.get('title', 'Unknown'),
            'total_submissions': len(submissions),
            'total_violations': len(violations),
            'average_score': round(average_score, 1),
            'highest_score': round(highest_score, 1),
            'lowest_score': round(lowest_score, 1),
            'pass_rate': round(pass_rate, 1),
            'violation_breakdown': {
                'low': sum(1 for v in violations if v.get('severity') == 'low'),
                'medium': sum(1 for v in violations if v.get('severity') == 'medium'),
                'high': sum(1 for v in violations if v.get('severity') == 'high'),
            }
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


def _count_attempted(answers, total_questions):
    if isinstance(answers, dict):
        count = sum(1 for v in answers.values() if v is not None and v != '')
    elif isinstance(answers, list):
        count = sum(1 for v in answers if v is not None and v != '')
    else:
        count = 0
    return min(count, total_questions) if total_questions else count


@csrf_exempt
@require_http_methods(["GET"])
@require_role('teacher')
def get_quiz_results(request, quiz_id):
    """Get student-wise results for a specific quiz"""
    try:
        quiz = quizzes_collection.find_one({'_id': ObjectId(quiz_id)})
        if not quiz:
            return JsonResponse({'error': 'Quiz not found'}, status=404)

        teacher_id = request.user['_id']
        if str(quiz.get('teacher_id')) != str(teacher_id):
            return JsonResponse({'error': 'Forbidden'}, status=403)

        submissions = list(
            submissions_collection.find({'quiz_id': ObjectId(quiz_id)}).sort('submitted_at', -1)
        )

        if not submissions:
            return JsonResponse({
                'quiz_id': str(quiz_id),
                'quiz_title': quiz.get('title', 'Unknown'),
                'total_questions': len(quiz.get('questions', [])),
                'results': [],
            })

        student_ids = list({s.get('student_id') for s in submissions if s.get('student_id') is not None})
        users = list(users_collection.find(
            {'_id': {'$in': student_ids}},
            {'name': 1, 'email': 1}
        ))
        user_map = {str(u['_id']): u for u in users}

        total_questions = len(quiz.get('questions', []))
        results = []
        for submission in submissions:
            sid = str(submission.get('student_id', ''))
            user = user_map.get(sid, {})
            score = float(submission.get('score', 0) or 0)
            correct_answers = round((score / 100) * total_questions) if total_questions else 0
            attempted_questions = _count_attempted(submission.get('answers'), total_questions)

            results.append({
                'submission_id': str(submission.get('_id')),
                'student_id': sid,
                'student_name': user.get('name', 'Unknown Student'),
                'student_email': user.get('email', ''),
                'score': round(score, 1),
                'correct_answers': correct_answers,
                'attempted_questions': attempted_questions,
                'total_questions': total_questions,
                'time_spent': submission.get('time_spent', 0),
                'submitted_at': submission.get('submitted_at').isoformat() if submission.get('submitted_at') else None,
            })

        return JsonResponse({
            'quiz_id': str(quiz_id),
            'quiz_title': quiz.get('title', 'Unknown'),
            'total_questions': total_questions,
            'results': results,
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_role('teacher')
def get_teacher_all_results(request):
    """All student submission rows for this teacher's quizzes only (one round-trip)."""
    try:
        teacher_id = request.user['_id']
        quizzes = Quiz.find_all(teacher_id)
        if not quizzes:
            return JsonResponse({'results': []})

        # Build quiz_map with BOTH str and ObjectId keys so submissions always match
        # (submissions store quiz_id as ObjectId in MongoDB)
        quiz_map = {}
        quiz_ids = []
        for q in quizzes:
            oid = q['_id']  # ObjectId
            quiz_map[str(oid)] = q      # string key  e.g. "663abc..."
            quiz_map[oid] = q           # ObjectId key (for direct lookup)
            quiz_ids.append(oid)

        submissions = list(
            submissions_collection.find({'quiz_id': {'$in': quiz_ids}}).sort('submitted_at', -1)
        )
        if not submissions:
            return JsonResponse({'results': []})

        student_ids = list({s.get('student_id') for s in submissions if s.get('student_id') is not None})
        users = list(
            users_collection.find({'_id': {'$in': student_ids}}, {'name': 1, 'email': 1})
        )
        user_map = {str(u['_id']): u for u in users}

        flat = []
        for submission in submissions:
            raw_qid = submission.get('quiz_id')
            # Try ObjectId key first (exact match), then string key
            quiz = quiz_map.get(raw_qid) or quiz_map.get(str(raw_qid), None)
            if not quiz:
                continue
            qid_key = str(raw_qid)
            sid = str(submission.get('student_id', ''))
            user = user_map.get(sid, {})
            total_questions = len(quiz.get('questions', []))
            score = float(submission.get('score', 0) or 0)
            correct_answers = round((score / 100) * total_questions) if total_questions else 0
            attempted_questions = _count_attempted(submission.get('answers'), total_questions)
            flat.append({
                'submission_id': str(submission.get('_id')),
                'student_id': sid,
                'student_name': user.get('name', 'Unknown Student'),
                'student_email': user.get('email', ''),
                'quiz_id': qid_key,
                'quiz_title': quiz.get('title', 'Unknown'),
                'score': round(score, 1),
                'correct_answers': correct_answers,
                'attempted_questions': attempted_questions,
                'total_questions': total_questions,
                'time_spent': submission.get('time_spent', 0),
                'submitted_at': submission.get('submitted_at').isoformat()
                if submission.get('submitted_at')
                else None,
            })

        return JsonResponse({'results': flat})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
