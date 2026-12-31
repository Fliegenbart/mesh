import React, { useState } from "react";
import {
  useMesh,
  cx,
  B,
  IB,
  I,
  By,
  Head,
  Hint,
  Avatar,
  Section,
  Row,
  Choose,
  Blank,
  Write,
  name,
  first,
  who,
  topics,
  types,
  short,
  when,
  local,
  setLocal,
} from "./base";

const questions = [
  "Wofür haben dich andere angerufen, lange bevor du wusstest, dass man damit Geld verdienen kann?",
  "Welche Arbeit würdest du auch dann noch selbst machen, wenn eine KI sie in drei Sekunden erledigt?",
  "Was kannst du ziemlich gut, obwohl es in keinem deiner Zeugnisse steht?",
  "Wessen Rat fehlt dir gerade? Was würdest du die Person fragen?",
  "Welche kleine Beobachtung hat dich zuletzt dazu gebracht, deine Meinung zu ändern?",
  "Wann hast du etwas zum ersten Mal gemacht und dich trotzdem sofort zu Hause gefühlt?",
  "Welche Idee ist seit Jahren zu schade zum Wegwerfen und zu unfertig zum Zeigen?",
  "Wann hat dir jemand geholfen, ohne es selbst zu merken?",
  "Für welche kleine Sache, die du tust, hat sich noch nie jemand bedankt?",
  "Wenn du einen Nachmittag lang in jemandes Werkstatt sitzen könntest, wo wärst du?",
  "Was ist dir vor Kurzem misslungen, das du unbedingt noch einmal versuchen willst?",
  "Welche Frage eines Kindes konntest du zuletzt nicht beantworten?",
  "Woran merkst du, dass du mit jemandem gut arbeiten kannst?",
  "Welches Geräusch würdest du gern aus deiner Kindheit aufheben?",
  "Was würdest du heute zum ersten Mal versuchen, wenn niemand dabei zuschaut?",
  "Wie sähe ein guter Arbeitstag für dich in drei Jahren aus?",
  "Welche zwei Menschen würdest du gern einmal am selben Tisch erleben?",
  "Wer hat dir zuletzt etwas zugetraut, das du dir selbst noch nicht zugetraut hast?",
  "Wobei hättest du gern jemanden neben dir, der etwas völlig anderes kann?",
  "Wann hast du zum letzten Mal einem Anfänger etwas abgeschaut?",
  "Mit welcher Frage gehst du gerade schlafen und stehst wieder auf?",
];
function Table() {
  const { s, open, go, enable, note, say } = useMesh();
  const q = questions[s.today % questions.length];
  const [privateMode, showPrivate] = useState(false),
    [all, showAll] = useState(false);
  const responses = s.posts.filter(
    (x) => x.kind === "table" && x.prompt === q && !s.muted.includes(x.person),
  );
  const own = responses.find((x) => x.person === s.uid);
  return (
    <article className="box padded table">
      <div className="meshlabel">
        <I n="coffee" />
        Am langen Tisch · Heute
      </div>
      <h2>{q}</h2>
      <p className="muted">
        Eine Frage von Mesh. Du kannst sie mit in den Tag nehmen oder mit dem
        Kreis teilen, was dir einfällt.
      </p>
      {responses.length > 0 && (
        <div>
          {responses.slice(0, all ? responses.length : 4).map((p) => (
            <button
              key={p.id}
              className="cite"
              onClick={() => go("frage", p.id)}
            >
              <Avatar id={p.person} size={44} />
              <span>
                „{short(p.body, 110)}“
                <small>{name(s, p.person)} · Beitrag öffnen ↗</small>
              </span>
            </button>
          ))}
        </div>
      )}
      {responses.length > 4 && (
        <B variant="plain" icon="users" onClick={() => showAll(!all)}>
          {all
            ? "Weniger zeigen"
            : "Alle " + responses.length + " Antworten lesen"}
        </B>
      )}
      <div className="actions">
        {own ? (
          <B variant="line" onClick={() => go("frage", own.id)}>
            Meine Antwort
          </B>
        ) : (
          <B
            variant="line"
            onClick={() => enable(() => open("compose", null, { prompt: q }))}
          >
            Antworten
          </B>
        )}
        <B
          variant="plain"
          aria-expanded={privateMode}
          onClick={() => showPrivate(!privateMode)}
        >
          {privateMode ? "Schließen" : "Für mich weiterdenken"}
        </B>
      </div>
      {privateMode && (
        <Write
          label="Nur für dich"
          placeholder="Als Erstes fällt mir ein …"
          cache={"table-note-" + s.today}
          button="Als Notiz merken"
          submit={(val) => {
            note((list) => [...list, q + "\n\n" + val]);
            showPrivate(false);
            say("Bis zum Neuladen in deinem Profil gemerkt.");
          }}
        >
          <Hint>
            Dein Gedanke bleibt in diesem Fenster. Bis zum Neuladen findest du
            ihn in deinem privaten Profil.
          </Hint>
        </Write>
      )}
    </article>
  );
}
function Start() {
  const { s, thought, unread, activate, go } = useMesh();
  const next = unread[0];
  if (next) {
    const firstWord = short(first(s, next.id), 11);
    const items = {
      work: [
        <>
          Ein Team hat
          <br />
          dir geantwortet.
        </>,
        "Antwort ansehen",
      ],
      open: [
        <>
          Beide haben
          <br />
          Ja gesagt.
        </>,
        "Zur Vorstellung",
      ],
      ask: [
        <>
          {firstWord} hat an
          <br />
          dich gedacht.
        </>,
        "Vorschlag ansehen",
      ],
      mirror: [
        <>
          Dein Blick ist
          <br />
          gefragt.
        </>,
        "Frage ansehen",
      ],
      opinion: [
        <>
          Eine persönliche
          <br />
          Rückmeldung.
        </>,
        "Fremdbild ansehen",
      ],
      reply: [
        <>
          {firstWord} hat
          <br />
          mitgedacht.
        </>,
        "Antwort ansehen",
      ],
      dm: [
        <>
          Eine Nachricht
          <br />
          für dich.
        </>,
        "Gespräch öffnen",
      ],
      relate: [
        <>
          Du bist damit
          <br />
          nicht allein.
        </>,
        "Reaktion ansehen",
      ],
      result: [
        <>
          Was aus der
          <br />
          Frage wurde.
        </>,
        "Rückblick lesen",
      ],
      helpful: [
        <>
          Deine Antwort
          <br />
          hat geholfen.
        </>,
        "Geschichte ansehen",
      ],
    };
    const item = items[next.key.replace(/[0-9-]+/g, "")];
    if (item)
      return (
        <Head
          title={item[0]}
          button={item[1]}
          action={() => activate(next)}
          moment={
            next.key.startsWith("result") ||
            next.key.startsWith("open") ||
            next.key.startsWith("helpful")
              ? 2
              : 1
          }
        />
      );
  }
  return (
    <Head
      title={
        thought?.turns?.length ? (
          <>
            Wo waren wir
            <br />
            stehen geblieben?
          </>
        ) : null
      }
      button={thought?.turns?.length ? "Weiterreden" : "Gespräch beginnen"}
      action={() => go("reden")}
    />
  );
}
function Pulse() {
  const { s, run } = useMesh();
  const k = "kreis-thema-" + s.uid + "-skip";
  const [hide, H] = useState(!!local(k)),
    [v, V] = useState("");
  if (!s.pulse?.length || hide) return null;
  return (
    <section className="box padded">
      <h3>Was hat dich heute zurückgebracht?</h3>
      <p>
        Mit deiner freiwilligen Antwort hilfst du uns, diesen Kreis zu
        verstehen.
      </p>
      <Choose
        label="Dein Grund"
        value={v}
        options={Object.fromEntries(
          ["Bitte auswählen", ...s.pulse].map((x, i) => [i ? x : "", x]),
        )}
        change={V}
      />
      <div className="actions">
        <B
          disabled={!v}
          onClick={() =>
            run(
              "pulse",
              { reason: v },
              () => H(true),
              "Danke für deine Antwort.",
            )
          }
        >
          Antwort geben
        </B>
        <B
          variant="plain"
          onClick={() => {
            H(true);
            setLocal(k, true);
          }}
        >
          Überspringen
        </B>
      </div>
    </section>
  );
}
function Activity() {
  const { s, unread, activate, open } = useMesh();
  if (!unread.length) return null;
  return (
    <section className="box padded">
      <h2>{s.previous ? "Seit deinem letzten Besuch" : "Für dich passiert"}</h2>
      {unread.slice(0, 3).map((e) => (
        <Row
          key={e.key}
          title={e.title}
          sub={e.sub}
          id={e.id}
          click={() => activate(e)}
        />
      ))}
      {unread.length > 3 && (
        <B variant="plain" end="arrow-right" onClick={() => open("news")}>
          Alle Neuigkeiten
        </B>
      )}
    </section>
  );
}
function score(p, s, topic) {
  if (p.result && p.watching && p.updated > p.seen)
    return [10, "Du folgst dieser Geschichte"];
  if (p.watching && !p.done) return [7, "Du folgst dieser Frage"];
  if (p.person === s.uid) return [1, ""];
  if (p.done) return [-1, ""];
  if (p.topic === topic && topic !== "offen")
    return [6, "Dein Thema · " + topics[topic]];
  if (
    p.kind === "project" &&
    ["paid", "role"].includes(who(s, s.uid).available)
  )
    return [5, "Du bist offen für berufliche Anfragen"];
  if (p.kind === "opportunity" && who(s, s.uid).available === "together")
    return [5, "Du möchtest etwas mit anderen anfangen"];
  if (
    s.posts.some(
      (x) => x.person === s.uid && x.topic !== "offen" && x.topic === p.topic,
    )
  )
    return [4, "Passt zu einer deiner Fragen"];
  if (s.messages.some((x) => x.sender === p.person || x.receiver === p.person))
    return [3, "Ihr seid im Gespräch"];
  return [2, ""];
}
import { WorkToday } from "./work";
export function Stream() {
  const { s, tab, setTab, topic, filter, setFilter, open, go, home, refresh } =
    useMesh();
  const personal = tab === "Für dich",
    result = tab === "Was daraus wurde";
  const quiet = ["quiet", "think"].includes(who(s, s.uid)?.available);
  let posts = s.posts.filter(
    (p) =>
      !s.muted.includes(p.person) &&
      (result
        ? !!p.result
        : filter === "alle"
          ? true
          : filter === "folge"
            ? p.watching
            : filter === "meine"
              ? p.person === s.uid
              : filter === "projekte"
                ? p.kind === "project"
                : filter === "offene"
                  ? !p.done
                  : p.topic === filter),
  );
  if (personal && quiet)
    posts = posts.filter(
      (p) => p.kind !== "project" || p.person === s.uid || p.watching,
    );
  if (personal)
    posts.sort(
      (a, b) =>
        score(b, s, topic)[0] - score(a, s, topic)[0] ||
        Math.max(b.ts, b.updated) - Math.max(a.ts, a.updated) ||
        b.id - a.id,
    );
  if (result) posts.sort((a, b) => b.updated - a.updated);
  const table = personal && filter === "alle";
  if (table)
    posts = posts.filter(
      (p) =>
        p.kind !== "table" ||
        p.prompt !== questions[s.today % questions.length],
    );
  const review = s.posts.find(
    (p) =>
      p.person === s.uid &&
      !p.result &&
      s.replies.some((r) => r.post === p.id && !s.muted.includes(r.person)),
  );
  return (
    <>
      <Start />
      {tab === "Für dich" && <WorkToday />}
      <div className="tabs" aria-label="Ansicht">
        {["Für dich", "Im Kreis", "Was daraus wurde"].map((k) => (
          <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>
            {k}
          </button>
        ))}
        {!result && (
          <IB
            n="filter"
            label="Stream filtern"
            fill={filter !== "alle"}
            onClick={() => open("filter")}
          />
        )}
      </div>
      {filter !== "alle" && !result && (
        <B
          variant="sub"
          end="x"
          className="filterpill"
          onClick={() => setFilter("alle")}
        >
          {filters[filter]}
        </B>
      )}
      <div className="stack">
        {table && <Activity />}
        {review && (table || result) && (
          <section className="box padded grass">
            <div className="meshlabel">
              <I n="sprout" />
              Deine Frage
            </div>
            <h2>Wie ging es weiter?</h2>
            <p>{short(review.body, 142)}</p>
            <p>
              Jemand hat über deine Frage nachgedacht. Erzähl dem Kreis, was du
              ausprobiert hast.
            </p>
            <B onClick={() => open("result", review.id)}>Rückblick schreiben</B>
          </section>
        )}
        {!posts.length && (!table || !s.posts.length) && (
          <Blank
            title={
              result
                ? "Was wurde eigentlich daraus?"
                : filter !== "alle"
                  ? "Hier ist es noch ruhig."
                  : s.members.length === 1
                    ? "Du kannst den Anfang machen."
                    : "Womit fangen wir an?"
            }
            icon={result ? "sprout" : "feather"}
            button={
              result ? (
                <B variant="line" onClick={() => go("rueckblick")}>
                  Mein Rückblick
                </B>
              ) : filter !== "alle" ? (
                <B variant="line" onClick={() => setFilter("alle")}>
                  Alle Themen zeigen
                </B>
              ) : (
                <B variant="line" onClick={() => open("compose")}>
                  Eine Frage stellen
                </B>
              )
            }
          >
            {result
              ? "Hier erscheinen die Fortsetzungen, die Menschen im Kreis selbst schreiben. Du kannst bei deinen eigenen Beiträgen jederzeit erzählen, wie es weiterging."
              : filter !== "alle"
                ? "In dieser Auswahl gibt es gerade keine Beiträge."
                : "Eine unfertige Idee reicht. Wer später dazukommt, kann mit dir darüber nachdenken. Eine Antwort landet nur bei euch beiden."}
          </Blank>
        )}
        {posts.map((p, i) => (
          <React.Fragment key={p.id}>
            {personal && score(p, s, topic)[1] && (
              <div className="reason">
                <I n="star" size={16} /> {score(p, s, topic)[1]}
              </div>
            )}
            <Post p={p} result={result} />
            {i === 0 && table && <Table key={s.today} />}
          </React.Fragment>
        ))}
        {table && !posts.length && <Table key={s.today} />}
        {table && <Pulse />}
        {!result && (
          <section className="end">
            <I n="leaf" size={24} />
            <h3>Das war’s für den Moment.</h3>
            <p>
              {tab === "Für dich"
                ? "Was interessiert dich gerade besonders?"
                : "Ist dir beim Lesen jemand eingefallen?"}
            </p>
            <div className="actions">
              <B variant="line" icon="settings-2" onClick={() => open("tune")}>
                Mein Thema
              </B>
              <B
                variant="plain"
                icon="rotate-ccw"
                onClick={() => refresh(true)}
              >
                Aktualisieren
              </B>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
const filters = {
  alle: "Alle Beiträge",
  folge: "Folge ich",
  meine: "Von mir",
  offene: "Noch offen",
  projekte: "Bezahlte Projekte",
  ...topics,
};
export function Filter() {
  const { filter, setFilter, close, open } = useMesh();
  return (
    <>
      <h2>Was interessiert dich?</h2>
      <B variant="plain" icon="settings-2" onClick={() => open("tune")}>
        Persönliche Reihenfolge ändern
      </B>
      {Object.entries(filters).map(([k, v]) => (
        <Row
          key={k}
          title={v}
          side={<I n={filter === k ? "circle-check" : "circle-dashed"} />}
          click={() => {
            setFilter(k);
            close();
          }}
        />
      ))}
    </>
  );
}
export function Tune() {
  const { topic, setTopic, home } = useMesh();
  return (
    <>
      <h2>Wofür hast du gerade ein Ohr?</h2>
      <p>
        „Für dich“ sortiert passende Fragen weiter nach oben. Deine Auswahl
        bleibt in diesem Browser.
      </p>
      {Object.entries({ ...topics, offen: "Alle Themen" }).map(([k, v]) => (
        <Row
          key={k}
          title={v}
          side={<I n={topic === k ? "circle-check" : "circle-dashed"} />}
          click={() => {
            setTopic(k);
            home();
          }}
        />
      ))}
    </>
  );
}
function Post({ p, result = false, full = false }) {
  const { s, open, run, go, confirm, home, enable, say, busy } = useMesh();
  const mine = p.person === s.uid;
  const replies = s.replies.filter(
    (r) => r.post === p.id && !s.muted.includes(r.person),
  );
  const heading =
    p.kind && p.kind !== "question" ? types[p.kind] : topics[p.topic];
  const view = () => go("frage", p.id);
  const toggle = () =>
    run(
      p.watching ? "unfollow" : "follow",
      { id: p.id },
      null,
      p.watching
        ? "Du folgst der Frage nicht mehr."
        : "Die Fortsetzung erscheint bei dir zuerst.",
    );
  function remove() {
    confirm(
      "Beitrag löschen?",
      "Auch die zugehörigen Antworten, Vorstellungen und Gespräche zu dritt werden gelöscht. Private Direktnachrichten bleiben bestehen.",
      "Beitrag löschen",
      () =>
        run(
          "remove",
          { id: p.id },
          () => home(),
          "Dein Beitrag wurde entfernt.",
        ),
    );
  }
  function flag() {
    confirm(
      "Diesen Beitrag melden?",
      "Du blendest ihn für dich aus. Die Betreiber bekommen die Beitragsnummer und deine Platznummer. Bei dringenden Fragen erreichst du David über den Kontakt.",
      "Melden und ausblenden",
      () =>
        run("flag", { id: p.id }, () => home(), "Die Meldung ist eingegangen."),
    );
  }
  return (
    <article
      className={cx("box post", p.kind === "project" && "project")}
      data-post={p.id}
    >
      <div className="between">
        <By
          id={p.person}
          size="var(--postface)"
          detail={
            heading + " · " + when(s, p.ts) + (p.done ? " · abgeschlossen" : "")
          }
        />
        <IB
          label={p.saved ? "Aus Gespeichert entfernen" : "Speichern"}
          n="bookmark"
          fill={!!p.saved}
          aria-pressed={!!p.saved}
          onClick={() =>
            enable(() =>
              run(
                "save",
                { id: p.id, on: !p.saved },
                null,
                p.saved
                  ? "Aus deiner Sammlung entfernt."
                  : "Nur für dich gespeichert.",
              ),
            )
          }
        />
      </div>
      {p.prompt && <h3>{p.prompt}</h3>}
      {(p.budget || p.place) && (
        <p className="terms">
          {[p.budget, p.place].filter(Boolean).join(" · ")}
        </p>
      )}
      <p className={cx("written", result && "quiet")}>{p.body}</p>
      {p.result &&
        (result || full ? (
          <div className="resultblock">
            <Section>Was daraus wurde</Section>
            <p className="written">{p.result}</p>
            <small>{when(s, p.updated)}</small>
            {p.watching && p.seen < p.updated && (
              <B
                variant="plain"
                icon="check"
                onClick={() =>
                  run("seen", { id: p.id }, null, "Als gelesen markiert.")
                }
              >
                Als gelesen markieren
              </B>
            )}
          </div>
        ) : (
          <button className="followup" onClick={view}>
            <I n="sprout" />
            Was daraus wurde <I n="arrow-right" size={16} />
          </button>
        ))}
      {mine && p.support?.length > 0 && (
        <p className="support">
          <I n="heart" size={17} />
          {p.support.map((a) => first(s, a.person)).join(", ")} · Kenne ich auch
        </p>
      )}
      {!full && replies.length > 0 && (
        <button className="followup" onClick={view}>
          <I n="message-circle" size={18} />
          {mine
            ? replies.length === 1
              ? "Eine private Antwort"
              : replies.length + " private Antworten"
            : "Deine Antwort ansehen"}
          <I n="arrow-right" size={17} />
        </button>
      )}
      {!mine && !p.done ? (
        <div className="reactions">
          <button
            className={p.related ? "marked" : ""}
            aria-pressed={!!p.related}
            onClick={() =>
              enable(() =>
                run(
                  "relate",
                  { id: p.id, on: !p.related },
                  null,
                  p.related
                    ? "Reaktion entfernt."
                    : "Nur " + first(s, p.person) + " sieht deine Reaktion.",
                ),
              )
            }
          >
            <I n="heart" size={18} fill={!!p.related} />
            Kenne ich
          </button>
          <button onClick={() => open("reply", p.id)}>
            <I n="message-circle" size={18} />
            {p.kind === "project" ? "Interesse" : "Mitdenken"}
          </button>
          {who(s, p.person)?.available !== "quiet" && (
            <button onClick={() => open("intro", p.id)}>
              <I n="nodes" size={18} />
              Ich kenne jemanden
            </button>
          )}
          <IB
            n={p.watching ? "circle-check" : "plus"}
            label={p.watching ? "Nicht mehr folgen" : "Geschichte folgen"}
            aria-pressed={!!p.watching}
            onClick={toggle}
          />
        </div>
      ) : (
        <div className="minebar">
          {mine && (
            <B
              variant="plain"
              icon="sprout"
              onClick={() => open("result", p.id)}
            >
              {p.result ? "Rückblick ändern" : "Was daraus wurde"}
            </B>
          )}
          {mine && <small>Dein Beitrag</small>}
          {!mine && (
            <B
              variant="plain"
              icon={p.watching ? "circle-check" : "plus"}
              onClick={toggle}
            >
              {p.watching ? "Nicht mehr folgen" : "Geschichte folgen"}
            </B>
          )}
        </div>
      )}
      {full ? (
        <div className="historyControls">
          {mine && s.ready && (
            <B
              variant="plain"
              onClick={() => run(p.done ? "reopen" : "pause", { id: p.id })}
            >
              {p.done ? "Wieder öffnen" : "Frage abschließen"}
            </B>
          )}
          <B variant="plain" onClick={mine ? remove : flag}>
            {mine ? "Beitrag entfernen" : "Beitrag melden"}
          </B>
        </div>
      ) : (
        <button className="smalllink" onClick={view}>
          {mine ? "Öffnen und verwalten" : "Beitrag öffnen"}
          <I n="chevron-right" size={14} />
        </button>
      )}
    </article>
  );
}
export function PostPage({ id }) {
  const { s, go, home, open, run, confirm, enable } = useMesh();
  const p = s.posts.find((x) => x.id === id);
  if (!p)
    return (
      <Blank
        title="Dieser Beitrag ist nicht mehr verfügbar."
        button={<B onClick={() => home()}>Zum Stream</B>}
      >
        Vielleicht wurde er zurückgezogen oder ausgeblendet.
      </Blank>
    );
  const mine = p.person === s.uid;
  const answers = s.replies.filter(
    (x) => x.post === id && !s.muted.includes(x.person),
  );
  return (
    <div className="stack">
      <div className="trail">
        <B icon="arrow-left" variant="plain" onClick={() => home()}>
          Zum Stream
        </B>
      </div>
      <Post p={p} full />
      <section className="box padded">
        <h2>{mine ? "Private Antworten" : "Deine Antworten"}</h2>
        {answers.length === 0 && (
          <p>
            {mine
              ? "Wenn jemand mitdenkt, liest du die Antwort hier. Jede Unterhaltung bleibt zwischen zwei Personen."
              : "Du kannst der Person, die diese Frage gestellt hat, unter vier Augen antworten."}
          </p>
        )}
        {answers.map((r) => (
          <div className="privatereply" key={r.id}>
            <By id={r.person} detail={when(s, r.ts) + " · Privat"} />
            <p className="written">{r.body}</p>
            <div className="actions">
              {mine && !r.helpful && (
                <B
                  variant="line"
                  icon="heart"
                  onClick={() =>
                    run(
                      "helpful",
                      { id, reply: r.id },
                      null,
                      "Die Person erfährt, dass es geholfen hat.",
                    )
                  }
                >
                  Das hat geholfen
                </B>
              )}
              {!!r.helpful && <Hint ico="heart">Das hat geholfen.</Hint>}
              {mine && who(s, r.person)?.ready && (
                <B
                  variant="plain"
                  icon="message-circle"
                  onClick={() => enable(() => go("gespraeche", r.person))}
                >
                  {first(s, r.person)} schreiben
                </B>
              )}
              {!mine && (
                <B
                  variant="plain"
                  onClick={() =>
                    confirm(
                      "Antwort entfernen?",
                      "Dein Text und eine eventuelle Markierung werden entfernt.",
                      "Löschen",
                      () =>
                        run("forgetReply", { id: r.id }, () => go("frage", id)),
                    )
                  }
                >
                  Antwort entfernen
                </B>
              )}
            </div>
          </div>
        ))}
        {!mine && who(s, p.person)?.ready && (
          <B
            icon="message-circle"
            variant="plain"
            onClick={() => enable(() => go("gespraeche", p.person))}
          >
            Mit {first(s, p.person)} weiterreden
          </B>
        )}
      </section>
      {mine && (
        <section className="box padded grass">
          <h3>Das war erst der Anfang.</h3>
          <p>
            Wenn sich etwas bewegt, erzähl dem Kreis davon. Du bestimmst, wie
            viel du teilen willst.
          </p>
          <B end="arrow-right" onClick={() => open("result", id)}>
            {p.result ? "Rückblick bearbeiten" : "Rückblick schreiben"}
          </B>
        </section>
      )}
    </div>
  );
}
export function Reply({ id }) {
  const { s, go, run } = useMesh();
  const p = s.posts.find((x) => x.id === id);
  if (!p || p.done) return <p>Diese Frage ist inzwischen geschlossen.</p>;
  return (
    <>
      <By id={p.person} detail={topics[p.topic]} />
      <blockquote>{short(p.body, 250)}</blockquote>
      <h2>Was fällt dir dazu ein?</h2>
      <Write
        cache={"reply" + id}
        label={"Privat an " + name(s, p.person)}
        placeholder="Ich musste gerade an etwas denken …"
        limit={800}
        button="Privat antworten"
        submit={(body) =>
          run(
            "reply",
            { id, body },
            () => go("frage", id),
            "Deine Antwort ist angekommen.",
          )
        }
      >
        <Hint>
          Das lesen nur ihr beide. Du folgst der Geschichte, bis du dich anders
          entscheidest.
        </Hint>
      </Write>
    </>
  );
}
export function Result({ id }) {
  const { s, go, run } = useMesh();
  const p = s.posts.find((x) => x.id === id);
  if (!p) return <p>Dieser Beitrag wurde entfernt.</p>;
  return (
    <>
      <h2>Was ist daraus geworden?</h2>
      <p>{short(p.body, 150)}</p>
      <Write
        cache={"result" + id}
        label="Rückblick für den ganzen Kreis"
        initial={p.result || ""}
        placeholder="Ich habe es ausprobiert. Überrascht hat mich …"
        button="Rückblick teilen"
        submit={(body) =>
          run(
            "result",
            { id, body },
            () => go("frage", id),
            "Dein Rückblick ist im Kreis.",
          )
        }
      >
        <Hint ico="users">
          Auch später Eingeladene lesen den Rückblick. Nenne andere nur, wenn
          sie einverstanden sind. Private Antworten werden nicht übernommen.
        </Hint>
      </Write>
    </>
  );
}
export function Saved() {
  const { s, home } = useMesh();
  const posts = s.posts.filter((p) => p.saved && !s.muted.includes(p.person));
  return (
    <div className="stack">
      {posts.length ? (
        posts.map((p) => <Post p={p} key={p.id} />)
      ) : (
        <Blank
          title="Für einen ruhigen Moment."
          icon="bookmark"
          button={
            <B variant="line" onClick={() => home()}>
              Zum Stream
            </B>
          }
        >
          Über das Lesezeichen an einem Beitrag kannst du ihn hier für dich
          ablegen.
        </Blank>
      )}
    </div>
  );
}

export function Compose({ meta = {} }) {
  const { s, drafts, run, go, enable, say, think, busy, close } = useMesh();
  const key = "compose-" + (meta.prompt || meta.from || "default");
  const [data, set] = useState(
    () =>
      drafts.current[key] || {
        kind: meta.prompt ? "table" : meta.kind || "question",
        body: meta.body || "",
        topic: meta.topic || "offen",
        budget: "",
        place: "",
      },
  );
  const [review, R] = useState(false);
  const change = (k, v) => {
    const copy = { ...data, [k]: v };
    drafts.current[key] = copy;
    set(copy);
  };
  const project = data.kind === "project",
    offer = project || data.kind === "opportunity";
  const canSend =
    data.body.trim().length > 0 && (!project || data.budget.trim()) && !busy;
  const send = () =>
    run(
      "ask",
      {
        body: data.body,
        kind: data.kind,
        topic: data.topic,
        ...(meta.prompt ? { prompt: meta.prompt } : {}),
        ...(offer ? { budget: data.budget, place: data.place } : {}),
      },
      (r) => {
        delete drafts.current[key];
        if (meta.from === "talk") think((old) => ({ ...old, post: r.id }));
        go("frage", r.id);
      },
      "Im Kreis geteilt.",
    );
  if (review)
    return (
      <>
        <h2>So sieht es dein Kreis.</h2>
        <div className="box padded preview">
          <By
            id={s.uid}
            plain
            detail={types[data.kind] + " · " + topics[data.topic]}
          />
          {meta.prompt && <h3>{meta.prompt}</h3>}
          {offer && (
            <p className="terms">
              {[project && data.budget, data.place].filter(Boolean).join(" · ")}
            </p>
          )}
          <p className="written">{data.body.trim()}</p>
        </div>
        <Hint ico="users">
          Alle im Kreis und später eingeladene Mitglieder können diesen Beitrag
          sehen. Antworten sehen jeweils nur du und dein Gegenüber.
        </Hint>
        <div className="actions">
          <B disabled={!canSend} end="arrow-right" onClick={send}>
            Im Kreis teilen
          </B>
          <B variant="plain" onClick={() => R(false)}>
            Noch etwas ändern
          </B>
        </div>
      </>
    );
  return (
    <>
      <h2>
        {meta.prompt
          ? "Deine Antwort am langen Tisch"
          : meta.from
            ? "Was darf raus?"
            : "Was möchtest du teilen?"}
      </h2>
      {meta.prompt ? (
        <blockquote>{meta.prompt}</blockquote>
      ) : (
        <Choose
          label="Dein Beitrag"
          options={
            s.ready
              ? {
                  question: types.question,
                  opportunity: types.opportunity,
                  project: types.project,
                }
              : { question: types.question }
          }
          value={data.kind}
          change={(v) => change("kind", v)}
        />
      )}
      {meta.from && (
        <Hint>
          Dein Gespräch bleibt bei dir. Hier steht nur ein neuer Entwurf. Du
          kannst ihn vollständig ändern.
        </Hint>
      )}
      <label className="field">
        {meta.prompt
          ? "Deine Antwort"
          : offer
            ? "Wen oder was suchst du?"
            : "Deine Frage an den Kreis"}
        <textarea
          rows={5}
          value={data.body}
          onChange={(e) => change("body", e.target.value)}
          maxLength={700}
          placeholder={
            offer
              ? "Ich suche jemanden, der mit mir …"
              : "Ich probiere gerade … Wer hätte Lust, mit mir …?"
          }
        />
      </label>
      {data.body.length > 550 && <small>{data.body.length} / 700</small>}
      {project && (
        <label className="field">
          Honorar oder Rahmen
          <input
            value={data.budget}
            maxLength={55}
            placeholder="z. B. 800 € für einen Tag"
            onChange={(e) => change("budget", e.target.value)}
          />
        </label>
      )}
      {offer && (
        <label className="field">
          Ort und Zeitraum (optional)
          <input
            maxLength={80}
            value={data.place}
            placeholder="z. B. online im Februar"
            onChange={(e) => change("place", e.target.value)}
          />
        </label>
      )}
      <Choose
        label="Thema"
        value={data.topic}
        options={topics}
        change={(v) => change("topic", v)}
      />
      <div className="actions">
        <B disabled={!canSend} end="arrow-right" onClick={() => R(true)}>
          Vorschau
        </B>
        <B
          variant="plain"
          onClick={() => {
            delete drafts.current[key];
            close();
          }}
        >
          Entwurf verwerfen
        </B>
      </div>
      <Hint>Bis du teilst, bleibt der Entwurf in diesem Fenster.</Hint>
    </>
  );
}
