from django.contrib import admin
from django.urls import path
from legende import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/exploits/', views.liste_exploits),
    path('api/exploits/<int:id>/respect/', views.donner_respect),
]