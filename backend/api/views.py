import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .auth import require_auth, get_user_context
from .models import Course, Enrollment, DailyUpdate, UserProfile
from .serializers import CourseSerializer, EnrollmentSerializer, DailyUpdateSerializer
from .rag import upsert_course_topics, recommend_next_topics, chat_with_tutor

@require_auth
def whoami(request):
    user_id, email, role = get_user_context(request)
    # upsert user profile for admin views
    if user_id:
        prof = UserProfile.objects(user_id=user_id).first()
        if not prof:
            prof = UserProfile(user_id=user_id, email=email or '', role=role or 'user')
        else:
            if email:
                prof.email = email
            if role:
                prof.role = role
        prof.save()
    return JsonResponse({'user_id': user_id, 'email': email, 'role': role})

@require_auth
def list_courses(request):
    if request.method == 'GET':
        courses = Course.objects
        data = CourseSerializer(courses, many=True).data
        return JsonResponse(data, safe=False)
    return JsonResponse({'detail': 'Method not allowed'}, status=405)

@require_auth
@csrf_exempt
def create_course(request):
    if request.method != 'POST':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)
    user_id, email, role = get_user_context(request)
    if role != 'admin':
        return JsonResponse({'detail': 'Forbidden'}, status=403)
    body = json.loads(request.body or '{}')
    title = body.get('title')
    description = body.get('description', '')
    topics = body.get('topics', [])
    c = Course(title=title, description=description, topics=topics)
    c.save()
    upsert_course_topics(str(c.id), topics)
    return JsonResponse(CourseSerializer(c).data)

@require_auth
@csrf_exempt
def update_course(request, course_id: str):
    if request.method != 'PUT':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)
    user_id, email, role = get_user_context(request)
    if role != 'admin':
        return JsonResponse({'detail': 'Forbidden'}, status=403)
    c = Course.objects.get(id=course_id)
    body = json.loads(request.body or '{}')
    if 'title' in body:
        c.title = body['title']
    if 'description' in body:
        c.description = body['description']
    if 'topics' in body:
        c.topics = body['topics']
    c.save()
    upsert_course_topics(str(c.id), [t.to_mongo().to_dict() if hasattr(t, 'to_mongo') else t for t in c.topics])
    return JsonResponse(CourseSerializer(c).data)

@require_auth
@csrf_exempt
def delete_course(request, course_id: str):
    if request.method != 'DELETE':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)
    user_id, email, role = get_user_context(request)
    if role != 'admin':
        return JsonResponse({'detail': 'Forbidden'}, status=403)
    Course.objects.get(id=course_id).delete()
    return JsonResponse({'deleted': True})

@require_auth
@csrf_exempt
def enroll(request, course_id: str):
    if request.method != 'POST':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)
    user_id, email, role = get_user_context(request)
    c = Course.objects.get(id=course_id)
    e = Enrollment(user_id=user_id, course=c, covered_topics=[])
    e.save()
    return JsonResponse(EnrollmentSerializer(e).data)

@require_auth
def my_enrollments(request):
    user_id, email, role = get_user_context(request)
    es = Enrollment.objects(user_id=user_id)
    return JsonResponse(EnrollmentSerializer(es, many=True).data, safe=False)

@require_auth
@csrf_exempt
def submit_update(request, course_id: str):
    if request.method != 'POST':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)
    user_id, email, role = get_user_context(request)
    body = json.loads(request.body or '{}')
    text = body.get('text', '')
    covered = body.get('covered_topics', [])
    c = Course.objects.get(id=course_id)
    du = DailyUpdate(user_id=user_id, course=c, text=text)
    du.save()
    e = Enrollment.objects.get(user_id=user_id, course=c)
    e.covered_topics = list(set(e.covered_topics + covered))
    e.save()
    return JsonResponse(DailyUpdateSerializer(du).data)

@require_auth
def progress(request, course_id: str):
    user_id, email, role = get_user_context(request)
    c = Course.objects.get(id=course_id)
    e = Enrollment.objects.get(user_id=user_id, course=c)
    total = len(c.topics)
    covered = len([t for t in c.topics if t.title in e.covered_topics])
    pct = (covered / total * 100) if total else 0
    return JsonResponse({'progress': pct, 'covered_topics': e.covered_topics, 'total_topics': total})

@require_auth
def recommend(request, course_id: str):
    user_id, email, role = get_user_context(request)
    c = Course.objects.get(id=course_id)
    e = Enrollment.objects.get(user_id=user_id, course=c)
    recs = recommend_next_topics(str(c.id), e.covered_topics, top_k=5)
    return JsonResponse({'recommendations': recs})

@require_auth
@csrf_exempt
def chat(request, course_id: str):
    if request.method != 'POST':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)
    body = json.loads(request.body or '{}')
    message = body.get('message', '')
    c = Course.objects.get(id=course_id)
    context_docs = [f"{t.title}\n{t.content}" for t in c.topics]
    answer = chat_with_tutor(context_docs, message)
    return JsonResponse({'answer': answer})

@require_auth
def admin_enrollments(request):
    user_id, email, role = get_user_context(request)
    if role != 'admin':
        return JsonResponse({'detail': 'Forbidden'}, status=403)
    es = Enrollment.objects
    return JsonResponse(EnrollmentSerializer(es, many=True).data, safe=False)

@require_auth
@csrf_exempt
def admin_verify_update(request):
    user_id, email, role = get_user_context(request)
    if role != 'admin':
        return JsonResponse({'detail': 'Forbidden'}, status=403)
    if request.method != 'POST':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)
    body = json.loads(request.body or '{}')
    text = body.get('text', '')
    # Use tutor to judge plausibility
    answer = chat_with_tutor(["Judge if the following update is genuine and consistent with common study patterns."], text)
    return JsonResponse({'analysis': answer})

@require_auth
def admin_students(request):
    user_id, email, role = get_user_context(request)
    if role != 'admin':
        return JsonResponse({'detail': 'Forbidden'}, status=403)
    # Aggregate metrics
    total_courses = Course.objects.count()
    enrollments = list(Enrollment.objects)
    total_enrollments = len(enrollments)
    # Distinct users
    user_ids = sorted(list({e.user_id for e in enrollments}))
    active_students = len(user_ids)
    # Map course id to course
    course_map = {str(c.id): c for c in Course.objects}
    # Compute per-student progress
    students = []
    all_progress = []
    for uid in user_ids:
        prof = UserProfile.objects(user_id=uid).first()
        email_val = prof.email if prof else ''
        es = [e for e in enrollments if e.user_id == uid]
        items = []
        for e in es:
            c = e.course
            total = len(c.topics)
            covered = len([t for t in c.topics if t.title in e.covered_topics])
            pct = (covered / total * 100) if total else 0
            all_progress.append(pct)
            items.append({
                'course_id': str(c.id),
                'course_title': c.title,
                'covered': covered,
                'total': total,
                'progress': pct,
            })
        avg = sum([i['progress'] for i in items]) / len(items) if items else 0
        students.append({
            'user_id': uid,
            'email': email_val,
            'enroll_count': len(items),
            'avg_progress': avg,
            'courses': items,
        })
    avg_completion = sum(all_progress) / len(all_progress) if all_progress else 0
    return JsonResponse({
        'metrics': {
            'total_courses': total_courses,
            'active_students': active_students,
            'total_enrollments': total_enrollments,
            'avg_completion': avg_completion,
        },
        'students': students,
    })

@require_auth
def admin_student_detail(request, user_id: str):
    uid, email, role = get_user_context(request)
    if role != 'admin':
        return JsonResponse({'detail': 'Forbidden'}, status=403)
    prof = UserProfile.objects(user_id=user_id).first()
    email_val = prof.email if prof else ''
    es = list(Enrollment.objects(user_id=user_id))
    # Collect daily updates
    updates = list(DailyUpdate.objects(user_id=user_id).order_by('-created_at'))
    # Build courses detail
    course_details = []
    for e in es:
        c = e.course
        total = len(c.topics)
        covered_titles = set(e.covered_topics)
        covered = len([t for t in c.topics if t.title in covered_titles])
        pct = (covered / total * 100) if total else 0
        course_details.append({
            'course_id': str(c.id),
            'title': c.title,
            'description': c.description,
            'progress': pct,
            'covered': covered,
            'total': total,
            'topics': [{'title': t.title, 'covered': (t.title in covered_titles)} for t in c.topics],
        })
    upd = [{
        'course_id': str(u.course.id),
        'course_title': u.course.title,
        'text': u.text,
        'created_at': u.created_at.isoformat(),
    } for u in updates]
    return JsonResponse({
        'profile': {'user_id': user_id, 'email': email_val, 'enroll_count': len(es)},
        'courses': course_details,
        'updates': upd,
    })
