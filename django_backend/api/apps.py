import os
import sys
import threading
import time
from django.apps import AppConfig

_MAINTENANCE_THREAD_STARTED = False
_THREAD_LOCK = threading.Lock()


class ApiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'

    def ready(self):
        global _MAINTENANCE_THREAD_STARTED

        # Skip during Django management commands like migrate/check or StatReloader parent process
        if any(cmd in sys.argv for cmd in ('makemigrations', 'migrate', 'collectstatic', 'shell')):
            return
        if 'runserver' in sys.argv and os.environ.get('RUN_MAIN') != 'true':
            return

        with _THREAD_LOCK:
            if _MAINTENANCE_THREAD_STARTED:
                return
            _MAINTENANCE_THREAD_STARTED = True

        def _worker():
            from .models import run_lifecycle_maintenance

            while True:
                try:
                    run_lifecycle_maintenance(force=True)
                except Exception:
                    pass
                time.sleep(300)

        t = threading.Thread(target=_worker, name='alice-lifecycle-maintenance', daemon=True)
        t.start()
