import datetime
import mongoengine as me

class UserProfile(me.Document):
    user_id = me.StringField(required=True, unique=True)
    email = me.StringField(required=True)
    role = me.StringField(default='user')  # 'user' or 'admin'

class Topic(me.EmbeddedDocument):
    title = me.StringField(required=True)
    content = me.StringField()

class Course(me.Document):
    title = me.StringField(required=True)
    description = me.StringField()
    topics = me.EmbeddedDocumentListField(Topic)

class Enrollment(me.Document):
    user_id = me.StringField(required=True)
    course = me.ReferenceField(Course, required=True)
    covered_topics = me.ListField(me.StringField())  # list of topic titles covered
    created_at = me.DateTimeField(default=datetime.datetime.utcnow)

class DailyUpdate(me.Document):
    user_id = me.StringField(required=True)
    course = me.ReferenceField(Course, required=True)
    text = me.StringField(required=True)
    created_at = me.DateTimeField(default=datetime.datetime.utcnow)
