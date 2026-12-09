"""
Configuración central de URLs para TRAMA.

Rutas principales:
- '': Página de inicio / catálogo y presentación del sistema.
- 'usuarios/': Módulo de autenticación, registro y perfiles.
- 'admin/': Panel de administración de Django para gestión de modelos.
"""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

from users.views import home_view

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', home_view, name='home'),
    path('usuarios/', include('users.urls', namespace='users')),

    # APIs REST
    path('api/auth/', include('users.api_urls')),
    path('api/resources/', include('resources.urls')),
    path('api/loans/', include('loans.urls')),

    # Documentación interactiva OpenAPI / Swagger
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
]

# Personalización institucional del Panel de Administración
admin.site.site_header = "TRAMA — Administración Universitaria"
admin.site.site_title = "Panel Administrativo TRAMA"
admin.site.index_title = "Gestión de Tablas y Base de Datos del Campus"

# En modo de desarrollo, permite servir archivos estáticos y multimedia
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
