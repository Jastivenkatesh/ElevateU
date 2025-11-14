import mongoengine
from django.conf import settings

def init():
    mongoengine.connect(host=settings.MONGO_URI)
