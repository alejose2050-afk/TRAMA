"""Rutas API REST para la app resources."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import CategoryViewSet, ResourceViewSet, SubjectViewSet

router = DefaultRouter()
router.register('categories', CategoryViewSet, basename='category')
router.register('subjects', SubjectViewSet, basename='subject')
router.register('', ResourceViewSet, basename='resource')

urlpatterns = [
    path('', include(router.urls)),
]
