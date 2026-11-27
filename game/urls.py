from django.urls import path
from django.conf import settings
from django.conf.urls.static import static

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("menu/", views.index, name="menu"),
    path("modes/", views.modes, name="modes"),
    path("pregame/", views.pregame, name="pregame"),
    path("play/", views.play, name="play"),
    path("game-over/", views.game_over, name="game_over"),
    path("victory/", views.victory, name="victory"),
    path("extreme_menu", views.extreme_menu, name="extreme_menu"),
]
