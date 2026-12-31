"""Small model chooses the conversational turn. Only authored prompts are returned."""

import re
from functools import lru_cache

BANK = {
    "trust": (
        "Zweifel am eigenen Ergebnis, Forecast, Vergleich, Test",
        [
            "Angenommen, deine Idee liegt völlig daneben. Mit welchem einfachen Vergleich könntest du das am schnellsten herausfinden?",
            "Wer dürfte dir sagen, dass du dich verrannt hast, ohne dass du dich gleich verteidigen müsstest?",
            "Woran würdest du erkennen, dass es für jemanden nützlich ist, auch wenn die Zahlen nicht perfekt sind?",
        ],
    ),
    "loss": (
        "Verlust, Trauer, Arbeit verändert sich durch KI, Selbstwert",
        [
            "Wenn du an einen richtig guten Arbeitstag von früher denkst, welcher Moment fehlt dir heute am meisten?",
            "Für welchen Teil haben dich Menschen immer wieder angerufen, selbst wenn andere ihn auch hätten erledigen können?",
            "Wem würdest du gern erzählen, was dir fehlt, ohne gleich einen Ratschlag zu bekommen?",
        ],
    ),
    "fear": (
        "Angst, Scham, Blamage, Sorge vor dem Urteil anderer",
        [
            "Das muss hier niemand erfahren. Wem könntest du die unfertige Version zeigen, ohne dich dafür zu rechtfertigen?",
            "Was wäre die eine Antwort, vor der du gerade am meisten Angst hast?",
            "Welche kleine Frage könntest du stellen, ohne den Teil preiszugeben, der dir unangenehm ist?",
        ],
    ),
    "audience": (
        "Nachfrage, Reichweite, wenige Nutzer, Kunden oder Reaktionen",
        [
            "Wenn du an eine einzelne Person aus deiner Zielgruppe denkst, was macht sie heute stattdessen?",
            "Was könntest du jemanden beim nächsten Versuch ausprobieren lassen, während du einfach nur zuschaust?",
            "Wen könntest du fragen, wie er das Problem heute löst, ohne schon deine Idee zu erklären?",
        ],
    ),
    "money": (
        "Geld, Preis, Einkommen, verdienen, Geschäftsmodell",
        [
            "Wer hatte zuletzt einen so spürbaren Vorteil davon, dass du diese Person nach einem bezahlten Versuch fragen könntest?",
            "Welche Entscheidung würde dein Gegenüber mit deiner Hilfe anders treffen?",
            "Wie sähe ein erster bezahlter Nachmittag aus, ohne dass jemand gleich eine ganze Stelle schaffen muss?",
        ],
    ),
    "stuck": (
        "Ratlosigkeit, Überforderung, weiß es nicht, noch völlig offen",
        [
            "Das darf offen bleiben. Wäre es gerade leichter, von einem konkreten Moment aus deiner letzten Woche zu erzählen?",
            "Was davon möchtest du für heute einfach liegen lassen?",
            "Wenn es heute keine Lösung geben muss, was möchtest du trotzdem loswerden?",
        ],
    ),
    "company": (
        "gemeinsam, Verbündete, Gruppe, Partnerschaft, jemanden finden",
        [
            "Wen würdest du gern an denselben Tisch setzen, obwohl die beiden sich sonst nie begegnen würden?",
            "Was könnten zwei von euch schon am ersten Abend miteinander anfangen?",
            "Wer könnte dich überraschen, weil er aus einer völlig anderen Ecke kommt?",
        ],
    ),
    "creative": (
        "kreative Idee, Schreiben, Musik, Kunst, Theater oder Gestaltung",
        [
            "Welche einzelne Szene hast du schon so deutlich vor Augen, dass du sie jemandem zeigen könntest?",
            "Wen würdest du gern dabei beobachten, wie er zum ersten Mal darauf reagiert?",
            "Wie würdest du die Idee jemandem erzählen, der fünf Minuten mit dir auf den Bus wartet?",
        ],
    ),
    "direction": (
        "Neuorientierung, etwas lernen, Berufswechsel, Zukunft, Beruf",
        [
            "Wofür fragen dich Freunde um Rat, obwohl das bis jetzt in keiner deiner Stellenbeschreibungen stand?",
            "Wenn du einen Tag lang bei jemandem über die Schulter schauen könntest, zu wem würdest du gehen?",
            "Welchen Teil deiner bisherigen Arbeit möchtest du auch im nächsten Kapitel behalten?",
        ],
    ),
    "decision": (
        "zwei Wege, entscheiden, Alternativen, aufhören",
        [
            "Was würdest du für einen Tag ausprobieren, wenn du dich damit noch auf nichts festlegst?",
            "Wem würdest du als Erstes von deiner Entscheidung erzählen?",
            "Welche kleine Beobachtung würde deine Meinung tatsächlich ändern?",
        ],
    ),
    "build": (
        "ein Vorhaben, etwas anfangen, bauen, experimentieren",
        [
            "Was davon könntest du jemandem schon morgen in einer unfertigen Version zeigen?",
            "Wen würdest du gern für eine halbe Stunde mit an den Tisch holen?",
            "An welcher Stelle brauchst du einen zweiten Blick, weil du selbst schon zu lange draufgeschaut hast?",
        ],
    ),
    "other": (
        "ein anderes persönliches Thema, noch kein Vorhaben",
        [
            "Was hat dich gerade heute dazu gebracht, das aufzuschreiben?",
            "Wer kennt diese Seite an dir schon?",
            "Was wäre anders, wenn du das morgen einem Menschen deines Vertrauens erzählen könntest?",
        ],
    ),
}
samples = {
    "trust": [
        "Ich kann nicht mehr beurteilen, ob das Ergebnis etwas taugt. Wer kennt sich fachlich aus und kann es auf die Probe stellen?",
        "Wie verlässlich sind diese Daten und Prognosen? Ich vertraue der Vorhersage nicht. Ich brauche eine unabhängige Prüfung und ehrliches Feedback.",
    ],
    "loss": [
        "Ich habe meinen Beruf verloren. Meine Fähigkeiten sind plötzlich wertlos, weil KI meine kreative Arbeit übernimmt. Das macht mich traurig.",
        "Früher war ich gut in meinem Job, jetzt braucht mich niemand mehr. Ich vermisse meine Kollegen und meine alte Arbeit.",
    ],
    "fear": [
        "Mir ist das peinlich. Ich habe Angst davor, dass die Leute mich schief anschauen oder sich über mich lustig machen.",
        "Ich traue mich nicht, das öffentlich zu posten. Ich möchte nicht ausgelacht werden.",
    ],
    "audience": [
        "Meine neue App wird kaum genutzt. Fast niemand hat sich angemeldet. Wie erreiche ich die ersten Leute?",
        "Mein Angebot hatte bislang sehr wenig Nachfrage und nur einige wenige Nutzer. Wie komme ich an Kunden?",
    ],
    "money": [
        "Wie viel kann ich für meine Arbeit verlangen? Ist es realistisch, damit Geld zu verdienen?",
        "Kann ich vom Preis und den Umsätzen mit dieser Geschäftsidee leben?",
    ],
    "stuck": [
        "Ich habe keine Ahnung, wie es weitergehen soll. Ich bin überfordert.",
        "Ich weiß es nicht, bin ratlos und komme gerade nicht weiter.",
    ],
    "company": [
        "Ich suche jemanden zum Mitmachen, gemeinsam etwas starten, zusammenarbeiten. Wer kennt jemanden, den ich fragen könnte?",
        "Ich möchte in einer Gruppe Leute kennenlernen und neue Menschen zusammenbringen.",
    ],
    "creative": [
        "Ich schreibe einen Roman, ein Drehbuch oder ein Theaterstück. Es geht um Sprache, Literatur und Gestaltung.",
        "Ich würde gern eine Geschichte erzählen, ein Bild malen oder Musik machen.",
    ],
    "direction": [
        "Wie kann ich mich beruflich neu orientieren? Ich wünsche mir einen anderen Job oder eine neue Karriere.",
        "Was kann ich lernen, um einen neuen Beruf zu finden?",
    ],
    "decision": [
        "Ich kann mich nicht entscheiden. Was soll ich wählen, welchen Weg soll ich gehen?",
        "Soll ich lieber aufhören oder es noch einmal versuchen?",
    ],
    "build": [
        "Ich habe eine Idee für ein Produkt. Ich will einen Prototyp bauen und testen.",
        "Ich möchte eine neue App oder eine Website entwickeln. Wo fange ich an?",
    ],
    "other": [
        "Es geht um meine Freizeit und meinen Alltag mit Freunden oder Familie.",
        "Ein persönlicher Wunsch. Ich möchte etwas über mich erzählen.",
    ],
}


def vectors(ollama, model, texts):
    return ollama("embed", dict(model=model, input=texts, keep_alive="3m"))[
        "embeddings"
    ]


@lru_cache(maxsize=1)
def references(ollama, model):
    # Only public, fixed comparison sentences are cached.
    labels = [key for key, examples in samples.items() for _ in examples]
    texts = [txt for examples in samples.values() for txt in examples]
    return list(zip(labels, vectors(ollama, model, texts)))


def answer(ollama, model, turns):
    vecs = references(ollama, model)
    msg = [m["content"] for m in turns if m["role"] == "user"]
    last = msg[-1]
    memory = " ".join(m["content"] for m in turns if m["role"] == "assistant")
    features = vectors(ollama, model, [last] + ([msg[-2]] if len(msg) > 1 else []))

    def score(other):
        return max(
            sum(v * w for v, w in zip(x, other)) * (1 if i == 0 else 0.69)
            for i, x in enumerate(features)
        )

    best = sorted([(score(v), k) for k, v in vecs], reverse=True)
    label = best[0][1] if best[0][0] > 0.40 else "other"
    if re.fullmatch(
        r"(?i)(keine ahnung|weiß ich nicht|ich weiß (es )?nicht|vielleicht|weiss nicht|keine idee)[.?! ]*",
        last.strip(),
    ):
        label = "stuck"
    pool = BANK[label][1] + BANK["other"][1]
    q = next((x for x in pool if x not in memory), pool[0])
    if (
        label == "audience"
        and re.search(r"(?i)nur (eine[rn]?|1)\b", last)
        and q == pool[0]
    ):
        q = "Mich interessiert die Ausnahme. Hast du die eine Person schon gefragt, warum sie mitgemacht hat?"
    lead = {
        "build": "Der erste Versuch darf klein sein.",
        "trust": "Eine Gegenprobe wäre ein Anfang.",
        "fear": "Du bestimmst, wie viel du von dir zeigst.",
        "creative": "Du kannst mit dem anfangen, was du aus eigener Erfahrung kennst.",
        "company": "Vielleicht fängt es mit zwei Menschen an.",
        "direction": "Wir können den alten Jobtitel für einen Moment weglassen.",
        "loss": "Wir müssen aus dem Verlust nicht sofort eine Chance machen.",
    }
    if label in lead and lead[label] not in memory and len(msg) == 1:
        q = lead[label] + " " + q
    return {"answer": q, "topic": label}
