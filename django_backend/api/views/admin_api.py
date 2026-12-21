import json
import secrets
import string
from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId
from pymongo.errors import DuplicateKeyError
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from ..authentication import hash_password, require_role
from ..cache_utils import cache_delete
from ..models import (
    User,
    flags_collection,
    quizzes_collection,
    submissions_collection,
    users_collection,
    violations_collection,
)

ALLOWED_ROLES = {'student', 'teacher', 'admin'}
ALLOWED_STATUSES = {'active', 'inactive'}


def _parse_oid(raw_id):
    """Safely parse a string into a BSON ObjectId."""
    try:
        return ObjectId(str(raw_id)), None
    except (InvalidId, TypeError):
        return None, Response({'error': 'Invalid ID format'}, status=status.HTTP_400_BAD_REQUEST)


def _iso(val):
    if isinstance(val, datetime):
        return val.isoformat() + 'Z'
    return val


def _serialize_admin_user(user, exams_taken=0, quizzes_created=0):
    return {
        '_id': str(user['_id']),
        'id': str(user['_id']),
        'name': user.get('name', 'Unknown'),
        'email': user.get('email', ''),
        'role': (user.get('role') or 'student').strip().lower(),
        'status': user.get('status') or 'active',
        'phone': user.get('phone') or '',
        'department': user.get('department') or '',
        'location': user.get('location') or '',
        'profile_picture': user.get('profile_picture'),
        'created_at': _iso(user.get('created_at')),
        'exams_taken': exams_taken,
        'quizzes_created': quizzes_created,
    }


def _normalize_exam_status(quiz):
    if quiz.get('stopped_by_admin') or quiz.get('status') == 'stopped':
        return 'stopped'
    if quiz.get('locked') or quiz.get('status') == 'completed':
        return 'completed'
    if quiz.get('is_active') or quiz.get('status') in {'active', 'live'}:
        return 'live'
    return 'scheduled'


@api_view(['GET'])
@require_role('admin')
def dashboard_stats(request):
    """Get real-time platform statistics and recent activity for Super Admin."""
    try:
        total_users = users_collection.count_documents({})
        total_students = users_collection.count_documents({'role': 'student'})
        total_teachers = users_collection.count_documents({'role': 'teacher'})
        total_admins = users_collection.count_documents({'role': 'admin'})

        all_quizzes = list(quizzes_collection.find({}, {'title': 1, 'is_active': 1, 'status': 1, 'stopped_by_admin': 1, 'locked': 1, 'created_at': 1}))
        status_counts = {'live': 0, 'completed': 0, 'scheduled': 0, 'stopped': 0}
        for q in all_quizzes:
            s = _normalize_exam_status(q)
            status_counts[s] = status_counts.get(s, 0) + 1

        today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
        violations_today = violations_collection.count_documents({'timestamp': {'$gte': today_start}})
        total_violations = violations_collection.count_documents({})
        total_submissions = submissions_collection.count_documents({})

        # Build real recent activity from latest users, violations, and submissions
        activities = []
        recent_users = list(users_collection.find({}, {'name': 1, 'role': 1, 'created_at': 1}).sort('created_at', -1).limit(4))
        for u in recent_users:
            activities.append({
                'id': f"user-{u['_id']}",
                'title': f"New {u.get('role', 'student')} registered",
                'author': u.get('name', 'User'),
                'timestamp': _iso(u.get('created_at')),
                'type': 'user',
            })

        recent_violations = list(violations_collection.find({}, {'violation_type': 1, 'severity': 1, 'timestamp': 1}).sort('timestamp', -1).limit(4))
        for v in recent_violations:
            v_type = (v.get('violation_type') or 'violation').replace('_', ' ').replace('-', ' ').title()
            activities.append({
                'id': f"viol-{v['_id']}",
                'title': f"{v_type} ({v.get('severity', 'medium')})",
                'author': 'AI Proctor',
                'timestamp': _iso(v.get('timestamp')),
                'type': 'alert',
            })

        recent_subs = list(submissions_collection.find({}, {'score': 1, 'submitted_at': 1}).sort('submitted_at', -1).limit(4))
        for sub in recent_subs:
            activities.append({
                'id': f"sub-{sub['_id']}",
                'title': f"Exam submitted (Score: {round(float(sub.get('score', 0)))}%)",
                'author': 'Student',
                'timestamp': _iso(sub.get('submitted_at')),
                'type': 'exam',
            })

        activities.sort(key=lambda item: item.get('timestamp') or '', reverse=True)

        return Response({
            'totalUsers': total_users,
            'totalStudents': total_students,
            'totalTeachers': total_teachers,
            'totalAdmins': total_admins,
            'totalExams': len(all_quizzes),
            'activeExams': status_counts['live'],
            'totalSubmissions': total_submissions,
            'totalViolations': total_violations,
            'violationsToday': violations_today,
            'examDistribution': status_counts,
            'recentActivity': activities[:8],
        })
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@require_role('admin')
def users_list(request):
    """Get all real users from MongoDB with aggregated exam/quiz counts."""
    try:
        users = list(users_collection.find().sort('created_at', -1))

        # Batch aggregate counts in O(1) extra roundtrips instead of N+1 queries
        sub_counts = {}
        for row in submissions_collection.aggregate([
            {'$group': {'_id': '$student_id', 'count': {'$sum': 1}}}
        ]):
            if row['_id'] is not None:
                sub_counts[str(row['_id'])] = row['count']

        quiz_counts = {}
        for row in quizzes_collection.aggregate([
            {'$group': {'_id': '$teacher_id', 'count': {'$sum': 1}}}
        ]):
            if row['_id'] is not None:
                quiz_counts[str(row['_id'])] = row['count']

        serialized = [
            _serialize_admin_user(
                u,
                exams_taken=sub_counts.get(str(u['_id']), 0),
                quizzes_created=quiz_counts.get(str(u['_id']), 0),
            )
            for u in users
        ]
        return Response({'users': serialized})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['PUT', 'PATCH'])
@require_role('admin')
def user_update(request, user_id):
    """Update a user's details, role, status, or password in MongoDB."""
    oid, err_resp = _parse_oid(user_id)
    if err_resp:
        return err_resp

    try:
        existing = users_collection.find_one({'_id': oid})
        if not existing:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        data = request.data if isinstance(request.data, dict) else json.loads(request.body or '{}')
        update_fields = {}

        if 'name' in data:
            name = (data.get('name') or '').strip()
            if not name:
                return Response({'error': 'Name cannot be empty'}, status=status.HTTP_400_BAD_REQUEST)
            update_fields['name'] = name

        if 'email' in data:
            email = (data.get('email') or '').strip().lower()
            if not email or '@' not in email:
                return Response({'error': 'Valid email is required'}, status=status.HTTP_400_BAD_REQUEST)
            conflict = users_collection.find_one({'email': email, '_id': {'$ne': oid}})
            if conflict:
                return Response({'error': 'Another account already uses this email'}, status=status.HTTP_400_BAD_REQUEST)
            update_fields['email'] = email

        if 'role' in data:
            role = (data.get('role') or '').strip().lower()
            if role not in ALLOWED_ROLES:
                return Response({'error': 'Invalid role'}, status=status.HTTP_400_BAD_REQUEST)
            if str(oid) == str(request.user['_id']) and role != 'admin':
                return Response({'error': 'You cannot remove your own admin role'}, status=status.HTTP_400_BAD_REQUEST)
            update_fields['role'] = role

        if 'status' in data:
            user_status = (data.get('status') or '').strip().lower()
            if user_status not in ALLOWED_STATUSES:
                return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
            if str(oid) == str(request.user['_id']) and user_status != 'active':
                return Response({'error': 'You cannot deactivate your own account'}, status=status.HTTP_400_BAD_REQUEST)
            update_fields['status'] = user_status

        for field in ('phone', 'department', 'location'):
            if field in data:
                val = data.get(field)
                update_fields[field] = val.strip() if isinstance(val, str) else val

        new_password = data.get('password')
        if new_password:
            if len(new_password) < 6:
                return Response({'error': 'Password must be at least 6 characters'}, status=status.HTTP_400_BAD_REQUEST)
            update_fields['password'] = hash_password(new_password)

        if not update_fields:
            return Response({'error': 'No valid fields provided for update'}, status=status.HTTP_400_BAD_REQUEST)

        users_collection.update_one({'_id': oid}, {'$set': update_fields})
        User.invalidate_cache(oid)
        updated = users_collection.find_one({'_id': oid})
        exams_taken = submissions_collection.count_documents({'student_id': oid})
        quizzes_created = quizzes_collection.count_documents({'teacher_id': oid})
        return Response({
            'success': True,
            'user': _serialize_admin_user(updated, exams_taken=exams_taken, quizzes_created=quizzes_created),
        })
    except DuplicateKeyError:
        return Response({'error': 'Another account already uses this email'}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE', 'POST'])
@require_role('admin')
def user_delete(request, user_id):
    """Permanently delete a user (and their student activity records) from MongoDB."""
    oid, err_resp = _parse_oid(user_id)
    if err_resp:
        return err_resp

    try:
        if str(oid) == str(request.user['_id']):
            return Response({'error': 'You cannot delete your own admin account'}, status=status.HTTP_400_BAD_REQUEST)

        result = users_collection.delete_one({'_id': oid})
        if result.deleted_count == 0:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        User.invalidate_cache(oid)

        # Clean up student-owned orphaned records
        sid_str = str(oid)
        submissions_collection.delete_many({'student_id': {'$in': [oid, sid_str]}})
        violations_collection.delete_many({'student_id': {'$in': [oid, sid_str]}})
        flags_collection.delete_many({'student_id': {'$in': [oid, sid_str]}})

        return Response({'success': True, 'deleted_id': user_id})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@require_role('admin')
def user_action(request, user_id, action):
    """Perform quick action on user (activate, deactivate, reset-password)."""
    oid, err_resp = _parse_oid(user_id)
    if err_resp:
        return err_resp

    try:
        user = users_collection.find_one({'_id': oid})
        if not user:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        if action == 'deactivate':
            if str(oid) == str(request.user['_id']):
                return Response({'error': 'You cannot deactivate your own account'}, status=status.HTTP_400_BAD_REQUEST)
            users_collection.update_one({'_id': oid}, {'$set': {'status': 'inactive'}})
            User.invalidate_cache(oid)
            return Response({'success': True, 'status': 'inactive'})

        if action == 'activate':
            users_collection.update_one({'_id': oid}, {'$set': {'status': 'active'}})
            User.invalidate_cache(oid)
            return Response({'success': True, 'status': 'active'})

        if action == 'reset-password':
            alphabet = string.ascii_letters + string.digits
            temp_password = ''.join(secrets.choice(alphabet) for _ in range(10))
            hashed = hash_password(temp_password)
            users_collection.update_one(
                {'_id': oid},
                {'$set': {'password': hashed, 'must_change_password': True}},
            )
            User.invalidate_cache(oid)
            return Response({'success': True, 'temp_password': temp_password})

        return Response({'error': f'Unsupported action: {action}'}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@require_role('admin')
def violations_list(request):
    """Get all real violations with batch-resolved student names & exam titles."""
    try:
        violations = list(violations_collection.find().sort('timestamp', -1).limit(200))

        student_oids = []
        quiz_oids = []
        for v in violations:
            try:
                student_oids.append(v['student_id'] if isinstance(v['student_id'], ObjectId) else ObjectId(str(v['student_id'])))
            except (InvalidId, TypeError):
                pass
            try:
                quiz_oids.append(v['quiz_id'] if isinstance(v['quiz_id'], ObjectId) else ObjectId(str(v['quiz_id'])))
            except (InvalidId, TypeError):
                pass

        students_map = {
            str(u['_id']): u.get('name', 'Unknown')
            for u in users_collection.find({'_id': {'$in': list(set(student_oids))}}, {'name': 1})
        } if student_oids else {}

        quizzes_map = {
            str(q['_id']): q.get('title', 'Unknown')
            for q in quizzes_collection.find({'_id': {'$in': list(set(quiz_oids))}}, {'title': 1})
        } if quiz_oids else {}

        serialized = []
        for v in violations:
            sid = str(v.get('student_id', ''))
            qid = str(v.get('quiz_id', ''))
            serialized.append({
                '_id': str(v['_id']),
                'quiz_id': qid,
                'student_id': sid,
                'student_name': students_map.get(sid, 'Unknown'),
                'exam_title': quizzes_map.get(qid, 'Unknown'),
                'violation_type': v.get('violation_type', 'unknown'),
                'severity': (v.get('severity') or 'medium').lower(),
                'status': v.get('status') or 'active',
                'face_count': v.get('face_count'),
                'timestamp': _iso(v.get('timestamp')),
                'metadata': v.get('metadata', {}),
            })

        return Response({'violations': serialized})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@require_role('admin')
def violation_action(request, violation_id, action):
    """Persist violation status change (resolved / dismissed / active) in MongoDB."""
    oid, err_resp = _parse_oid(violation_id)
    if err_resp:
        return err_resp

    status_map = {
        'resolve': 'resolved',
        'dismiss': 'dismissed',
        'reopen': 'active',
    }
    new_status = status_map.get(action)
    if not new_status:
        return Response({'error': 'Invalid violation action'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        result = violations_collection.update_one({'_id': oid}, {'$set': {'status': new_status}})
        if result.matched_count == 0:
            return Response({'error': 'Violation not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'success': True, 'status': new_status})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@require_role('admin')
def exams_list(request):
    """Get all real exams and real teachers grouped for teacher-card drill-down."""
    try:
        exams = list(quizzes_collection.find().sort('_id', -1))
        teachers = list(users_collection.find({'role': 'teacher'}).sort('created_at', -1))

        teachers_map = {}
        teacher_cards = {}
        for t in teachers:
            tid = str(t['_id'])
            teachers_map[tid] = t.get('name', 'Unknown')
            teacher_cards[tid] = {
                '_id': tid,
                'id': tid,
                'name': t.get('name', 'Unknown'),
                'email': t.get('email', ''),
                'department': t.get('department') or '',
                'status': t.get('status') or 'active',
                'profile_picture': t.get('profile_picture'),
                'created_at': _iso(t.get('created_at')),
                'total_exams': 0,
                'live_exams': 0,
                'draft_exams': 0,
                'stopped_exams': 0,
                'total_submissions': 0,
            }

        sub_counts = {}
        for row in submissions_collection.aggregate([
            {'$group': {'_id': '$quiz_id', 'count': {'$sum': 1}}}
        ]):
            if row['_id'] is not None:
                sub_counts[str(row['_id'])] = row['count']

        serialized = []
        for ex in exams:
            eid = str(ex['_id'])
            tid = str(ex.get('teacher_id', ''))
            norm_status = _normalize_exam_status(ex)
            subs = sub_counts.get(eid, 0)

            if tid not in teacher_cards:
                # Orphaned / legacy teacher_id fallback card
                teacher_cards[tid] = {
                    '_id': tid,
                    'id': tid,
                    'name': teachers_map.get(tid, 'Unassigned Instructor'),
                    'email': '',
                    'department': '',
                    'status': 'active',
                    'profile_picture': None,
                    'created_at': None,
                    'total_exams': 0,
                    'live_exams': 0,
                    'draft_exams': 0,
                    'stopped_exams': 0,
                    'total_submissions': 0,
                }

            card = teacher_cards[tid]
            card['total_exams'] += 1
            card['total_submissions'] += subs
            if norm_status == 'live':
                card['live_exams'] += 1
            elif norm_status == 'scheduled':
                card['draft_exams'] += 1
            else:
                card['stopped_exams'] += 1

            serialized.append({
                '_id': eid,
                'id': eid,
                'title': ex.get('title', 'Untitled Exam'),
                'description': ex.get('description', ''),
                'code': ex.get('code', ''),
                'duration': ex.get('duration', 30),
                'questions_count': len(ex.get('questions') or []),
                'submissions_count': subs,
                'teacher_id': tid,
                'teacher_name': card['name'],
                'is_active': bool(ex.get('is_active', False)),
                'status': norm_status,
                'created_at': _iso(ex.get('created_at')),
            })

        # Sort teachers with most exams / live exams first
        sorted_teachers = sorted(
            teacher_cards.values(),
            key=lambda c: (c['live_exams'], c['total_exams'], c['total_submissions']),
            reverse=True,
        )

        return Response({'exams': serialized, 'teachers': sorted_teachers})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST', 'DELETE'])
@require_role('admin')
def exam_action(request, exam_id, action):
    """Perform action on exam (activate, force-stop, lock, delete)."""
    oid, err_resp = _parse_oid(exam_id)
    if err_resp:
        return err_resp

    try:
        if action == 'delete':
            result = quizzes_collection.delete_one({'_id': oid})
            if result.deleted_count == 0:
                return Response({'error': 'Exam not found'}, status=status.HTTP_404_NOT_FOUND)
            qid_str = str(oid)
            submissions_collection.delete_many({'quiz_id': {'$in': [oid, qid_str]}})
            violations_collection.delete_many({'quiz_id': {'$in': [oid, qid_str]}})
            flags_collection.delete_many({'quiz_id': {'$in': [oid, qid_str]}})
            cache_delete(f'quiz_raw:{qid_str}')
            cache_delete(f'quiz_teacher:{qid_str}')
            return Response({'success': True, 'deleted_id': exam_id})

        if action == 'force-stop':
            update = {'$set': {'is_active': False, 'status': 'stopped', 'stopped_by_admin': True}}
            new_status = 'stopped'
        elif action == 'activate':
            update = {'$set': {'is_active': True, 'status': 'live', 'stopped_by_admin': False, 'locked': False}}
            new_status = 'live'
        elif action == 'lock':
            update = {'$set': {'is_active': False, 'locked': True, 'status': 'completed'}}
            new_status = 'completed'
        else:
            return Response({'error': f'Unsupported action: {action}'}, status=status.HTTP_400_BAD_REQUEST)

        result = quizzes_collection.update_one({'_id': oid}, update)
        if result.matched_count == 0:
            return Response({'error': 'Exam not found'}, status=status.HTTP_404_NOT_FOUND)
        cache_delete(f'quiz_raw:{str(oid)}')
        return Response({'success': True, 'status': new_status})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
