from django.apps import AppConfig

class ApiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'

    def ready(self):
        from . import db
        db.init()
        from .scheduler import start_scheduler
        start_scheduler()
