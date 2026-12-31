import React, { useEffect, useRef, useState } from "react";
import {
  P,
  B,
  I,
  cx,
  Head,
  Columns,
  Lock,
  Art,
  SmallHelp,
  Field,
  Topics,
} from "./ui";
import recording from "./recording.json";
import { sampleTopic } from "./exchange.mjs";

export const welcome = "Was beschäftigt dich gerade wirklich?";
export const freshTalk = () => ({
  mode: "",
  key: "",
  draft: "",
  turns: [],
  question: welcome,
  finished: false,
  note: "",
  source: "",
  stored: false,
  error: "",
  custom: false,
  marks: [],
  refocused: false,
});
export function sample(key = "backstube") {
  const r = recording[key];
  return {
    ...freshTalk(),
    mode: "record",
    key,
    turns: [{ question: welcome, answer: r.answers[0] }],
    marks: r.marks,
    question: r.questions[0],
  };
}
const independent = [
  "Was wäre ein guter nächster Schritt für dich?",
  "Wie würdest du es jemandem erzählen, bei dem du nichts erklären musst?",
  "Welcher kleine Moment fällt dir dazu ein?",
  "Was möchtest du für heute mitnehmen?",
  "Was würden andere daran vielleicht übersehen?",
  "Was fehlt dir noch?",
];
export function Example({ choose, more = true }) {
  return (
    <section className="story">
      <Art />
      <div className="storybody">
        <small className="caption">Ein Beispiel zum Durchspielen</small>
        <h2>Das letzte Brot und der letzte Bus.</h2>
        <p>
          Wie aus einem Zweifel in der Backstube eine Begegnung mit einer
          Verkehrsplanerin wird.
        </p>
        <B
          variant="outline"
          end="arrow-right"
          onClick={() => choose("backstube")}
        >
          Beispiel starten
        </B>
        {more && (
          <SmallHelp title="Andere Gespräche lesen">
            <P>
              Aufgezeichnete Antworten aus der Modellprobe mit erfundenen
              Situationen.
            </P>
            {[
              ["eis", "Taugt meine Prognose etwas?"],
              ["bild", "Wofür kann ich Geld verlangen?"],
              ["verein", "Ich würde gern wieder singen."],
            ].map(([key, title]) => (
              <B
                key={key}
                variant="link"
                end="arrow-right"
                onClick={() => choose(key)}
              >
                {title}
              </B>
            ))}
          </SmallHelp>
        )}
        {more && (
          <SmallHelp title="Direkt zur Unternehmensseite">
            <P>Zwei erfundene Szenen, jeweils in einem neuen Tab.</P>
            <a
              className="quicklink"
              href="#stadtlinie"
              target="_blank"
              rel="noopener noreferrer"
            >
              Was sieht das Team? <I n="arrow-up-right" size={17} />
            </a>
            <a
              className="quicklink"
              href="#spielplan"
              target="_blank"
              rel="noopener noreferrer"
            >
              Was passiert nach dem Kennenlernen?{" "}
              <I n="arrow-up-right" size={17} />
            </a>
          </SmallHelp>
        )}
      </div>
    </section>
  );
}
export function Explanation({ engine, mode }) {
  const demo = mode === "record";
  return (
    <section className="asidecard paper">
      <I n={demo ? "play" : "lock-keyhole"} size={24} />
      <h3>{demo ? "Aufgezeichnete Probe" : "Deine Worte gehören dir."}</h3>
      {demo ? (
        <P>
          Die Person ist erfunden. Qwen3.5-9B hat auf dem Hetzner-Server die
          Rückfragen und ein Originalzitat ausgewählt. Du spielst den Test hier
          ohne Verbindung zum Server nach.
        </P>
      ) : (
        <P>
          Du kannst eine Frage anders stellen, überspringen oder einfach
          aufhören. Du entscheidest, ob du später jemandem davon erzählst.
        </P>
      )}
      <SmallHelp title="Wie arbeitet die KI?">
        <P>
          {engine === "ollama"
            ? "Dein freies Gespräch nutzt das Modell Qwen3-VL mit 2 Milliarden Parametern über Ollama auf diesem Mac. "
            : engine === "hetzner"
              ? "Das Modell Qwen3.5-9B läuft für diesen Test vorübergehend auf dem eigenen Hetzner-Server. "
              : "vllm" === engine
                ? "Das Modell dieser Testinstanz heißt mesh-qwen. "
                : "In dieser Ansicht ist kein Live-Modell verbunden. "}
          Das Modell sucht zu deinen Antworten eine von 27 vorbereiteten Fragen
          aus. Die gelbe Markierung zeigt, woran die Frage anknüpft. Mesh kann
          nur Wörter aus deiner Antwort hervorheben. Es kann danebenliegen. Zum
          Schluss kann es dir einen deiner eigenen Sätze zeigen. Daraus entsteht
          keine Bewertung.
        </P>
      </SmallHelp>
    </section>
  );
}

function LiveInfo({ engine, check }) {
  if (engine === "loading")
    return <small role="status">Lokales Modell wird gesucht …</small>;
  if (engine === "off")
    return (
      <div className="info">
        <p>
          Kein Live-Modell verbunden. Du kannst einen Gedanken für dich
          festhalten oder die Hetzner-Probe nachspielen.
        </p>
        {location.protocol === "file:" ? (
          <small>
            Für eigene KI-Antworten starte „Mesh Werkstatt starten.command“ auf
            dem Mac mit Ollama.
          </small>
        ) : (
          <B variant="link" onClick={check} icon="rotate-ccw">
            Verbindung prüfen
          </B>
        )}
      </div>
    );
  return (
    <small className="info">
      <I n="lock" size={15} />
      <span>
        Mit „KI fragen“ sendest du nur dieses Gespräch an{" "}
        {engine === "ollama"
          ? "Qwen auf diesem Mac"
          : engine === "hetzner"
            ? "Qwen3.5-9B auf dem eigenen Hetzner-Server per SSH"
            : "das verbundene Qwen-Testmodell"}
        . Der Mesh-Testserver speichert keinen Gesprächsverlauf. Bitte verwende
        Testtexte.
      </span>
    </small>
  );
}
export function Talk({
  talk: t,
  edit,
  engine,
  check,
  go,
  choose,
  busy,
  setBusy,
  callId,
  askDiscard,
}) {
  const tail = useRef();
  const [aim, setAim] = useState(false);
  const n = t.turns.length,
    replay = t.mode === "record",
    r = recording[t.key],
    more = replay && r.answers.length > n;
  const online = ["ollama", "vllm", "hetzner"].includes(engine);
  const active = n > 0,
    future = t.draft.trim();
  useEffect(() => {
    if (n > 0 && !(replay && n === 1))
      tail.current?.scrollIntoView({ block: "nearest" });
  }, [n, t.finished, t.error]);
  function advance() {
    if (!more) return;
    edit({
      turns: [...t.turns, { question: t.question, answer: r.answers[n] }],
      question: r.questions[n],
      custom: false,
    });
  }
  function other() {
    const choices = independent.filter(
      (q) => !t.turns.some((x) => x.question === q) && q !== t.question,
    );
    edit({
      question: choices[0] || "Was ist dir noch wichtig?",
      custom: true,
      refocused: false,
      error: "",
    });
    setAim(true);
  }
  function end(turns, note, source) {
    edit({
      turns,
      note,
      source,
      stored: false,
      finished: true,
      error: "",
      draft: "",
    });
    go("notiz");
  }
  function keep() {
    let turns = t.turns;
    if (future) turns = [...turns, { question: t.question, answer: future }];
    if (!turns.length) return;
    end(turns, turns.at(-1).answer, "mine");
  }
  async function request(kind, focus = "") {
    const turns =
      kind === "ask" && !focus
        ? [...t.turns, { question: t.question, answer: future }]
        : t.turns;
    if (busy || !turns.length || turns.length > 6 || !online) return;
    const sent = focus ? [{ question: welcome, answer: focus }] : turns;
    const ctrl = new AbortController();
    callId.current = ctrl;
    const timer = setTimeout(() => ctrl.abort(), 37000);
    setBusy(true);
    edit({ error: "" });
    try {
      const resp = await fetch("/api/gespraech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Mesh-Werkstatt": "gespraech",
        },
        body: JSON.stringify({ turns: sent, engine, kind, consent: true }),
        signal: ctrl.signal,
        credentials: "omit",
        cache: "no-store",
      });
      if (!resp.ok) throw Error();
      const obj = await resp.json();
      if (!obj.text || obj.engine !== engine || typeof obj.text !== "string")
        throw Error();
      if (callId.current !== ctrl) return;
      if (kind === "ask") {
        const original = turns.at(-1).answer;
        const candidate = focus || obj.focus;
        const chosen =
          typeof candidate === "string" && original.includes(candidate)
            ? candidate
            : "";
        const marks = [...t.marks.slice(0, turns.length - 1), chosen];
        edit({
          turns,
          marks,
          question: obj.text,
          draft: focus ? t.draft : "",
          mode: "live",
          custom: false,
          refocused: !!focus,
        });
        setAim(false);
      } else end(turns, obj.text, "model");
    } catch {
      if (callId.current === ctrl)
        edit({
          error:
            "Das Modell konnte gerade nicht antworten. Deine Worte stehen noch hier. Versuch es erneut oder halte sie ohne KI fest.",
        });
    } finally {
      clearTimeout(timer);
      if (callId.current === ctrl) {
        setBusy(false);
        callId.current = null;
      }
    }
  }
  const input = (
    <>
      <Field
        label={n ? "Deine Antwort" : "Dein Gedanke"}
        value={t.draft}
        set={(draft) => edit({ draft, error: "" })}
        disabled={busy}
        rows={n ? 3 : 4}
        placeholder={n ? "Ich glaube, es war …" : "Mich beschäftigt gerade …"}
      />
      <div className="actions">
        {online && (
          <B
            disabled={busy || !future}
            end="arrow-right"
            onClick={() => request("ask")}
          >
            KI fragen
          </B>
        )}
        <B
          disabled={busy || (!future && !n)}
          variant={online || engine === "loading" ? "plain" : "solid"}
          onClick={keep}
        >
          Ohne KI festhalten
        </B>
      </div>
      {n > 0 && !future && online && (
        <B
          variant="link"
          disabled={busy}
          icon="feather"
          onClick={() => request("note")}
        >
          KI einen Satz auswählen lassen
        </B>
      )}
      <LiveInfo engine={engine} check={check} />
    </>
  );
  const error = (
    <div role="status" ref={tail} className={cx((t.error || busy) && "status")}>
      {busy ? (
        <span className="flex">
          <I n="star" size={17} />
          Mesh liest mit …
        </span>
      ) : (
        t.error
      )}
    </div>
  );
  if (!active)
    return (
      <Columns
        cls="welcome"
        aside={
          <>
            <Example choose={choose} />
            <div className="quietnote">
              <Lock /> Dein Gespräch bleibt vom Stream und von Unternehmen
              getrennt.
            </div>
          </>
        }
      >
        <section className="opening">
          <div className="flex author">
            <span className="tile">
              <I n="star" />
            </span>{" "}
            Mesh <span className="separator" />
            <Lock />
          </div>
          <h1>Was beschäftigt dich gerade wirklich?</h1>
          <p className="lead">
            Ein halber Satz reicht. Wir können zusammen herausfinden, welche
            Frage darin steckt.
          </p>
          {engine === "hetzner" && (
            <div className="reminder">
              <I n="clock-3" size={18} />
              <span>
                Qwen3.5-9B auf Hetzner · Zeitlich begrenzter Test
                <br />
                Nur erfundene Beispiele eingeben. Die KI liest die bisherigen
                Antworten, sobald du sie fragst.
              </span>
            </div>
          )}
          <div className="composer">
            {input}
            {error}
          </div>
          <div className="moreinfo">
            <SmallHelp title="Was passiert mit meinen Worten?">
              <P>
                Die Werkstatt hat keine Verbindung zu deinem Pilotkonto. Deine
                Eingaben verschwinden beim Neuladen. Für eine KI-Frage bekommt
                das Modell nur die bisherigen Fragen und Antworten dieses
                Gesprächs. Es wählt eine von 27 vorbereiteten Rückfragen aus. Es
                kann eine passende Stelle in deiner Antwort markieren. Du kannst
                auch ganz ohne Modell schreiben.
              </P>
            </SmallHelp>
          </div>
        </section>
      </Columns>
    );
  return (
    <Columns
      aside={
        <>
          <Explanation engine={engine} mode={t.mode} />
          <div className="asidecard paper">
            <h3>Das ist dein Tempo.</h3>
            <P>
              Du kannst den Gedanken für dich behalten oder dir die Frage eines
              anderen Menschen ansehen.
            </P>
            <B variant="link" end="arrow-right" onClick={() => go("heute")}>
              Zum Stream
            </B>
            <B
              variant="link"
              icon="rotate-ccw"
              disabled={busy}
              onClick={askDiscard}
            >
              Gespräch verwerfen
            </B>
          </div>
        </>
      }
    >
      <Head action={<Lock>{replay ? "Aufzeichnung" : "Nur für dich"}</Lock>}>
        Mit Mesh sprechen
      </Head>
      <section className="paper chat">
        {!replay && engine === "hetzner" && (
          <div className="ribbon">
            <I n="clock-3" size={16} />
            Qwen auf Hetzner · live für diese Probe
          </div>
        )}
        {replay && (
          <div className="ribbon">
            <I n="play" size={15} />
            Qwen auf Hetzner · aufgezeichnetes Beispiel
          </div>
        )}
        {t.turns.map((turn, i) => (
          <React.Fragment key={i}>
            <Question>{turn.question}</Question>
            <MyWords
              value={turn.answer}
              focus={i === n - 1 && t.custom ? "" : t.marks[i]}
            />
          </React.Fragment>
        ))}
        {t.finished ? (
          <>
            <div className="info">
              Diesen Gedanken hast du bereits für dich festgehalten.
            </div>
            <div className="actions">
              <B onClick={() => go("notiz")} end="arrow-right">
                Meine Notiz ansehen
              </B>
              <B variant="plain" onClick={askDiscard}>
                Neu anfangen
              </B>
            </div>
          </>
        ) : (
          <>
            <Question>{t.question}</Question>
            {t.refocused && !t.custom && (
              <small className="source">Du hast diesen Satz ausgewählt.</small>
            )}
            {replay ? (
              <>
                {more ? (
                  <>
                    <button className="script" onClick={advance}>
                      <small>Nächste Beispielantwort</small>
                      <span>{r.answers[n]}</span>
                      <b>
                        So antworten <I n="arrow-right" size={17} />
                      </b>
                    </button>
                    <B variant="plain" onClick={keep}>
                      Für heute reicht’s
                    </B>
                  </>
                ) : (
                  <>
                    <p>
                      Hier endet die Aufzeichnung. Welchen deiner Sätze hat Mesh
                      aufgegriffen?
                    </p>
                    <B
                      end="arrow-right"
                      onClick={() => end(t.turns, r.note, "record")}
                    >
                      Meinen Satz ansehen
                    </B>
                  </>
                )}
                <B variant="link" onClick={askDiscard}>
                  Eigene Geschichte anfangen
                </B>
              </>
            ) : (
              <>
                {n >= 6 ? (
                  <>
                    <p>Sechs Antworten für heute. Was davon soll bleiben?</p>
                    <B onClick={keep}>Selbst auswählen</B>
                    {online && (
                      <B
                        variant="plain"
                        onClick={() => request("note")}
                        disabled={busy}
                      >
                        KI auswählen lassen
                      </B>
                    )}
                  </>
                ) : (
                  <>
                    {t.custom && (
                      <small>Eine andere Frage aus dem Fragenvorrat</small>
                    )}
                    <B variant="link" onClick={other} disabled={busy}>
                      Die Frage passt nicht
                    </B>
                    {aim && online && (
                      <div className="refocus">
                        <strong>Worum ging es dir eigentlich?</strong>
                        <small>
                          Wähle einen Satz. Nur dieser Satz geht erneut an die
                          KI.
                        </small>
                        <div className="options">
                          {t.turns
                            .at(-1)
                            .answer.split(/(?<=[.!?])\s+/)
                            .filter(Boolean)
                            .map((text, i) => (
                              <button
                                key={i}
                                onClick={() => request("ask", text)}
                                disabled={busy}
                              >
                                <span>{text}</span>{" "}
                                <b>
                                  Hier nachfragen{" "}
                                  <I n="arrow-right" size={16} />
                                </b>
                              </button>
                            ))}
                        </div>
                        <B variant="plain" onClick={() => setAim(false)}>
                          Bei der anderen Frage bleiben
                        </B>
                      </div>
                    )}
                    {input}
                  </>
                )}
              </>
            )}
          </>
        )}
        {error}
      </section>
    </Columns>
  );
}
function MyWords({ value, focus }) {
  const at = focus ? value.indexOf(focus) : -1;
  return (
    <div className="mine writing">
      {at < 0 ? (
        value
      ) : (
        <>
          {value.slice(0, at)}
          <mark title="Hier knüpft die Frage an">{focus}</mark>
          {value.slice(at + focus.length)}
        </>
      )}
    </div>
  );
}
const Question = ({ children }) => (
  <div className="speaker">
    <span className="tile">
      <I n="star" />
    </span>
    <div>
      <strong>Mesh</strong>
      <p>{children}</p>
    </div>
  </div>
);
export function Notebook({
  mirrors,
  talk: t,
  edit,
  go,
  choose,
  askDiscard,
  permission,
  topics,
}) {
  const [topic, selectTopic] = useState(
    topics.limit || t.savedBefore ? topics.active : sampleTopic(t.key),
  );
  const choices = t.turns.flatMap((v) =>
    v.answer.split(/(?<=[.!?])\s+/).filter(Boolean),
  );
  const [source, setSource] = useState(false);
  const saved = t.stored;
  if (!t.finished)
    return (
      <Columns aside={<Example choose={choose} more={false} />}>
        <Head>Meine Notiz</Head>
        {mirrors}
        <div className="paper asidecard">
          <Lock />
          <h2>Welcher Satz soll bleiben?</h2>
          <p>
            Du kannst hier mit einem eigenen Gedanken anfangen. Alles in dieser
            Probe bleibt nur bis zum Neuladen.
          </p>
          <B end="arrow-right" onClick={() => go("gespraech")}>
            {t.turns.length ? "Weiter im Gespräch" : "Mit Mesh sprechen"}
          </B>
        </div>
      </Columns>
    );
  function adopt(value) {
    edit({ note: value, stored: false, source: "mine" });
  }
  return (
    <Columns
      aside={
        <>
          {permission}
          <section className="asidecard paper">
            <I n="book-open" size={23} />
            <h3>Dein privater Entwurf</h3>
            <P>
              Wenn du später eine Erfahrung zeigen willst, schreibst du dafür
              einen eigenen Text. Diese Notiz wandert dabei nirgends hin.
            </P>
            <B variant="link" end="arrow-right" onClick={() => go("gespraech")}>
              Gespräch ansehen
            </B>
          </section>
        </>
      }
    >
      <Head>Meine Notiz</Head>
      {mirrors}
      <section className="paper notebook">
        <Lock>Privat · nur in diesem Fenster</Lock>
        <h2>{saved ? "Diesen Satz nehme ich mit." : "Kommt es darauf an?"}</h2>
        {!saved ? (
          <>
            <P>
              {t.source === "model" || t.source === "record"
                ? "Mesh hat diesen Satz in deinen Worten gefunden. Du kannst ihn ändern oder einen anderen wählen."
                : "Hier stehen deine eigenen Worte. Du kannst sie kürzen oder ändern."}
            </P>
            <Field
              value={t.note}
              limit={500}
              set={adopt}
              label="Mein Satz"
              rows={4}
            />
            <button
              type="button"
              className="disclosure"
              aria-expanded={source}
              onClick={() => setSource(!source)}
            >
              Einen anderen Satz wählen <I n="chevron-down" size={16} />
            </button>
            {source && (
              <div className="options">
                {choices.map((v, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      adopt(v);
                      setSource(false);
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
            )}
            <Topics
              {...topics}
              active={topic}
              pick={selectTopic}
              title="Was darf in deinem Stream auftauchen?"
            />
            <div className="actions">
              <B
                end="arrow-right"
                disabled={!t.note.trim()}
                onClick={() => {
                  topics.pick(topic);
                  edit({ stored: true, savedBefore: true });
                  go("heute");
                }}
              >
                Festhalten und zum Stream
              </B>
              <B variant="plain" onClick={askDiscard}>
                Verwerfen
              </B>
            </div>
          </>
        ) : (
          <>
            <blockquote className="writing">{t.note}</blockquote>
            <div className="actions">
              <B end="arrow-right" onClick={() => go("heute")}>
                Zum Stream
              </B>
              <B
                variant="outline"
                icon="pencil"
                onClick={() => edit({ stored: false })}
              >
                Bearbeiten
              </B>
              <B variant="plain" onClick={askDiscard}>
                Verwerfen
              </B>
            </div>
          </>
        )}
      </section>
    </Columns>
  );
}
