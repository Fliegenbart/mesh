import React, { useEffect, useRef } from "react";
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
  Choose,
  short,
  topics,
  name,
} from "./base";
import { AiTalk } from "./ai";
import { angles, prompt, closest, reflection } from "./thought";
const start = "Was beschäftigt dich gerade wirklich?";
const examples = [
  [
    "trust",
    "Ich kann selbst kaum noch einschätzen, ob meine Idee etwas taugt.",
  ],
  ["loss", "Was ich mal richtig gut konnte, macht jetzt die KI."],
  [
    "company",
    "Ich möchte etwas anfangen. Und das am liebsten mit jemandem zusammen.",
  ],
];
function MeshSays({ children }) {
  return (
    <div className="meshsays">
      <span className="tile">
        <I n="star" />
      </span>
      <div className="grow">
        <b>Mesh</b>
        {children}
      </div>
    </div>
  );
}
export function Talk() {
  const { s, thought } = useMesh();
  return thought?.local || (!s.qwen && !thought?.ai) ? (
    <LocalTalk />
  ) : (
    <AiTalk />
  );
}
function LocalTalk() {
  const {
    s,
    thought,
    think,
    go,
    home,
    open,
    notes,
    note,
    drafts,
    confirm,
    close,
    say,
  } = useMesh();
  const { turns = [], kind = "other", post, done = false } = thought || {};
  const end = useRef();
  const n = turns.length,
    last = turns.at(-1),
    question = n ? prompt(kind, n - 1) : start;
  const complete = done || n > 3 || !!post;
  const [angle, topic, body] = angles[kind];
  const tie =
    topic !== "offen" &&
    s.posts.find(
      (p) =>
        p.topic === topic &&
        p.person !== s.uid &&
        !p.done &&
        !s.muted.includes(p.person),
    );
  function add(answer, preset) {
    think({
      local: true,
      turns: [...turns, { question, answer }],
      kind: preset || (n ? kind : closest(answer)),
    });
    delete drafts.current["thought" + n];
  }
  function clear() {
    confirm(
      "Dein Gespräch verwerfen?",
      "Die Antworten und der zugehörige Entwurf verschwinden aus diesem Fenster. Bereits geteilte Beiträge und getrennt gemerkte Notizen bleiben erhalten.",
      "Gespräch löschen",
      () => {
        for (const k of Object.keys(drafts.current))
          if (k.startsWith("thought") || k === "compose-talk")
            delete drafts.current[k];
        think(null);
        close();
        window.scrollTo(0, 0);
      },
    );
  }
  useEffect(() => {
    if (n) end.current?.scrollIntoView({ block: "nearest" });
  }, [n, complete]);
  return (
    <section className="box talk">
      {!n && <Head />}
      <div className="trail">
        <IB n="arrow-left" label="Zum Stream" onClick={() => home()} />
        <Hint>Nur in diesem Fenster</Hint>
        {(n > 0 || s.qwen) && (
          <IB n="rotate-ccw" label="Neu anfangen" onClick={clear} />
        )}
      </div>
      <div className="talkbody">
        {!n && (
          <>
            <MeshSays>
              Schreib, wie es dir in den Sinn kommt. Ich stelle dir ein paar
              Fragen dazu. Du entscheidest, ob du später etwas davon erzählen
              möchtest.
            </MeshSays>
            {s.qwen && (
              <B variant="plain" icon="arrow-left" onClick={() => think(null)}>
                Zurück zur KI-Auswahl
              </B>
            )}
            <div className="samples">
              {examples.map(([k, txt]) => (
                <button key={k} onClick={() => add(txt, k)}>
                  {txt}
                  <I n="arrow-up-right" size={17} />
                </button>
              ))}
            </div>
          </>
        )}
        {turns.map((t, i) => (
          <React.Fragment key={i}>
            <MeshSays>{t.question}</MeshSays>
            <div className="usersays">
              <p className="written">{t.answer}</p>
            </div>
          </React.Fragment>
        ))}
        <div className="talkentry" ref={end} aria-live="polite">
          {!complete ? (
            <>
              {n > 0 && <MeshSays>{question}</MeshSays>}
              <Write
                key={n}
                label={n ? "Deine Antwort" : "Oder fang mit deinen Worten an"}
                placeholder={n ? "Vielleicht …" : "Mich beschäftigt gerade …"}
                button={n ? "Weiterdenken" : "Erzählen"}
                cache={"thought" + n}
                submit={(text) => add(text)}
                after={
                  n > 0 && (
                    <B
                      variant="plain"
                      onClick={() => think({ ...thought, done: true })}
                    >
                      Für heute reicht’s
                    </B>
                  )
                }
              />
              {n > 0 && (
                <details>
                  <summary>Die Frage passt nicht?</summary>
                  <Choose
                    label="Worüber möchtest du lieber nachdenken?"
                    options={Object.fromEntries(
                      Object.entries(angles).map(([k, a]) => [k, a[0]]),
                    )}
                    value={kind}
                    change={(k) => think({ ...thought, kind: k })}
                  />
                </details>
              )}
            </>
          ) : (
            <>
              <MeshSays>
                Ich versuche mal, deinen Gedanken in einen Satz zu fassen.
                Trifft das etwas?
              </MeshSays>
              {thought.skip ? (
                <p>Dann bleiben wir bei deinen eigenen Worten.</p>
              ) : (
                <div className="selfread">
                  {thought.edit ? (
                    <Write
                      initial={thought.personal || reflection[kind]}
                      label="Wie würdest du es sagen?"
                      button="Änderung übernehmen"
                      limit={300}
                      submit={(personal) =>
                        think({ ...thought, personal, edit: false })
                      }
                    />
                  ) : (
                    <>
                      <blockquote>
                        {thought.personal || reflection[kind]}
                      </blockquote>
                      <small>
                        Ein Vorschlag zum Thema „{angle}“. Nur du kannst sagen,
                        ob er zu dir passt.
                      </small>
                      <div className="actions">
                        {notes.includes(
                          thought.personal || reflection[kind],
                        ) ? (
                          <B
                            variant="sub"
                            icon="check"
                            onClick={() => go("profil")}
                          >
                            Privat gemerkt
                          </B>
                        ) : (
                          <B
                            variant="line"
                            icon="bookmark"
                            onClick={() =>
                              note((list) => [
                                ...list,
                                thought.personal || reflection[kind],
                              ])
                            }
                          >
                            Das passt zu mir
                          </B>
                        )}
                        <B
                          variant="plain"
                          onClick={() => think({ ...thought, edit: true })}
                        >
                          Anders sagen
                        </B>
                        <B
                          variant="plain"
                          onClick={() => think({ ...thought, skip: true })}
                        >
                          Verwerfen
                        </B>
                      </div>
                    </>
                  )}
                </div>
              )}
              <Section>Deine eigenen Worte</Section>
              <div className="choices">
                {turns.map(({ answer }, i) => (
                  <button
                    type="button"
                    key={i}
                    disabled={notes.includes(answer)}
                    onClick={() => {
                      note((old) => [...old, answer]);
                      say("Bis zum Neuladen in deinem Profil gemerkt.");
                    }}
                  >
                    <I
                      n={notes.includes(answer) ? "check" : "bookmark"}
                      size={16}
                    />
                    {short(answer, 68)}
                  </button>
                ))}
              </div>
              <Hint>
                Gemerkte Sätze findest du bis zum Neuladen privat in deinem
                Profil.
              </Hint>
              {post ? (
                <Row
                  icon="users"
                  title="Dein Beitrag im Kreis"
                  click={() => go("frage", post)}
                />
              ) : (
                <div className="actions">
                  <B
                    end="arrow-right"
                    onClick={() =>
                      open("compose", null, { from: "talk", body, topic })
                    }
                  >
                    Eine Frage formulieren
                  </B>
                  <B variant="plain" onClick={() => go("profil")}>
                    Zu meinem Profil
                  </B>
                </div>
              )}
              {!post && (
                <Hint ico="pen-line">
                  Du startest mit einem Formulierungsvorschlag zum Thema „
                  {angle}“. Deine Antworten werden nicht übernommen.
                </Hint>
              )}
              {tie && (
                <>
                  <h3>Jemand denkt auch über {topics[topic]} nach</h3>
                  <Row
                    title={short(tie.body, 102)}
                    id={tie.person}
                    sub={name(s, tie.person) + " · Im Kreis"}
                    click={() => go("frage", tie.id)}
                  />
                </>
              )}
              <B variant="plain" icon="rotate-ccw" onClick={clear}>
                Gespräch löschen und neu anfangen
              </B>
            </>
          )}
        </div>
        <details className="aboutTalk">
          <summary>Wie wählt Mesh die Fragen aus?</summary>
          <p>
            Ein Textvergleich in deinem Browser sucht zu deinem Einstieg
            passende, vorbereitete Fragen. Die Auswahl kann danebenliegen. Du
            kannst jederzeit die Richtung ändern.
          </p>
          <p>
            In diesem Modus werden keine weiteren Texte an einen Server
            geschickt. Beim Neuladen oder Schließen des Fensters gehen die
            Antworten verloren.
          </p>
        </details>
      </div>
    </section>
  );
}
