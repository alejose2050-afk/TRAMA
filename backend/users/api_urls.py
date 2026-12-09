"""
Rutas API REST para autenticación y administración de usuarios.
"""

from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .api_views import (
    CustomTokenObtainPairView,
    MeAPIView,
    RegisterAPIView,
    UserAdminViewSet,
)

router = DefaultRouter()
router.register('manage', UserAdminViewSet, basename='user-manage')

urlpatterns = [
    path('login/', CustomTokenObtainPairView.as_view(), name='api-login'),
    path('refresh/', TokenRefreshView.as_view(), name='api-refresh'),
    path('register/', RegisterAPIView.as_view(), name='api-register'),
    path('me/', MeAPIView.as_view(), name='api-me'),
    path('', include(router.urls)),
]
