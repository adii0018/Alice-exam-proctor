from datetime import datetime, timedelta
import json
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from bson import ObjectId
from bson.errors import InvalidId
from ..models import (
    Flag,
    Violation,
    VIOLATION_RETENTION_DAYS,
    flags_collection,
    get_quiz_created_at,
    quizzes_collection,
    run_lifecycle_maintenance,
    users_collection,
)
from ..authentication import require_role
from ..cache_utils import cache_get_json, cache_set_json, rate_limit


def serialize_flag(flag):
    """Convert MongoDB flag to JSON-serializable format"""
    flag['_id'] = str(flag['_id'])
    flag['quiz_id'] = str(flag['quiz_id'])
    flag['student_id'] = str(flag['student_id'])
    return flag


@csrf_exempt
@require_http_methods(["GET"])
@require_role('teacher')
def list_flags(request):
    try:
        run_lifecycle_maintenance()
        teacher_id = request.user['_id']
        teacher_quizzes = list(quizzes_collection.find({'teacher_id': teacher_id}, {'_id': 1}))
        quiz_ids = [q['_id'] for q in teacher_quizzes]
        if not quiz_ids:
            return JsonResponse([], safe=False)

        flags = list(flags_collection.find({'quiz_id': {'$in': quiz_ids}}))

        # Enrich with student names and quiz titles
        student_ids = list({f['student_id'] for f in flags if f.get('student_id')})
        quiz_ids = list({f['quiz_id'] for f in flags if f.get('quiz_id')})

        students = {str(s['_id']): s.get('name', 'Unknown')
                    for s in users_collection.find({'_id': {'$in': student_ids}}, {'name': 1})}
        quizzes  = {str(q['_id']): q.get('title', 'Unknown')
                    for q in quizzes_collection.find({'_id': {'$in': quiz_ids}}, {'title': 1})}

        result = []
        for f in flags:
            f = serialize_flag(f)
            f['student_name'] = students.get(f['student_id'], 'Unknown')
            f['quiz_title']   = quizzes.get(f['quiz_id'], 'Unknown')
            result.append(f)

        return JsonResponse(result, safe=False)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


def _broadcast_flag_realtime(quiz_id_str, quiz, student_user, flag_type, severity, timestamp, metadata):
    """Push real-time violation alert to teacher monitor + quiz room; never raises."""
    try:
        channel_layer = get_channel_layer()
        if not channel_layer:
            return
        payload = {
            'quiz_id': quiz_id_str,
            'student_id': str(student_user['_id']),
            'student_name': student_user.get('name', 'Unknown'),
            'type': flag_type,
            'violation_type': flag_type,
            'face_count': (metadata or {}).get('face_count'),
            'severity': severity,
            'timestamp': timestamp if isinstance(timestamp, str) else datetime.utcnow().isoformat(),
            'metadata': metadata or {},
        }
        event = {'type': 'violation_broadcast', 'violation': payload}
        async_to_sync(channel_layer.group_send)(f'proctor_{quiz_id_str}', event)
        tid = quiz.get('teacher_id') if quiz else None
        if tid is not None:
            async_to_sync(channel_layer.group_send)(f'teacher_monitor_{str(tid)}', event)
    except Exception:
        pass


@csrf_exempt
@require_http_methods(["POST"])
@require_role('student')
@rate_limit('flag_create', limit=60, window_seconds=60, key_type='user')
def create_flag(request):
    try:
        data = json.loads(request.body)
        quiz_id = data.get('quiz_id')
        flag_type = data.get('type')
        severity = data.get('severity', 'medium')
        timestamp = data.get('timestamp') or datetime.utcnow().isoformat()
        metadata = data.get('metadata', {})
        
        if not all([quiz_id, flag_type]):
            return JsonResponse({'error': 'Missing required fields'}, status=400)

        try:
            quiz_oid = ObjectId(str(quiz_id))
        except (InvalidId, TypeError):
            return JsonResponse({'error': 'Invalid quiz_id'}, status=400)

        # Look up teacher_id with short cache so 100+ students don't re-query Mongo on every alert
        quiz_meta_key = f'quiz_teacher:{str(quiz_oid)}'
        quiz_meta = cache_get_json(quiz_meta_key)
        if not quiz_meta:
            q_doc = quizzes_collection.find_one({'_id': quiz_oid}, {'teacher_id': 1})
            if not q_doc:
                return JsonResponse({'error': 'Quiz not found'}, status=404)
            quiz_meta = {'teacher_id': str(q_doc.get('teacher_id')) if q_doc.get('teacher_id') else None}
            cache_set_json(quiz_meta_key, quiz_meta, ttl_seconds=120)

        flag_id = Flag.create(
            quiz_oid,
            request.user['_id'],
            flag_type,
            severity,
            timestamp,
            metadata=metadata
        )
        # Keep canonical violations_collection in sync for Admin dashboard & ExamResultPage
        try:
            Violation.create(
                quiz_id=quiz_oid,
                student_id=request.user['_id'],
                violation_type=flag_type,
                face_count=(metadata or {}).get('face_count'),
                severity=severity,
                metadata=metadata,
            )
        except Exception:
            pass

        _broadcast_flag_realtime(
            str(quiz_oid),
            quiz_meta,
            request.user,
            flag_type,
            severity,
            timestamp,
            metadata,
        )
        
        return JsonResponse({'flag_id': str(flag_id)})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["GET"])
@require_role('teacher')
def get_quiz_flags_by_student(request, quiz_id):
    """
    Get all flags for a quiz grouped by student with names + emails
    GET /api/flags/quiz/<quiz_id>/students/
    """
    try:
        run_lifecycle_maintenance()
        # Verify quiz belongs to this teacher
        quiz = quizzes_collection.find_one({'_id': ObjectId(quiz_id)})
        if not quiz or str(quiz.get('teacher_id')) != str(request.user['_id']):
            return JsonResponse({'error': 'Forbidden'}, status=403)

        created_at = get_quiz_created_at(quiz)
        expires_at = created_at + timedelta(days=VIOLATION_RETENTION_DAYS)
        violations_expired = datetime.utcnow() >= expires_at

        flags = list(flags_collection.find({'quiz_id': ObjectId(quiz_id)}).sort('timestamp', -1))

        # Group by student
        student_map = {}
        for f in flags:
            sid = str(f['student_id'])
            if sid not in student_map:
                student_map[sid] = {'student_id': sid, 'student_name': 'Unknown', 'student_email': '', 'violations': []}
            student_map[sid]['violations'].append({
                'type': f.get('type', 'UNKNOWN'),
                'severity': f.get('severity', 'medium'),
                'face_count': f.get('metadata', {}).get('face_count'),
                'metadata': f.get('metadata', {}),
                'timestamp': f['timestamp'] if isinstance(f['timestamp'], str) else str(f['timestamp']),
            })

        # Enrich with student names + emails
        if student_map:
            student_ids = [ObjectId(sid) for sid in student_map.keys()]
            students = list(users_collection.find({'_id': {'$in': student_ids}}, {'name': 1, 'email': 1}))
            for s in students:
                sid = str(s['_id'])
                if sid in student_map:
                    student_map[sid]['student_name'] = s.get('name', 'Unknown')
                    student_map[sid]['student_email'] = s.get('email', '')

        result = sorted(student_map.values(), key=lambda x: len(x['violations']), reverse=True)
        return JsonResponse({
            'students': result,
            'violations_expired': violations_expired,
            'violations_expires_at': expires_at.isoformat() + 'Z',
            'retention_days': VIOLATION_RETENTION_DAYS,
            'exam_created_at': created_at.isoformat() + 'Z',
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["PUT"])
@require_role('teacher')
def update_flag(request, flag_id):
    try:
        data = json.loads(request.body)
        status = data.get('status')
        
        if not status:
            return JsonResponse({'error': 'Missing status'}, status=400)
        
        # Ensure this flag belongs to a quiz created by the current teacher
        flag = flags_collection.find_one({'_id': ObjectId(flag_id)})
        if not flag:
            return JsonResponse({'error': 'Flag not found'}, status=404)

        quiz_id_obj = flag.get('quiz_id')
        quiz = quizzes_collection.find_one({'_id': quiz_id_obj, 'teacher_id': request.user['_id']})
        if not quiz:
            return JsonResponse({'error': 'Unauthorized'}, status=403)

        result = Flag.update_status(flag_id, status)
        if result.matched_count == 0:
            return JsonResponse({'error': 'Flag not found'}, status=404)
        
        return JsonResponse({'message': 'Flag updated successfully'})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
