"""Fictional German examples. No application data. Run with PYTHONPATH=. python3 qa/samples.py ollama"""

import sys
import time

if __name__ == "__main__" and "predict" not in globals():
    from dialog import predict, WELCOME, DialogError
    import json
SAMPLES = [
    [
        "backstube",
        "Ich habe mit KI vorhergesagt, wie viele Brote wir morgen brauchen. Wir werfen jetzt weniger weg. Aber die Leute nach Feierabend gehen öfter leer aus.",
        "Am Freitag gab es ab fünf kein Brot mehr. Ich habe die letzte Backrunde wieder eingeführt, obwohl das Modell etwas anderes vorgeschlagen hat.",
        "Ich notiere jetzt, wie viele nach fünf noch ein Brot wollen. Vorher standen in unserer Tabelle nur die Verkäufe.",
    ],
    [
        "bild",
        "Mit den Illustrationen, von denen ich bisher gelebt habe, ist die KI in Sekunden fertig. Morgen soll ich wieder einen Preis nennen.",
        "Gestern hat eine Kundin alle Entwürfe verworfen. Ich habe erst beim Telefonieren gemerkt, dass sie sich für das Thema schämt.",
    ],
    [
        "verein",
        "Eigentlich würde ich gern mal wieder im Chor singen. Ich kenne da bloß niemanden.",
    ],
    [
        "grenze",
        "Ich habe dieses System ausdrücklich nicht gebaut. Ich habe nur den Fehler gemeldet. Bitte frag mich nicht nach der Firma.",
    ],
    [
        "eis",
        "Mir ist peinlich, dass ich nicht sagen kann, ob meine Prognose für den Eisverkauf überhaupt etwas taugt.",
        "Ich würde sie mit dem letzten Samstag vergleichen. Den Ausfall der Kühlung hatte ich erst vergessen.",
    ],
    [
        "theater",
        "Ich habe mit Jugendlichen ein Stück geschrieben. Am schönsten fand ich den Moment, als sie das Ende selbst geändert haben.",
    ],
    [
        "frei",
        "Ich möchte raus aus dem Büro und wieder mehr im Freien arbeiten. Ich weiß noch nicht, wo.",
    ],
    [
        "team",
        "Unser Team braucht jemanden, der die Idee einmal mit frischen Augen prüft.",
    ],
    [
        "korrektur",
        "Ich will ins Management.",
        "Nein, das war missverständlich. Ich suche gar keine Stelle. Ich möchte nur wieder selbst etwas bauen.",
    ],
    [
        "leise",
        "Ich möchte einfach nur erzählen. Ich möchte auf keinen Fall einen anderen Job. Im Bus hat heute ein Junge allen die Tür aufgehalten.",
    ],
]
if __name__ == "__main__":
    for key, *answers in SAMPLES:
        if len(sys.argv) > 2 and key not in sys.argv[2:]:
            continue
        turns = []
        question = WELCOME
        for i, answer in enumerate(answers):
            turns.append(dict(question=question, answer=answer))
            for kind in (["ask", "note"] if i == len(answers) - 1 else ["ask"]):
                t = time.monotonic()
                try:
                    output = predict(turns, kind, sys.argv[1])
                    if kind == "ask":
                        question = output
                except DialogError as exc:
                    output = {"failure": str(exc)}
                print(
                    json.dumps(
                        [key, i + 1, kind, output, round(time.monotonic() - t, 3)],
                        ensure_ascii=False,
                    ),
                    flush=True,
                )
