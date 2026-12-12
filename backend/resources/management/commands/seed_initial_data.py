"""
Comando idempotente para cargar datos iniciales solo cuando la base de datos está vacía.
Evita que al reiniciar el contenedor Docker se sobrescriban las inscripciones de alumnos,
roles modificados o nuevos recursos creados durante el uso del sistema.
"""

from django.contrib.auth import get_user_model
from django.core.management import BaseCommand, call_command

from resources.models import Category, Subject

User = get_user_model()


class Command(BaseCommand):
    help = 'Carga fixtures iniciales únicamente si aún no existen registros base.'

    def handle(self, *args, **options):
        if not User.objects.exists():
            self.stdout.write('Cargando usuarios iniciales (initial_users)...')
            call_command('loaddata', 'initial_users')
        else:
            self.stdout.write('Usuarios existentes detectados; se omite initial_users para preservar cambios.')

        if not Category.objects.exists() or not Subject.objects.exists():
            self.stdout.write('Cargando categorías, materias y recursos iniciales (initial_resources)...')
            call_command('loaddata', 'initial_resources')
        else:
            self.stdout.write('Materias y recursos existentes detectados; se omite initial_resources para preservar inscripciones.')
