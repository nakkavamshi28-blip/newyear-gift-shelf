from django.urls import path
from . import views

urlpatterns = [
    path('capsules/', views.create_capsule, name='create_capsule'),
    path('capsules/<str:slug>/', views.get_capsule, name='get_capsule'),
    path('capsules/<str:slug>/wishes/', views.add_wish, name='add_wish'),
    path('wishes/<int:wish_id>/react/', views.react_wish, name='react_wish'),
]
