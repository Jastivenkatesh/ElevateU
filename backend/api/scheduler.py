from django_apscheduler.jobstores import DjangoJobStore, register_events, register_job
from apscheduler.schedulers.background import BackgroundScheduler
from django.core.mail import send_mail
from django.conf import settings
from .models import DailyUpdate, Enrollment
import datetime
import pytz
import sys

scheduler = None

def daily_reminder():
    local_tz = pytz.timezone('Asia/Kolkata')
    now = datetime.datetime.now(local_tz)
    start = now.replace(hour=0, minute=0, second=0, microsecond=0).astimezone(pytz.UTC)
    enrolled_users = set([e.user_id for e in Enrollment.objects])
    updated_users = set([d.user_id for d in DailyUpdate.objects(created_at__gte=start)])
    pending = enrolled_users - updated_users
    for uid in pending:
        if settings.EMAIL_HOST_USER:
            send_mail(
                subject='Study Reminder',
                message='Please submit your daily study update before end of day.',
                from_email=settings.EMAIL_HOST_USER,
                recipient_list=[settings.EMAIL_HOST_USER],
                fail_silently=True,
            )

def start_scheduler():
    global scheduler
    if scheduler:
        return
    # Only start when running the dev server, not during migrations or shell
    if not any(cmd in sys.argv for cmd in ['runserver', 'runserver_plus']):
        return
    scheduler = BackgroundScheduler(timezone=pytz.UTC)
    scheduler.add_jobstore(DjangoJobStore(), 'default')
    register_events(scheduler)
    hour = settings.REMINDER_HOUR
    scheduler.add_job(daily_reminder, 'cron', hour=hour, minute=0, id='daily_reminder', replace_existing=True)
    scheduler.start()
