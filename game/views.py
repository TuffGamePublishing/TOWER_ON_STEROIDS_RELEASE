from django.shortcuts import render

MODES = tuple(f"mode{index}" for index in range(1, 7))
EX_MODES = tuple(f"ex_mode{index}" for index in range(1, 7))
VALID_MODES = MODES + EX_MODES
DEF_MODE = "mode1"


def _mode_from_request(request):
    mode = request.GET.get("mode", DEF_MODE)
    if mode not in VALID_MODES:
        return DEF_MODE
    return mode


def index(request):
    return render(request, "menu.html")


def modes(request):
    return render(request, "modes.html", {"modes": MODES})


def pregame(request):
    mode = _mode_from_request(request)
    return render(request, "pregame.html", {"mode": mode})


def play(request):
    return render(request, "index.html", {"mode": _mode_from_request(request)})


def game_over(request):
    return render(request, "game_over.html", {"mode": _mode_from_request(request)})

def victory(request):
    return render(request, "victory.html", {"mode": _mode_from_request(request)})

def extreme_menu(request):
    return render(request, "extreme_menu.html", {"mode": _mode_from_request(request)})
