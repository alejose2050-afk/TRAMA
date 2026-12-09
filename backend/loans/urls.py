"""Rutas API REST para la app loans."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import LoanRequestViewSet

router = DefaultRouter()
router.register('', LoanRequestViewSet, basename='loan')

urlpatterns = [
    path('', include(router.urls)),
]
