"""
Comando para cargar los datos de prueba solo cuando la base de datos está vacía.
Así evitamos que al reiniciar Docker se borren los alumnos inscritos o los cambios nuevos.
"""

from django.contrib.auth import get_user_model
from django.core.management import BaseCommand, call_command

from resources.models import Category, Subject

User = get_user_model()


class Command(BaseCommand):
    help = 'Carga usuarios, materias y recursos iniciales únicamente si no existen.'

    def handle(self, *args, **options):
        if not User.objects.exists():
            self.stdout.write('Cargando usuarios iniciales...')
            call_command('loaddata', 'initial_users')
        else:
            self.stdout.write('Ya existen usuarios registrados; no se recarga initial_users.')

        if not Category.objects.exists() or not Subject.objects.exists():
            self.stdout.write('Cargando categorías, materias y recursos iniciales...')
            call_command('loaddata', 'initial_resources')
        else:
            self.stdout.write('Ya existen materias y recursos; se conservan las inscripciones actuales.')
