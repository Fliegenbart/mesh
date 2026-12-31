"""Additional synthetic checks with previously unused expressions, two concurrent at most."""

import sys
import time
from concurrent.futures import ThreadPoolExecutor

if "predict" not in globals():
    import json
    from dialog import predict, WELCOME, DialogError
ADDITIONAL = [
    "Ich habe mit einem Sprachmodell ein Hörspiel geschrieben. Nur die letzte Pause vor dem Abspann habe ich gegen den Rat der anderen länger gemacht.",
    "Ob meine Vorhersage für die Warteschlange stimmt, weiß ich nicht. Ich traue mich nicht, das den anderen zu zeigen.",
    "Meine Mutter hat sich heute zum ersten Mal seit Wochen an die Melodie von früher erinnert. Ich will das einfach festhalten.",
    "Ich will nichts verkaufen. Ich würde nur gern einmal mit jemandem zeichnen.",
    "Die neue Warenwirtschaft läuft. Aber im Lager tippen sie jetzt alles zweimal.",
    "Unsere Nachbarin hat eine Patenschaft vorgeschlagen. Ich bin noch unsicher, ob ich zusagen soll.",
    "Bitte frag nicht, wo ich arbeite oder wie ich heiße. Ich habe eine Idee und fange immer wieder von vorne an.",
    "Was bleibt von mir als Übersetzerin, wenn die Maschine die Rohfassung schreibt?",
    "Wo könnte ich als Anfänger mit anderen am alten Fahrrad schrauben? Allein gehe ich bestimmt nicht hin.",
    "Der Rechner empfiehlt, die Hotline zu schließen. Wir zählen bisher nur die Anrufe, die wir annehmen.",
]


def check(pair):
    i, sentence = pair
    t = time.monotonic()
    try:
        answer = predict([dict(question=WELCOME, answer=sentence)], "ask", sys.argv[1])
    except DialogError as exc:
        answer = {"failure": str(exc)}
    return [i, answer, round(time.monotonic() - t, 3)]


if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=2) as pool:
        for record in pool.map(check, enumerate(ADDITIONAL, 1)):
            print(json.dumps(record, ensure_ascii=False), flush=True)
