from rest_framework_mongoengine import serializers
from .models import UserProfile, Course, Topic, Enrollment, DailyUpdate

class TopicSerializer(serializers.EmbeddedDocumentSerializer):
    class Meta:
        model = Topic
        fields = ('title', 'content')

class CourseSerializer(serializers.DocumentSerializer):
    topics = TopicSerializer(many=True)
    class Meta:
        model = Course
        fields = ('id', 'title', 'description', 'topics')

class EnrollmentSerializer(serializers.DocumentSerializer):
    course = CourseSerializer()
    class Meta:
        model = Enrollment
        fields = ('id', 'user_id', 'course', 'covered_topics', 'created_at')

class DailyUpdateSerializer(serializers.DocumentSerializer):
    course = CourseSerializer()
    class Meta:
        model = DailyUpdate
        fields = ('id', 'user_id', 'course', 'text', 'created_at')

class UserProfileSerializer(serializers.DocumentSerializer):
    class Meta:
        model = UserProfile
        fields = ('id', 'user_id', 'email', 'role')
