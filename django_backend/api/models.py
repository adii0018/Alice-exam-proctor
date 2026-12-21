from datetime import datetime, timedelta
import threading
import time
from pymongo import ASCENDING, DESCENDING, MongoClient
from django.conf import settings
from bson import ObjectId
from bson.errors import InvalidId
import secrets
import string

from .cache_utils import cache_delete, cache_get_json, cache_set_json

VIOLATION_RETENTION_DAYS = 7
AUTO_DEACTIVATE_HOURS = 24
_MAINTENANCE_LOCK = threading.Lock()
_LAST_MAINTENANCE_RUN = 0.0
_MAINTENANCE_RUNNING = False

client = MongoClient(
    settings.MONGODB_URI,
    maxPoolSize=150,
    minPoolSize=10,
    serverSelectionTimeoutMS=5000,
    connectTimeoutMS=5000,
    socketTimeoutMS=10000,
)
db = client[settings.MONGODB_DB]

# Collections
users_collection = db['users']
quizzes_collection = db['quizzes']
submissions_collection = db['submissions']
flags_collection = db['flags']
violations_collection = db['violations']
blogs_collection = db['blogs']


def _safe_create_index(collection, keys, **kwargs):
    try:
        collection.create_index(keys, **kwargs)
    except Exception:
        pass


# Indexes for 100+ concurrent users
_safe_create_index(users_collection, 'email', unique=True)
_safe_create_index(quizzes_collection, 'code', unique=True)
_safe_create_index(quizzes_collection, [('teacher_id', ASCENDING), ('is_active', ASCENDING)])
_safe_create_index(quizzes_collection, 'is_active')
_safe_create_index(submissions_collection, [('quiz_id', ASCENDING), ('student_id', ASCENDING)], unique=True)
_safe_create_index(submissions_collection, [('quiz_id', ASCENDING), ('student_id', ASCENDING)])
_safe_create_index(submissions_collection, [('student_id', ASCENDING), ('submitted_at', DESCENDING)])
_safe_create_index(blogs_collection, [('status', ASCENDING), ('featured', DESCENDING), ('created_at', DESCENDING)])

for _col in (flags_collection, violations_collection):
    _safe_create_index(_col, 'expires_at', expireAfterSeconds=0)
    _safe_create_index(_col, [('quiz_id', ASCENDING), ('timestamp', DESCENDING)])
    _safe_create_index(_col, [('quiz_id', ASCENDING), ('student_id', ASCENDING)])
    _safe_create_index(_col, [('student_id', ASCENDING), ('timestamp', DESCENDING)])


def get_quiz_created_at(quiz):
    """Return UTC naive datetime for when a quiz was created (with ObjectId fallback)."""
    raw = quiz.get('created_at') if quiz else None
    if isinstance(raw, datetime):
        return raw.replace(tzinfo=None)
    if isinstance(raw, str) and raw.strip():
        try:
            return datetime.fromisoformat(raw.replace('Z', '+00:00')).replace(tzinfo=None)
        except ValueError:
            pass
    if quiz and quiz.get('_id'):
        try:
            oid = quiz['_id'] if isinstance(quiz['_id'], ObjectId) else ObjectId(str(quiz['_id']))
            return oid.generation_time.replace(tzinfo=None)
        except Exception:
            pass
    return datetime.utcnow()


def get_quiz_violation_expiry(quiz_or_id):
    """Compute the UTC datetime when violations for a quiz expire (7 days after quiz creation)."""
    quiz = quiz_or_id if isinstance(quiz_or_id, dict) else None
    cache_key = None
    if quiz is None and quiz_or_id is not None:
        cache_key = f'quiz_expiry:{str(quiz_or_id)}'
        cached_iso = cache_get_json(cache_key)
        if cached_iso:
            try:
                return datetime.fromisoformat(cached_iso)
            except ValueError:
                pass
        try:
            oid = quiz_or_id if isinstance(quiz_or_id, ObjectId) else ObjectId(str(quiz_or_id))
            quiz = quizzes_collection.find_one({'_id': oid}, {'_id': 1, 'created_at': 1})
        except Exception:
            quiz = None
    created_at = get_quiz_created_at(quiz) if quiz else datetime.utcnow()
    expiry = created_at + timedelta(days=VIOLATION_RETENTION_DAYS)
    if cache_key and quiz is not None:
        cache_set_json(cache_key, expiry.isoformat(), ttl_seconds=300)
    return expiry


def _execute_lifecycle_maintenance():
    global _MAINTENANCE_RUNNING
    try:
        now = datetime.utcnow()
        retention_cutoff = now - timedelta(days=VIOLATION_RETENTION_DAYS)

        # 1. Auto-deactivate forgotten active quizzes whose auto_deactivate_at has passed
        quizzes_collection.update_many(
            {'is_active': True, 'auto_deactivate_at': {'$lte': now}},
            {'$set': {'is_active': False, 'auto_deactivate_at': None, 'deactivated_reason': 'auto_expired'}},
        )

        # Handle legacy active quizzes missing auto_deactivate_at
        for q in quizzes_collection.find(
            {'is_active': True, '$or': [{'auto_deactivate_at': {'$exists': False}}, {'auto_deactivate_at': None}]},
            {'_id': 1, 'created_at': 1, 'activated_at': 1},
        ):
            base = q.get('activated_at')
            if isinstance(base, str):
                try:
                    base = datetime.fromisoformat(base.replace('Z', '+00:00')).replace(tzinfo=None)
                except ValueError:
                    base = None
            elif isinstance(base, datetime):
                base = base.replace(tzinfo=None)
            if not base:
                base = get_quiz_created_at(q)
            deact_at = base + timedelta(hours=AUTO_DEACTIVATE_HOURS)
            if deact_at <= now:
                quizzes_collection.update_one(
                    {'_id': q['_id']},
                    {'$set': {'is_active': False, 'auto_deactivate_at': None, 'deactivated_reason': 'auto_expired'}},
                )
            else:
                quizzes_collection.update_one(
                    {'_id': q['_id']},
                    {'$set': {'activated_at': base, 'auto_deactivate_at': deact_at}},
                )

        # 2. Remove student violations older than 7 days from exam creation (keep quizzes & submissions intact)
        expired_quiz_refs = []
        active_quiz_expiries = {}
        for q in quizzes_collection.find({}, {'_id': 1, 'created_at': 1}):
            created_at = get_quiz_created_at(q)
            if created_at <= retention_cutoff:
                expired_quiz_refs.append(q['_id'])
                expired_quiz_refs.append(str(q['_id']))
            else:
                active_quiz_expiries[q['_id']] = created_at + timedelta(days=VIOLATION_RETENTION_DAYS)

        for col in (flags_collection, violations_collection):
            col.delete_many({'expires_at': {'$lte': now}})
            if expired_quiz_refs:
                col.delete_many({'quiz_id': {'$in': expired_quiz_refs}})

        # Backfill expires_at for unexpired legacy flags/violations
        for col in (flags_collection, violations_collection):
            missing = col.find({'expires_at': {'$exists': False}}, {'_id': 1, 'quiz_id': 1}).limit(500)
            for doc in missing:
                raw_qid = doc.get('quiz_id')
                expiry = None
                if raw_qid is not None:
                    try:
                        oid = raw_qid if isinstance(raw_qid, ObjectId) else ObjectId(str(raw_qid))
                        expiry = active_quiz_expiries.get(oid) or get_quiz_violation_expiry(oid)
                    except Exception:
                        expiry = now + timedelta(days=VIOLATION_RETENTION_DAYS)
                if expiry:
                    col.update_one({'_id': doc['_id']}, {'$set': {'expires_at': expiry}})
    except Exception:
        pass
    finally:
        with _MAINTENANCE_LOCK:
            _MAINTENANCE_RUNNING = False


def run_lifecycle_maintenance(force=False):
    """
    Maintain DB hygiene without blocking user HTTP request threads:
      - When force=False, dispatches at most one background daemon thread per 60s.
      - When force=True, runs synchronously (for CLI/tests).
    """
    global _LAST_MAINTENANCE_RUN, _MAINTENANCE_RUNNING
    now_ts = time.monotonic()
    if not force and ((now_ts - _LAST_MAINTENANCE_RUN) < 60.0 or _MAINTENANCE_RUNNING):
        return

    with _MAINTENANCE_LOCK:
        now_ts = time.monotonic()
        if not force and ((now_ts - _LAST_MAINTENANCE_RUN) < 60.0 or _MAINTENANCE_RUNNING):
            return
        _LAST_MAINTENANCE_RUN = now_ts
        _MAINTENANCE_RUNNING = True

    if force:
        _execute_lifecycle_maintenance()
    else:
        threading.Thread(target=_execute_lifecycle_maintenance, daemon=True).start()


def generate_quiz_code():
    """Generate a unique 6-character quiz code"""
    while True:
        code = ''.join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(6))
        if not quizzes_collection.find_one({'code': code}):
            return code


class User:
    @staticmethod
    def create(name, email, password_hash, role='student', profile_picture=None):
        from datetime import datetime
        normalized_email = (email or '').strip().lower()
        user = {
            'name': (name or '').strip(),
            'email': normalized_email,
            'password': password_hash,
            'role': role,
            'phone': None,
            'location': None,
            'bio': None,
            'date_of_birth': None,
            'department': None,
            'profile_picture': profile_picture,
            'created_at': datetime.utcnow()
        }
        result = users_collection.insert_one(user)
        user['_id'] = result.inserted_id
        return user

    @staticmethod
    def find_by_email(email):
        import re
        raw = (email or '').strip()
        if not raw:
            return None
        normalized = raw.lower()
        # O(1) indexed lookup first
        user = users_collection.find_one({'email': normalized})
        if user is not None:
            return user
        # Fallback for legacy mixed-case emails stored prior to normalization
        return users_collection.find_one({'email': {'$regex': f'^{re.escape(raw)}$', '$options': 'i'}})

    @staticmethod
    def find_by_id(user_id):
        uid = str(user_id)
        cache_key = f'user:{uid}'
        cached = cache_get_json(cache_key)
        if cached:
            try:
                cached['_id'] = ObjectId(cached['_id'])
                raw_ca = cached.get('created_at')
                if isinstance(raw_ca, str) and raw_ca:
                    try:
                        cached['created_at'] = datetime.fromisoformat(raw_ca.replace('Z', '+00:00')).replace(tzinfo=None)
                    except ValueError:
                        pass
            except (InvalidId, TypeError):
                return None
            return cached

        try:
            oid = user_id if isinstance(user_id, ObjectId) else ObjectId(uid)
        except (InvalidId, TypeError):
            return None

        user = users_collection.find_one({'_id': oid})
        if user:
            to_cache = {
                '_id': str(user['_id']),
                'name': user.get('name', ''),
                'email': user.get('email', ''),
                'role': user.get('role', 'student'),
                'status': user.get('status', 'active'),
                'phone': user.get('phone'),
                'location': user.get('location'),
                'bio': user.get('bio'),
                'date_of_birth': user.get('date_of_birth'),
                'department': user.get('department'),
                'profile_picture': user.get('profile_picture'),
                'created_at': user.get('created_at').isoformat() if isinstance(user.get('created_at'), datetime) else user.get('created_at'),
            }
            cache_set_json(cache_key, to_cache, ttl_seconds=30)
        return user

    @staticmethod
    def invalidate_cache(user_id):
        cache_delete(f'user:{str(user_id)}')

    @staticmethod
    def update_profile(user_id, update_data):
        """Update user profile information"""
        allowed_fields = ['name', 'phone', 'location', 'bio', 'date_of_birth', 'department', 'profile_picture']
        update_dict = {k: v for k, v in update_data.items() if k in allowed_fields}
        
        if update_dict:
            result = users_collection.update_one(
                {'_id': ObjectId(user_id)},
                {'$set': update_dict}
            )
            User.invalidate_cache(user_id)
            return result.matched_count > 0
        return False


class Quiz:
    @staticmethod
    def create(title, description, duration, questions, teacher_id, max_students=0):
        quiz = {
            'title': title,
            'description': description,
            'duration': duration,
            'questions': questions,
            'teacher_id': teacher_id,
            'code': generate_quiz_code(),
            'is_active': False,
            'created_at': datetime.utcnow(),
            'activated_at': None,
            'auto_deactivate_at': None,
            'deactivated_reason': None,
            'max_students': int(max_students) if max_students else 0,  # 0 = unlimited
        }
        result = quizzes_collection.insert_one(quiz)
        quiz['_id'] = result.inserted_id
        return quiz

    @staticmethod
    def find_all(teacher_id=None):
        if teacher_id is None:
            return list(quizzes_collection.find({}))
        tid = teacher_id
        oid = tid if isinstance(tid, ObjectId) else ObjectId(str(tid))
        s = str(oid)
        # Match ObjectId or legacy string storage
        return list(
            quizzes_collection.find({'$or': [{'teacher_id': oid}, {'teacher_id': s}, {'teacher_id': tid}]})
        )

    @staticmethod
    def find_by_id(quiz_id):
        return quizzes_collection.find_one({'_id': ObjectId(quiz_id)})

    @staticmethod
    def find_by_code(code):
        return quizzes_collection.find_one({'code': code.upper()})

    @staticmethod
    def delete(quiz_id):
        return quizzes_collection.delete_one({'_id': ObjectId(quiz_id)})

    @staticmethod
    def update(quiz_id, update_data):
        return quizzes_collection.update_one(
            {'_id': ObjectId(quiz_id)},
            {'$set': update_data}
        )


class Submission:
    @staticmethod
    def create(quiz_id, student_id, answers, score, proctoring_report=None, time_spent=0):
        from datetime import datetime
        submission = {
            'quiz_id': quiz_id,
            'student_id': student_id,
            'answers': answers,
            'score': score,
            'proctoring_report': proctoring_report or {},
            'time_spent': time_spent,
            'submitted_at': datetime.utcnow(),
        }
        result = submissions_collection.insert_one(submission)
        return result.inserted_id

    @staticmethod
    def find_by_quiz_and_student(quiz_id, student_id):
        """Return a student's submission for a quiz, or None."""
        return submissions_collection.find_one({
            'quiz_id': ObjectId(quiz_id) if isinstance(quiz_id, str) else quiz_id,
            'student_id': ObjectId(student_id) if isinstance(student_id, str) else student_id,
        })

    @staticmethod
    def has_student_submitted(quiz_id, student_id):
        """Check if a student has already submitted this quiz (one-attempt enforcement)"""
        return Submission.find_by_quiz_and_student(quiz_id, student_id) is not None

    @staticmethod
    def count_submissions_for_quiz(quiz_id):
        """Count total unique students who have submitted this quiz"""
        return submissions_collection.count_documents({
            'quiz_id': ObjectId(quiz_id) if isinstance(quiz_id, str) else quiz_id,
        })


class Flag:
    @staticmethod
    def create(quiz_id, student_id, flag_type, severity, timestamp, metadata=None):
        expires_at = get_quiz_violation_expiry(quiz_id)
        flag = {
            'quiz_id': quiz_id,
            'student_id': student_id,
            'type': flag_type,
            'severity': severity,
            'timestamp': timestamp,
            'metadata': metadata or {},
            'status': 'pending',
            'expires_at': expires_at,
        }
        result = flags_collection.insert_one(flag)
        return result.inserted_id

    @staticmethod
    def find_all():
        return list(flags_collection.find())

    @staticmethod
    def update_status(flag_id, status):
        return flags_collection.update_one(
            {'_id': ObjectId(flag_id)},
            {'$set': {'status': status}}
        )


class Violation:
    @staticmethod
    def create(quiz_id, student_id, violation_type, face_count=None, severity='medium', metadata=None):
        """Create a new violation record"""
        expires_at = get_quiz_violation_expiry(quiz_id)
        violation = {
            'quiz_id': ObjectId(quiz_id) if isinstance(quiz_id, str) else quiz_id,
            'student_id': ObjectId(student_id) if isinstance(student_id, str) else student_id,
            'violation_type': violation_type,
            'face_count': face_count,
            'severity': severity,
            'timestamp': datetime.utcnow(),
            'metadata': metadata or {},
            'status': 'active',
            'expires_at': expires_at,
        }
        result = violations_collection.insert_one(violation)
        violation['_id'] = result.inserted_id
        return violation

    @staticmethod
    def find_by_quiz(quiz_id):
        """Get all violations for a specific quiz"""
        return list(violations_collection.find({
            'quiz_id': ObjectId(quiz_id) if isinstance(quiz_id, str) else quiz_id
        }).sort('timestamp', -1))

    @staticmethod
    def find_by_student(student_id, quiz_id=None):
        """Get all violations for a specific student"""
        query = {
            'student_id': ObjectId(student_id) if isinstance(student_id, str) else student_id
        }
        if quiz_id:
            query['quiz_id'] = ObjectId(quiz_id) if isinstance(quiz_id, str) else quiz_id
        
        return list(violations_collection.find(query).sort('timestamp', -1))

    @staticmethod
    def count_by_student_and_quiz(student_id, quiz_id):
        """Count violations for a student in a specific quiz"""
        return violations_collection.count_documents({
            'student_id': ObjectId(student_id) if isinstance(student_id, str) else student_id,
            'quiz_id': ObjectId(quiz_id) if isinstance(quiz_id, str) else quiz_id
        })

    @staticmethod
    def find_recent(limit=50):
        """Get recent violations across all quizzes"""
        return list(violations_collection.find().sort('timestamp', -1).limit(limit))
