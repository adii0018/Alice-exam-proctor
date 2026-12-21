import json
import math
from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from ..authentication import require_role
from ..models import blogs_collection

ALLOWED_CATEGORIES = {'Product Updates', 'Engineering', 'Security', 'Tutorials'}
ALLOWED_STATUSES = {'draft', 'published'}
DEFAULT_COVER_IMAGES = {
    'Product Updates': 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    'Engineering': 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80',
    'Security': 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=800&q=80',
    'Tutorials': 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80',
}


def _parse_oid(raw_id):
    try:
        return ObjectId(str(raw_id)), None
    except (InvalidId, TypeError):
        return None, Response({'error': 'Invalid blog ID format'}, status=status.HTTP_400_BAD_REQUEST)


def _iso(val):
    if isinstance(val, datetime):
        return val.isoformat() + 'Z'
    return val


def _estimate_read_time(content):
    words = len((content or '').split())
    mins = max(1, math.ceil(words / 180))
    return f'{mins} min read'


def _serialize_blog(doc):
    category = doc.get('category') or 'Product Updates'
    content = doc.get('content') or ''
    summary = doc.get('summary') or (content[:160].strip() + ('...' if len(content) > 160 else ''))
    return {
        '_id': str(doc['_id']),
        'id': str(doc['_id']),
        'title': doc.get('title', 'Untitled Post'),
        'summary': summary,
        'content': content,
        'category': category if category in ALLOWED_CATEGORIES else 'Product Updates',
        'author': doc.get('author') or 'Admin',
        'status': doc.get('status') or 'draft',
        'image': doc.get('image') or DEFAULT_COVER_IMAGES.get(category, DEFAULT_COVER_IMAGES['Product Updates']),
        'featured': bool(doc.get('featured', False)),
        'read_time': doc.get('read_time') or _estimate_read_time(content),
        'views': int(doc.get('views', 0)),
        'created_at': _iso(doc.get('created_at')),
        'updated_at': _iso(doc.get('updated_at')),
    }


@api_view(['GET'])
def list_public_blogs(request):
    """Public endpoint returning only published blog posts for /blog."""
    try:
        docs = list(
            blogs_collection.find({'status': 'published'}).sort([('featured', -1), ('created_at', -1)])
        )
        return Response({'blogs': [_serialize_blog(d) for d in docs]})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
def get_public_blog_detail(request, blog_id):
    """Public endpoint to read a published blog and increment view count."""
    oid, err_resp = _parse_oid(blog_id)
    if err_resp:
        return err_resp

    try:
        doc = blogs_collection.find_one_and_update(
            {'_id': oid, 'status': 'published'},
            {'$inc': {'views': 1}},
            return_document=True,
        )
        if not doc:
            return Response({'error': 'Blog post not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'blog': _serialize_blog(doc)})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@require_role('admin')
def admin_list_blogs(request):
    """Admin endpoint returning all blogs (published & drafts)."""
    try:
        docs = list(blogs_collection.find().sort('created_at', -1))
        return Response({'blogs': [_serialize_blog(d) for d in docs]})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@require_role('admin')
def admin_create_blog(request):
    """Create a new blog post in MongoDB."""
    try:
        data = request.data if isinstance(request.data, dict) else json.loads(request.body or '{}')
        title = (data.get('title') or '').strip()
        content = (data.get('content') or '').strip()
        summary = (data.get('summary') or '').strip()
        author = (data.get('author') or request.user.get('name') or 'Admin').strip()
        category = (data.get('category') or 'Product Updates').strip()
        post_status = (data.get('status') or 'draft').strip().lower()
        image = (data.get('image') or '').strip()
        featured = bool(data.get('featured', False))

        if not title or not content:
            return Response({'error': 'Title and content are required'}, status=status.HTTP_400_BAD_REQUEST)
        if post_status not in ALLOWED_STATUSES:
            return Response({'error': 'Status must be draft or published'}, status=status.HTTP_400_BAD_REQUEST)
        if category not in ALLOWED_CATEGORIES:
            category = 'Product Updates'

        now = datetime.utcnow()
        doc = {
            'title': title,
            'summary': summary or (content[:160].strip() + ('...' if len(content) > 160 else '')),
            'content': content,
            'category': category,
            'author': author,
            'status': post_status,
            'image': image or DEFAULT_COVER_IMAGES.get(category, DEFAULT_COVER_IMAGES['Product Updates']),
            'featured': featured,
            'read_time': _estimate_read_time(content),
            'views': 0,
            'created_at': now,
            'updated_at': now,
            'created_by': str(request.user['_id']),
        }

        if featured:
            blogs_collection.update_many({}, {'$set': {'featured': False}})

        result = blogs_collection.insert_one(doc)
        doc['_id'] = result.inserted_id
        return Response({'success': True, 'blog': _serialize_blog(doc)}, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['PUT', 'PATCH'])
@require_role('admin')
def admin_update_blog(request, blog_id):
    """Update an existing blog post in MongoDB."""
    oid, err_resp = _parse_oid(blog_id)
    if err_resp:
        return err_resp

    try:
        existing = blogs_collection.find_one({'_id': oid})
        if not existing:
            return Response({'error': 'Blog post not found'}, status=status.HTTP_404_NOT_FOUND)

        data = request.data if isinstance(request.data, dict) else json.loads(request.body or '{}')
        update_fields = {'updated_at': datetime.utcnow()}

        if 'title' in data:
            title = (data.get('title') or '').strip()
            if not title:
                return Response({'error': 'Title cannot be empty'}, status=status.HTTP_400_BAD_REQUEST)
            update_fields['title'] = title

        if 'content' in data:
            content = (data.get('content') or '').strip()
            if not content:
                return Response({'error': 'Content cannot be empty'}, status=status.HTTP_400_BAD_REQUEST)
            update_fields['content'] = content
            update_fields['read_time'] = _estimate_read_time(content)

        if 'summary' in data:
            summary = (data.get('summary') or '').strip()
            base_content = update_fields.get('content', existing.get('content', ''))
            update_fields['summary'] = summary or (base_content[:160].strip() + ('...' if len(base_content) > 160 else ''))

        if 'author' in data:
            update_fields['author'] = (data.get('author') or 'Admin').strip()

        if 'category' in data:
            cat = (data.get('category') or 'Product Updates').strip()
            update_fields['category'] = cat if cat in ALLOWED_CATEGORIES else 'Product Updates'

        if 'status' in data:
            post_status = (data.get('status') or '').strip().lower()
            if post_status not in ALLOWED_STATUSES:
                return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
            update_fields['status'] = post_status

        if 'image' in data:
            img = (data.get('image') or '').strip()
            cat = update_fields.get('category', existing.get('category', 'Product Updates'))
            update_fields['image'] = img or DEFAULT_COVER_IMAGES.get(cat, DEFAULT_COVER_IMAGES['Product Updates'])

        if 'featured' in data:
            is_featured = bool(data.get('featured'))
            if is_featured:
                blogs_collection.update_many({'_id': {'$ne': oid}}, {'$set': {'featured': False}})
            update_fields['featured'] = is_featured

        blogs_collection.update_one({'_id': oid}, {'$set': update_fields})
        updated = blogs_collection.find_one({'_id': oid})
        return Response({'success': True, 'blog': _serialize_blog(updated)})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE', 'POST'])
@require_role('admin')
def admin_delete_blog(request, blog_id):
    """Permanently delete a blog post from MongoDB."""
    oid, err_resp = _parse_oid(blog_id)
    if err_resp:
        return err_resp

    try:
        result = blogs_collection.delete_one({'_id': oid})
        if result.deleted_count == 0:
            return Response({'error': 'Blog post not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'success': True, 'deleted_id': blog_id})
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
