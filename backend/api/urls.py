from django.urls import path
from .views import (
    whoami, list_courses, create_course, update_course, delete_course,
    enroll, my_enrollments, submit_update, progress, recommend, chat,
    admin_enrollments, admin_verify_update, admin_students, admin_student_detail
)

urlpatterns = [
    path('whoami/', whoami),
    path('courses/', list_courses),
    path('courses/create/', create_course),
    path('courses/<str:course_id>/update/', update_course),
    path('courses/<str:course_id>/delete/', delete_course),
    path('enroll/<str:course_id>/', enroll),
    path('my/enrollments/', my_enrollments),
    path('updates/<str:course_id>/', submit_update),
    path('progress/<str:course_id>/', progress),
    path('recommend/<str:course_id>/', recommend),
    path('chat/<str:course_id>/', chat),
    path('admin/enrollments/', admin_enrollments),
    path('admin/verify-update/', admin_verify_update),
    path('admin/students/', admin_students),
    path('admin/student/<str:user_id>/', admin_student_detail),
]
