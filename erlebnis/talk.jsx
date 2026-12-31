import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { people, first, dilemmas } from "./data";
import {
  tid,
  useHub,
  By,
  B,
  I,
  Hint,
  Avatar,
  TextForm,
  notePreview,
} from "./shared";
import { Hero } from "./stream";
const known = (val) => {
  if (/virus|forecast|prognose|viren|vorhersag/i.test(val)) return 0;
  if (
    /arbeitslos|mein(en)? beruf|job verloren|meine arbeit|werbetext|kampagne|berufswechsel/i.test(
      val,
    )
  )
    return 1;
  if (
    /gemeinschaft|gemeinsam anfangen|großen tisch|an einen tisch|menschen zusammen/i.test(
      val,
    )
  )
    return 2;
  return 3;
};
function Mesh({ children }) {
  return (
    <div className="meshsays">
      <span className="tile">
        <I n="star" size={23} />
      </span>
      <div className="grow">
        <b>Mesh</b>
        <div>{children}</div>
      </div>
    </div>
  );
}
function User({ children }) {
  return (
    <div className="usersays">
      <p className="written">{children}</p>
      <Avatar id="david" size={38} />
    </div>
  );
}
const variants = [
  {
    title: "Du lädst zum Widerspruch ein.",
    detail:
      "Nicht viele Menschen bitten darum, den Fehler in ihrer eigenen Idee zu finden. Ein möglicher nächster Schritt wäre ein Test mit jemandem, der andere Maßstäbe anlegt.",
    draft:
      "Ich setze neue Ideen einem frühen Praxistest aus und lade Menschen mit anderen Perspektiven dazu ein.",
  },
  {
    title: "Dir geht es um den ersten Schritt zu zweit.",
    detail:
      "Du suchst jemanden, der sich für eine halbe Stunde mit an den Tisch setzt. Ein gemeinsamer Versuch könnte mehr klären als eine weitere Woche allein.",
    draft: "Ich bringe Menschen für kleine gemeinsame Versuche an einen Tisch.",
  },
  {
    title: "Vielleicht brauchst du erst einmal ein Gegenüber.",
    detail:
      "Ein offenes Ohr kann für heute genug sein. Dein Gespräch darf hier enden, ohne dass daraus ein Vorhaben oder ein Satz für dein Profil wird.",
    draft: "",
  },
];
export function newSession(text, kind = known(text)) {
  return {
    id: tid(),
    q: text,
    kind,
    step: 1,
    person: dilemmas[kind].person,
    done: false,
  };
}
function reflection(t) {
  const a = dilemmas[t.kind],
    i = t.choice;
  if (t.custom)
    return {
      title: t.custom,
      detail: "So hast du die Beobachtung für dich formuliert.",
      draft: t.custom,
    };
  if (i === 2 && t.kind !== 2) return variants[2];
  if (t.kind === 0 && i === 1)
    return {
      title: "Du fragst nach der Entscheidung hinter der Zahl.",
      detail:
        "Die Kurve für sich interessiert dich weniger als der Mensch, der morgen danach handeln soll. Vielleicht ist das die Frage, die du auch in andere Teams mitbringst.",
      draft:
        "Ich prüfe mit den Menschen, die Entscheidungen treffen, wann eine Prognose im Alltag nützt.",
    };
  if (t.kind === 1 && i === 1)
    return {
      title: "Du stehst für eine Idee ein.",
      detail:
        "Einen Entwurf zu machen und für ihn einzustehen sind zwei verschiedene Dinge. Du erinnerst dich daran, wie sich das zweite angefühlt hat.",
      draft:
        "Ich helfe Kreativteams, Entscheidungen zu treffen und eine gemeinsame Idee gegenüber anderen zu vertreten.",
    };
  if (t.kind === 2 && i === 1)
    return {
      title: "Du schaffst Raum für ehrliche Gespräche.",
      detail:
        "Vielleicht ist es für dich schon ein guter Abend, wenn jemand mit einem leichteren Herzen nach Hause geht. Würdest du das so sagen?",
      draft:
        "Ich gestalte Begegnungen, bei denen Menschen auch Fragliches und Unfertiges besprechen können.",
    };
  if (t.kind === 3 && i !== undefined && i >= 0) return variants[i];
  if (t.free && t.kind < 3 && t.freeTopic !== "direction")
    return { ...a, title: a.truth };
  if (t.free || t.customAnswer)
    return {
      title: "Was nimmst du aus dem Gespräch mit?",
      detail:
        "Mir ist dieser Satz geblieben. „" +
        notePreview(t.last || t.second || t.q, 220) +
        "“ Welche Beobachtung möchtest du selbst festhalten?",
      draft: "",
    };
  return { ...a, title: a.truth };
}
function useScroll(key) {
  let ref = useRef();
  useLayoutEffect(() => {
    if (key && ref.current) {
      let pos = ref.current.getBoundingClientRect();
      if (pos.bottom > window.innerHeight - 80)
        ref.current.scrollIntoView({ block: "end" });
    }
  }, [key]);
  return ref;
}
function archive(d) {
  if (d.session) {
    d.history.unshift(d.session);
    d.session = null;
  }
  delete d.writing.think;
}
export function Talk() {
  const { s, edit, go, open } = useHub();
  const t = s.session,
    a = dilemmas[t?.kind ?? 3];
  const focus = useScroll(t?.step);
  const submit = (text, opt = -1) =>
    edit((d) => {
      let v = d.session;
      if (!v) {
        d.session = newSession(text, opt >= 0 ? opt : known(text));
        return;
      }
      if (v.step === 1) {
        v.second = text;
        v.choice = opt;
        v.customAnswer = opt === -1;
        v.step = 2;
        return;
      }
      if (v.step === 2) {
        v.last = text;
        v.step = 3;
        v.done = true;
      }
    });
  const index = t?.choice >= 0 ? t.choice : 0;
  const follow = t?.customAnswer
    ? "Du schreibst „" +
      notePreview(t.second, 140) +
      "“. Was würde dir jetzt guttun, wenn hier jemand neben dir säße?"
    : a.follow[index];
  if (t?.done) return <Insight />;
  return (
    <>
      <section className="box talk">
        {!t ? (
          <Hero />
        ) : (
          <div className="trail">
            <B
              icon="arrow-left"
              variant="plain"
              onClick={() =>
                edit((d) => {
                  if (d.session.step === 2) {
                    d.session.step = 1;
                    delete d.session.second;
                  } else d.session = null;
                })
              }
            >
              Zurück
            </B>
            <Hint>Nur für dich</Hint>
          </div>
        )}
        <div className="talkbody">
          <Mesh>
            {t
              ? "Was beschäftigt dich gerade wirklich?"
              : "Du musst hier niemanden beeindrucken. Was würdest du gern jemanden fragen, traust dich aber nicht, es öffentlich zu posten?"}
          </Mesh>
          {!t && location.protocol === "http:" && (
            <button className="localTalk" onClick={() => go("frei")}>
              <I n="sparkles" size={18} />
              Frei mit lokaler KI sprechen <I n="arrow-up-right" size={16} />
            </button>
          )}
          {!t && (
            <div className="samples">
              {dilemmas.slice(0, 3).map((a, i) => (
                <button key={i} onClick={() => submit(a.text, i)}>
                  <b>{a.title}</b>
                  <span>
                    {i === 0
                      ? "„Ich habe mit KI einen Kino-Forecast gebaut. Inzwischen weiß ich selbst nicht mehr, ob der was taugt.“"
                      : i === 1
                        ? "„Mir fehlt der Stolz auf meine Arbeit.“"
                        : "„Ich würde gern einen großen Tisch aufstellen.“"}
                  </span>
                  <I n="arrow-up-right" size={18} />
                </button>
              ))}
            </div>
          )}
          {t && (
            <>
              <User>{t.q}</User>
              <Mesh>
                {t.kind === 3
                  ? "Ich würde gern bei deinen Worten bleiben. „" +
                    notePreview(t.q, 150) +
                    "“. "
                  : ""}
                {a.q}
              </Mesh>
              {t.step === 2 && (
                <>
                  <User>{t.second}</User>
                  <Mesh>{follow}</Mesh>
                </>
              )}
            </>
          )}
          <div className="talkentry" ref={focus}>
            {t && (
              <div className="choices">
                {(t.step === 1
                  ? a.answers
                  : t.customAnswer
                    ? [
                        "Jemand, der mir eine andere Sicht anbietet.",
                        "Jemand, der einfach zuhört.",
                      ]
                    : [a.next[index]]
                ).map((text, i) => (
                  <button key={text} onClick={() => submit(text, i)}>
                    {text}
                    <I n="arrow-up-right" size={16} />
                  </button>
                ))}
              </div>
            )}
            <TextForm
              key={t?.step || 0}
              cache={"guided-" + (t?.id || "start") + "-" + (t?.step || 0)}
              mini
              button="Antwort senden"
              placeholder={
                t ? "Deine Antwort …" : "Oder schreib deinen eigenen Gedanken …"
              }
              onSubmit={submit}
            />
          </div>
          <Hint>
            Geführte Demo mit vorbereiteten Fragen. Dein Text bleibt in diesem
            Browser.
          </Hint>
          {t && location.protocol === "http:" && (
            <B variant="plain" icon="sparkles" onClick={() => go("frei")}>
              Frei mit lokaler KI sprechen
            </B>
          )}
        </div>
      </section>
      {s.history.length > 0 && <History />}
    </>
  );
}
function History() {
  const { s } = useHub();
  return (
    <section className="box padded history">
      <h3>Deine früheren Gedanken</h3>
      {s.history.map((t) => (
        <details key={t.id}>
          <summary>{notePreview(t.q, 56)}</summary>
          {[t.q, t.second, t.last, t.custom].filter(Boolean).map((x, i) => (
            <p key={i} className="written">
              {x}
            </p>
          ))}
        </details>
      ))}
    </section>
  );
}
export function EditInsight() {
  const { s, edit, back } = useHub();
  const t = s.session;
  if (!t) return null;
  return (
    <>
      <h2>In deinen Worten</h2>
      <p>Diese Beobachtung ist nur für dich.</p>
      <TextForm
        initial={reflection(t).title}
        limit={220}
        label="Was trifft es besser?"
        button="Änderung übernehmen"
        onSubmit={(val) => {
          edit((d) => {
            d.session.custom = val;
            d.session.accepted = false;
            d.session.dismissed = false;
            delete d.approved[t.id];
            delete d.public[t.id];
          });
          back();
        }}
      />
      <Hint>
        Eine frühere Freigabe für diese Beobachtung wird zurückgezogen.
      </Hint>
    </>
  );
}
export function Insight() {
  const { s, edit, open, go, toast } = useHub();
  const t = s.session;
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [t?.id]);
  if (!t?.done)
    return (
      <section className="box padded">
        <h2>Was beschäftigt dich gerade?</h2>
        <B onClick={() => go("reden")}>Gespräch beginnen</B>
      </section>
    );
  const a = dilemmas[t.kind],
    r = reflection(t);
  const person =
    t.choice === 2 && t.kind !== 2
      ? "lea"
      : t.free && t.kind === 0
        ? "mina"
        : a.person;
  const accept = () => {
    edit((d) => {
      const key = t.id;
      d.session.accepted = true;
      d.session.dismissed = false;
      d.notes[key] = {
        ...r,
        source: t.q,
        second: t.second,
        last: t.last,
        person,
      };
      d.evidence = [key, ...d.evidence.filter((i) => i !== key)];
      d.rejected = d.rejected.filter((i) => i !== key);
      d.goal = person;
    });
    toast("Privat vorgemerkt. Nur du siehst diesen Gedanken.");
  };
  return (
    <div className="stack">
      <section className="box padded reading">
        <div className="between">
          <div className="meshlabel">
            <I n="star" /> Mesh
          </div>
          <Hint>Nur für dich</Hint>
        </div>
        <h2>{t.dismissed ? "Wir lassen das offen." : r.title}</h2>
        <p>
          {t.dismissed
            ? "Es entsteht daraus kein Profilvorschlag. Du entscheidest, ob du etwas mitnehmen möchtest."
            : r.detail}
        </p>
        <details>
          <summary>Wie kam das zustande?</summary>
          <p>
            In der geführten Demo geben deine Antworten die Richtung vor. Hier
            sind deine Worte.
          </p>
          {[t.q, t.second, t.last].filter(Boolean).map((x, i) => (
            <blockquote key={i}>{x}</blockquote>
          ))}
        </details>
        {!t.accepted && !t.dismissed ? (
          <div className="actions">
            <B icon="check" onClick={accept}>
              Das trifft es
            </B>
            <B variant="line" onClick={() => open("reflect")}>
              Anders sagen
            </B>
            <B
              variant="plain"
              onClick={() => edit((d) => (d.session.dismissed = true))}
            >
              Passt nicht
            </B>
          </div>
        ) : t.dismissed ? (
          <B variant="line" onClick={() => open("reflect")}>
            Selbst formulieren
          </B>
        ) : (
          <>
            <Hint ico="circle-check">
              Privat übernommen. Was andere sehen, entscheidest du separat.
            </Hint>
            <B end="arrow-right" onClick={() => go("profil")}>
              Mein Fremdbild ansehen
            </B>
          </>
        )}
      </section>
      <section className="box padded grass">
        <h2>Wer könnte mitdenken?</h2>
        <By id={person} />
        <p>
          {person === "katja" && t.kind === 0 && !t.free && s.incoming !== "no"
            ? "Katja hat dir unabhängig davon eine Begegnung vorgeschlagen. Sie weiß von deinem Forecast aus einer früheren Diskussion. Das hier hat sie nicht gelesen."
            : people[person][5]}
        </p>
        <div className="actions">
          <B
            variant="line"
            end="arrow-right"
            onClick={() =>
              person === "katja" && t.kind === 0 && s.incoming !== "no"
                ? open("intro")
                : go("gespraeche", person)
            }
          >
            {person === "katja" && t.kind === 0 && s.incoming !== "no"
              ? "Katjas Idee ansehen"
              : first(person) + " schreiben"}
          </B>
          {t.post && s.posts.some((p) => p.id === t.post) ? (
            <B variant="plain" onClick={() => go("post", t.post)}>
              Deine Frage
            </B>
          ) : (
            <B
              variant="plain"
              onClick={() =>
                open("compose", null, {
                  fromTalk: true,
                  kind: a.id,
                  body:
                    t.free || t.kind === 3 ? "" : t.choice === 2 ? "" : a.pub,
                })
              }
            >
              Eine Frage formulieren
            </B>
          )}
        </div>
        <Hint>
          Dein Gespräch geht an niemanden. Du kannst direkt wieder in deinen
          Stream.
        </Hint>
      </section>
      <div className="actions">
        <B onClick={() => go("heute")}>Mein Stream</B>
        <B
          variant="plain"
          icon="plus"
          onClick={() => {
            edit(archive);
            go("reden");
          }}
        >
          Neuer Gedanke
        </B>
      </div>
      <History />
    </div>
  );
}
export function FreeTalk() {
  const { s, edit, go, toast } = useHub();
  const [ready, R] = useState(false),
    [busy, P] = useState(false),
    [failed, F] = useState("");
  const abort = useRef(),
    focus = useScroll(s.rapport.length);
  useEffect(() => {
    if (location.protocol === "http:" && location.hostname === "127.0.0.1")
      fetch("/ki/status")
        .then((r) => r.json())
        .then((r) => R(r.ready))
        .catch(() => R(false));
    return () => abort.current?.abort();
  }, []);
  const send = async (text) => {
    if (busy) return;
    F("");
    P(true);
    abort.current = new AbortController();
    let turns = [...s.rapport, { role: "user", content: text }];
    edit((d) => (d.rapport = turns));
    try {
      const r = await fetch("/ki/antwort", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Mesh": "lokal" },
        body: JSON.stringify({ turns: turns.slice(-9) }),
        signal: abort.current.signal,
      });
      if (!r.ok) throw Error();
      const json = await r.json();
      if (!json.answer) throw Error();
      edit((d) => {
        d.rapport.push({ role: "assistant", content: json.answer });
        d.topic = json.topic;
      });
    } catch (e) {
      if (e.name !== "AbortError")
        F("Das lokale Modell antwortet gerade nicht. Dein Text ist noch hier.");
    } finally {
      P(false);
    }
  };
  const finish = () => {
    let qs = s.rapport.filter((x) => x.role === "user").map((x) => x.content);
    edit((d) => {
      archive(d);
      d.session = {
        ...newSession(
          qs[0],
          { trust: 0, loss: 1, direction: 1, company: 2 }[d.topic] ?? 3,
        ),
        second: qs[1],
        last: qs.length > 2 ? qs.at(-1) : "",
        step: 3,
        done: true,
        free: true,
        freeTopic: d.topic,
      };
    });
    go("blick");
  };
  return (
    <section className="box padded talkbody">
      <B variant="plain" icon="arrow-left" onClick={() => go("reden")}>
        Geführtes Gespräch
      </B>
      <h2>Ein freier Gedanke.</h2>
      <Hint>
        Eine lokale KI auf deinem Mac vergleicht den Sinn deiner Antworten und
        wählt eine von Hand geschriebene Rückfrage. Sie kann danebenliegen. Nur
        die letzten neun Nachrichten werden hier verarbeitet.
      </Hint>
      {!ready ? (
        <>
          <p>
            Für das freie Gespräch öffne „Mesh starten.command“ auf dem Mac mit
            Ollama und dem installierten Modell qwen3-embedding:0.6b.
          </p>
          <B end="arrow-right" onClick={() => go("reden")}>
            Offline weiterreden
          </B>
        </>
      ) : (
        <>
          <Mesh>
            Was hast du in letzter Zeit gedacht und gleich wieder für dich
            behalten?
          </Mesh>
          {s.rapport.map((m, i) =>
            m.role === "user" ? (
              <User key={i}>{m.content}</User>
            ) : (
              <Mesh key={i}>{m.content}</Mesh>
            ),
          )}
          <div ref={focus} className="talkentry">
            {busy && <p role="status">Mesh denkt nach …</p>}
            {failed && <p role="alert">{failed}</p>}
            <TextForm
              mini
              button="Lokal senden"
              cache="free"
              disabled={busy}
              placeholder="Hier frei antworten …"
              onSubmit={send}
            />
          </div>
          {s.rapport.length > 0 && (
            <div className="actions">
              <B disabled={busy} onClick={finish}>
                Gedanken mitnehmen
              </B>
              <B
                disabled={busy}
                variant="plain"
                onClick={() => {
                  edit((d) => {
                    d.rapport = [];
                    delete d.topic;
                  });
                  F("");
                  toast("Lokalen Chat geleert");
                }}
              >
                Chat leeren
              </B>
            </div>
          )}
        </>
      )}
    </section>
  );
}
