# Generated manually and aligned with Django 5.2.11

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('resources', '0001_initial'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='LoanRequest',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('activity_title', models.CharField(max_length=160, verbose_name='actividad académica')),
                ('purpose', models.TextField(blank=True, verbose_name='propósito o detalles')),
                ('start_datetime', models.DateTimeField(verbose_name='fecha y hora de inicio')),
                ('end_datetime', models.DateTimeField(verbose_name='fecha y hora de fin')),
                ('status', models.CharField(choices=[('pending', 'Pendiente'), ('approved', 'Aprobada'), ('rejected', 'Rechazada'), ('returned', 'Devuelto'), ('cancelled', 'Cancelada')], default='pending', max_length=20, verbose_name='estado')),
                ('review_notes', models.TextField(blank=True, verbose_name='observaciones de revisión')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='fecha de solicitud')),
                ('updated_at', models.DateTimeField(auto_now=True, verbose_name='última actualización')),
                ('requester', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='loan_requests', to=settings.AUTH_USER_MODEL, verbose_name='solicitante')),
                ('resource', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='loan_requests', to='resources.resource', verbose_name='recurso')),
                ('reviewed_by', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='reviewed_loans', to=settings.AUTH_USER_MODEL, verbose_name='revisado por')),
            ],
            options={
                'verbose_name': 'solicitud de préstamo',
                'verbose_name_plural': 'solicitudes de préstamo',
                'ordering': ['-created_at'],
            },
        ),
    ]
