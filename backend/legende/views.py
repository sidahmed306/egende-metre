from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.shortcuts import get_object_or_404
from .models import Exploit


def liste_exploits(request):
    exploits = Exploit.objects.order_by('-respects')
    data = [
        {
            "id": e.id,
            "titre": e.titre,
            "description": e.description,
            "respects": e.respects,
        }
        for e in exploits
    ]
    return JsonResponse(data, safe=False)


@csrf_exempt
def donner_respect(request, id):
    if request.method != "POST":
        return JsonResponse({"erreur": "Utilise POST"}, status=405)
    exploit = get_object_or_404(Exploit, id=id)
    exploit.respects += 1
    exploit.save()
    return JsonResponse({"id": exploit.id, "respects": exploit.respects})