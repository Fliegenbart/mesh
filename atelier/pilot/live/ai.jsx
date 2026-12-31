import React, { useEffect, useRef, useState } from "react";
import {
  useMesh,
  B,
  IB,
  I,
  Head,
  Hint,
  Write,
  Row,
  Section,
  short,
  topics,
  name,
} from "./base";
import { Interests } from "./work";
import { angles, closest } from "./thought";
const start = "Was beschäftigt dich gerade wirklich?";
function Mesh({ children }) {
  return (
    <div className="meshsays">
      <span className="tile">
        <I n="star" />
      </span>
      <div className="grow">
        <b>
          Mesh <small> · mit Qwen</small>
        </b>
        <div>{children}</div>
      </div>
    </div>
  );
}
function Mark({ answer, focus }) {
  const pos = focus ? answer.indexOf(focus) : -1;
  return pos < 0 ? (
    answer
  ) : (
    <>
      {answer.slice(0, pos)}
      <mark>{focus}</mark>
      {answer.slice(pos + focus.length)}
    </>
  );
}
function Choice({ turns, saved, post }) {
  const { s, thought, think, go, note, notes, open, say } = useMesh();
  const [angle, topic, body] =
    angles[closest(turns.map((t) => t.answer).join(" "))];
  const tie =
    topic !== "offen" &&
    s.posts.find(
      (p) =>
        p.topic === topic &&
        p.person !== s.uid &&
        !p.done &&
        !s.muted.includes(p.person),
    );
  const [mine, edit] = useState(false);
  const keep = (txt) => {
    note((l) => (l.includes(txt) ? l : [...l, txt]));
    say("In deinem Profil bis zum Neuladen gemerkt.");
    edit(false);
  };
  return (
    <>
      <Mesh>
        {saved
          ? "An diesem Satz von dir bin ich hängen geblieben. Was davon möchtest du behalten?"
          : "Was möchtest du für dich mitnehmen?"}
      </Mesh>
      {saved && <blockquote className="written">{saved}</blockquote>}
      {mine ? (
        <Write
          label="In deinen Worten"
          initial={saved || ""}
          limit={500}
          button="Satz merken"
          submit={keep}
          after={
            <B variant="plain" onClick={() => edit(false)}>
              Abbrechen
            </B>
          }
        />
      ) : (
        <div className="actions">
          {saved && (
            <B
              variant="line"
              icon={notes.includes(saved) ? "check" : "bookmark"}
              onClick={() =>
                notes.includes(saved) ? go("profil") : keep(saved)
              }
            >
              {notes.includes(saved) ? "Privat gemerkt" : "Diesen Satz merken"}
            </B>
          )}
          <B variant="plain" icon="pen-line" onClick={() => edit(true)}>
            {saved ? "Anders sagen" : "Selbst aufschreiben"}
          </B>
          {saved && (
            <B variant="plain" onClick={() => think({ ...thought, saved: "" })}>
              Vorschlag verwerfen
            </B>
          )}
        </div>
      )}
      <Hint>
        Gemerkte Sätze siehst nur du im Profil dieses Fensters. Beim Neuladen
        verschwinden sie.
      </Hint>
      <Section>Vielleicht kennt jemand das Gefühl.</Section>
      {post ? (
        <Row
          title="Dein Beitrag im Kreis"
          icon="users"
          click={() => go("frage", post)}
        />
      ) : (
        <>
          <p>Zum Thema „{angle}“ könntest du so anfangen</p>
          <p className="exampleQuestion">{body}</p>
          <B
            end="arrow-right"
            onClick={() => open("compose", null, { from: "talk", body, topic })}
          >
            Eine Frage formulieren
          </B>
          <Hint>
            Der Vorschlag kommt aus einer Sammlung. Erst nach deiner Freigabe
            erscheint er im Kreis. Keine deiner Antworten wird übernommen.
          </Hint>
        </>
      )}
      {tie && (
        <Row
          id={tie.person}
          title={short(tie.body, 102)}
          sub={name(s, tie.person) + " · " + topics[topic]}
          click={() => go("frage", tie.id)}
        />
      )}
      {s.members.length > 1 && (
        <Row
          icon="hand-heart"
          title="Wie erlebst du mich?"
          sub="Eine vertraute Person um ihr Fremdbild bitten"
          click={() => open("mirror")}
        />
      )}
      <Section>Ein Gedanke für morgen</Section>
      <p>
        Auch ein Team aus einer ganz anderen Branche könnte sich mit deiner
        Frage beschäftigen. Du entscheidest, ob du solche Fälle im Stream sehen
        möchtest.
      </p>
      <Interests small />
      <Row
        icon="briefcase-business"
        title="Fragen von Teams"
        click={() => go("teams")}
      />
      <Row
        icon="user-round"
        title="Zu meinem Profil"
        click={() => go("profil")}
      />
    </>
  );
}
export function AiTalk() {
  const { s, thought, think, home, drafts, confirm, close, request } =
    useMesh();
  const t = thought || {},
    turns = t.turns || [],
    n = turns.length;
  const [pending, wait] = useState(""),
    [error, fail] = useState("");
  const focus = useRef(),
    active = useRef(true),
    lock = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);
  useEffect(() => {
    if (n || error || pending)
      focus.current?.scrollIntoView({ block: "nearest" });
  }, [n, error, pending, t.done, t.question]);
  function clear() {
    confirm(
      "Dein Gespräch verwerfen?",
      "Antworten und Entwürfe verschwinden aus diesem Fenster. Bereits geteilte Beiträge und separat gemerkte Sätze bleiben erhalten.",
      "Gespräch löschen",
      () => {
        for (const k of Object.keys(drafts.current))
          if (k.startsWith("ai-") || k === "compose-talk")
            delete drafts.current[k];
        think(null);
        fail("");
        close();
        window.scrollTo(0, 0);
      },
    );
  }
  async function send(kind, list, refocus = false) {
    if (lock.current) return false;
    const payload = { actor: s.uid, consent: "qwen-1", kind, turns: list };
    if (
      new TextEncoder().encode(JSON.stringify({ action: "meshAI", ...payload }))
        .length > 8120
    ) {
      fail(
        "Der Verlauf ist zu lang. Kürze deine Antwort oder wähle einen einzelnen Satz für die nächste Frage.",
      );
      return false;
    }
    lock.current = true;
    wait(kind);
    fail("");
    try {
      const data = await request("meshAI", payload);
      if (!active.current) return false;
      const next = { ai: true, turns: list, question: data.text };
      if (kind === "note")
        Object.assign(next, { saved: data.text, done: true });
      else
        next.turns = list.map((turn, i) =>
          i === list.length - 1 ? { ...turn, focus: data.focus } : turn,
        );
      if (refocus) {
        for (const k of Object.keys(drafts.current))
          if (k.startsWith("ai-")) delete drafts.current[k];
      }
      think(next);
      return true;
    } catch (err) {
      if (active.current) fail(err.message);
      return false;
    } finally {
      lock.current = false;
      if (active.current) wait("");
    }
  }
  const clean = turns.map(({ question, answer }) => ({ question, answer }));
  function ask(answer) {
    const list = [...clean, { question: t.question || start, answer }];
    return send(list.length === 6 ? "note" : "ask", list);
  }
  function browser() {
    const draft = drafts.current["ai-" + n];
    if (draft) drafts.current["thought" + n] = draft;
    for (const k of Object.keys(drafts.current))
      if (k.startsWith("ai-")) delete drafts.current[k];
    think({
      local: true,
      turns: clean,
      kind: closest(clean.map((x) => x.answer).join(" ")),
    });
  }
  const sentences = n
    ? turns
        .at(-1)
        .answer.split(/(?<=[.!?])\s+/)
        .filter(Boolean)
    : [];
  return (
    <section className="box talk aiTalk">
      {!n && <Head />}
      <div className="trail">
        <IB n="arrow-left" label="Zum Stream" onClick={() => home()} />
        <Hint>Privat · KI auf unserem Server</Hint>
        {n > 0 && (
          <IB
            n="rotate-ccw"
            disabled={!!pending}
            label="Neu anfangen"
            onClick={clear}
          />
        )}
      </div>
      <div className="talkbody">
        {!n && (
          <Mesh>
            Ein Satz genügt. Ich suche dir eine Frage zum Weiterdenken aus.
          </Mesh>
        )}
        {turns.map(({ question, answer, focus }, i) => (
          <React.Fragment key={i}>
            <Mesh>{question}</Mesh>
            <div className="usersays">
              <p className="written">
                <Mark answer={answer} focus={focus} />
              </p>
            </div>
          </React.Fragment>
        ))}
        <div className="talkentry" ref={focus}>
          {t.done ? (
            <Choice turns={turns} saved={t.saved} post={t.post} />
          ) : (
            <>
              {n > 0 && <Mesh>{t.question}</Mesh>}
              {n > 0 && (
                <details className="adjust">
                  <summary>Die Frage passt nicht?</summary>
                  <p>
                    Wähle einen Satz für einen neuen Anfang. Nur dieser Satz
                    geht an Qwen und ersetzt hier das bisherige Gespräch.
                  </p>
                  <div className="samples">
                    {sentences.map((line, i) => (
                      <button
                        key={i}
                        disabled={!!pending}
                        onClick={() =>
                          send("ask", [{ question: start, answer: line }], true)
                        }
                      >
                        {line}
                        <I n="arrow-up-right" size={17} />
                      </button>
                    ))}
                  </div>
                  <Write
                    label="Oder sag es anders"
                    cache="ai-new"
                    limit={500}
                    button="Nur diesen Satz an die KI senden"
                    disabled={!!pending}
                    submit={(answer) =>
                      send("ask", [{ question: start, answer }], true)
                    }
                  />
                </details>
              )}
              <Write
                key={n + "-" + turns[0]?.answer}
                label={n ? "Deine Antwort" : "Hier kannst du einfach anfangen"}
                placeholder={n ? "Vielleicht …" : "Mich beschäftigt gerade …"}
                cache={"ai-" + n}
                limit={500}
                disabled={!!pending}
                button={
                  n === 5
                    ? "Mit der KI abschließen"
                    : n
                      ? "Weiter mit KI"
                      : "Einwilligen und KI fragen"
                }
                shortcut={n > 0}
                submit={ask}
                after={
                  <B
                    variant="plain"
                    aria-label="Ohne KI weiterdenken"
                    disabled={!!pending}
                    onClick={browser}
                  >
                    Ohne KI
                  </B>
                }
              >
                <p className="ai-privacy">
                  {n
                    ? "Mit jeder KI-Frage sendest du den bisherigen Verlauf erneut an Qwen."
                    : "Qwen3.5-9B auf unserem Hetzner-Server erhält bei jeder KI-Frage den bisherigen Verlauf."}{" "}
                  Keine Speicherung der Texte. Kein Einblick für Kreis oder
                  Teams.{" "}
                  <a
                    href="/datenschutz#ki"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Datenschutz
                  </a>
                </p>
              </Write>
              <div role="status">
                {pending && (
                  <p className="waiting">
                    {pending === "ask"
                      ? "Mesh liest mit und sucht eine Rückfrage …"
                      : "Mesh sucht einen Satz in deinen Worten …"}
                  </p>
                )}
              </div>
              {error && (
                <p role="alert" className="warn">
                  {error}
                </p>
              )}
              {n > 0 && (
                <div className="end-talk">
                  <B
                    variant="line"
                    disabled={!!pending}
                    icon="quote"
                    onClick={() => send("note", clean)}
                  >
                    KI einen Satz auswählen lassen
                  </B>
                  <B
                    variant="plain"
                    disabled={!!pending}
                    onClick={() => think({ ...t, done: true })}
                  >
                    Ohne weitere KI-Frage abschließen
                  </B>
                </div>
              )}
            </>
          )}
          {n > 0 && (
            <B
              disabled={!!pending}
              variant="plain"
              icon="rotate-ccw"
              onClick={clear}
            >
              Gespräch löschen und neu anfangen
            </B>
          )}
        </div>
        <details className="aboutTalk">
          <summary>Was macht die KI mit meinen Worten?</summary>
          <p>
            Qwen wählt eine von Mesh vorbereitete Rückfrage und kann eine Stelle
            in deiner Antwort markieren. Es kann sich dabei irren. Nach
            spätestens sechs Antworten schlägt es dir einen deiner eigenen Sätze
            vor. Du kannst früher aufhören.
          </p>
          <p>
            Das Modell erhält deine Worte ohne Profil und ohne Daten über andere
            Personen aus dem Kreis. Bitte schreib hier keine Geheimnisse oder
            sensiblen Angaben. Wir speichern nur den Zeitpunkt der letzten
            Anfrage, die Einwilligungsversion und kurze technische Zähler. Beim
            Neuladen verschwindet das Gespräch.
          </p>
          <p>
            Mit „Ohne KI weiterdenken“ wählt dein Browser die weiteren Fragen
            vor Ort aus. Du kannst die Einwilligung jederzeit für die Zukunft
            widerrufen, indem du den KI-Modus verlässt.
          </p>
        </details>
      </div>
    </section>
  );
}
