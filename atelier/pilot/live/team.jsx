import React, { useEffect, useRef, useState } from "react";
import {
  Context,
  useMesh,
  Brand,
  I,
  IB,
  B,
  Legal,
  Hint,
  Row,
  Choose,
  short,
  topics,
} from "./base";
import {
  Case,
  Teaser,
  Back,
  Field,
  lenses,
  useDraft,
  status,
  date,
} from "./case";
import { WorkRoom } from "./room";
import { Gone } from "./work";
const keyFrom = (hash) =>
  hash.match(/^#zugang\/([A-Za-z0-9_-]{43})$/)?.[1] || "";
let entry = "";
if (location.pathname === "/team" && location.hash.startsWith("#zugang/")) {
  entry = keyFrom(location.hash);
  history.replaceState(null, "", "/team");
}
function readRoute() {
  const m = location.hash.match(
    /^#(neu|aufgabe|kontakt|teams)(?:\/(\d{1,15}))?$/,
  );
  return m ? [m[1], Number(m[2] || 0)] : ["teams", 0];
}
function Join() {
  const { s, busy, run } = useMesh();
  const [token, set] = useState(entry),
    [org, O] = useState(""),
    [contact, C] = useState(""),
    [ok, accept] = useState(false),
    [link, L] = useState(""),
    [bad, show] = useState(false);
  if (s.closed)
    return (
      <section className="box padded">
        <h1>Der Pilot ist beendet.</h1>
        <p>Für Rückfragen erreichst du uns über den Kontakt am Seitenende.</p>
      </section>
    );
  function read(ev) {
    ev.preventDefault();
    try {
      const url = new URL(link.trim()),
        code = keyFrom(url.hash);
      if (url.origin !== location.origin || url.pathname !== "/team" || !code)
        throw Error();
      set(code);
      show(false);
      L("");
    } catch {
      show(true);
    }
  }
  return (
    <div className="team-join">
      <div className="team-intro">
        <div className="meshlabel">
          <I n="briefcase-business" />
          Mesh für Unternehmen
        </div>
        <h1>Welche Entscheidung würdet ihr heute anders treffen?</h1>
        <p>
          Zeig, wie ihr an eine schwierige Frage herangeht. Vielleicht erkennt
          jemand das Problem wieder, der eure Stellenanzeige nie gelesen hätte.
        </p>
        <div className="team-picture" aria-hidden="true" />
      </div>
      <div className="box padded">
        {token ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (ok && org.trim() && contact.trim())
                run("teamJoin", { token, org, contact, accepted: true }, () => {
                  entry = "";
                  set("");
                });
            }}
          >
            <h2>Dein Teamzugang</h2>
            <Field
              label="Unternehmen oder Team"
              value={org}
              update={O}
              lines={1}
              limit={78}
            />
            <Field
              label="Dein Name im Team"
              value={contact}
              update={C}
              lines={1}
              limit={45}
            />
            <p>
              Mit eurer Frage werden beide Angaben für den Kreis sichtbar. Du
              siehst nur ausdrücklich freigegebene Antworten. Für den Teamzugang
              brauchst du einen eigenen persönlichen Link. Er gilt einmal, die
              Anmeldung danach bis zu 28 Tage in diesem Browser.
            </p>
            <label className="check">
              <input
                type="checkbox"
                checked={ok}
                onChange={(e) => accept(e.target.checked)}
              />
              <span>
                Ich darf für dieses Team sprechen und willige in die
                Verarbeitung für den Pilotversuch ein. Ich behandle Antworten
                vertraulich, nutze sie nur für den vereinbarten Austausch und
                fordere keine unbezahlte Arbeitsprobe.
              </span>
            </label>
            <p>
              <a
                href="/datenschutz#teams"
                target="_blank"
                rel="noopener noreferrer"
              >
                Datenschutz, Widerruf und Löschung
              </a>
            </p>
            <B
              type="submit"
              end="arrow-right"
              disabled={!ok || !org.trim() || !contact.trim() || busy}
            >
              Teamzugang aktivieren
            </B>
          </form>
        ) : (
          <>
            <h2>{s.left ? "Teamzugang gelöscht" : "Mit einem Team starten"}</h2>
            <p>
              Der erste Kreis ist geschlossen. Dein Zugang als Unternehmen ist
              vom persönlichen Zugang getrennt.
            </p>
            <ol className="team-steps">
              <li>
                <b>Ihr macht den Anfang</b>
                <span>
                  Eine echte Situation, eure Entscheidung und die Frage, die
                  euch geblieben ist.
                </span>
              </li>
              <li>
                <b>Ein Mensch gibt euch Einblick</b>
                <span>
                  Ein eigener Gedanke oder eine Erfahrung. Zunächst ohne Namen
                  und ohne Profil.
                </span>
              </li>
              <li>
                <b>Ihr fragt, beide entscheiden</b>
                <span>
                  Erst wenn beide wollen, beginnt ein Austausch. Gebt dem
                  Menschen einen konkreten Blick auf seine Arbeit zurück.
                </span>
              </li>
            </ol>
            <details>
              <summary>Teamlink einfügen</summary>
              <form onSubmit={read}>
                <label className="work-field">
                  Persönlicher Teamlink
                  <input
                    type="password"
                    autoComplete="off"
                    value={link}
                    onChange={(e) => L(e.target.value)}
                  />
                </label>
                {bad && (
                  <p role="alert" className="warn">
                    Bitte füge den vollständigen Link für ein Team ein.
                  </p>
                )}
                <B type="submit" disabled={!link.trim()}>
                  Teamlink öffnen
                </B>
              </form>
            </details>
            <p>
              Für einen neuen Zugang wende dich an{" "}
              <a href="mailto:mail@davidwegener.de">David</a>.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
function Dashboard() {
  const { s, go, confirm, busy, run, close } = useMesh();
  const { tasks, grants } = s.work;
  return (
    <div className="team-layout">
      <div className="stack">
        <section className="team-headed">
          <div className="meshlabel">
            <I n="briefcase-business" />
            {s.org} · {s.contact}
          </div>
          <h1>
            {tasks.length
              ? "Eure Fragen"
              : "Wobei seid ihr selbst noch unsicher?"}
          </h1>
          {!tasks.length && (
            <p>
              Fangt mit einer Entscheidung aus eurer Arbeit an. Nennt gleich, ob
              es um eine offene Stelle geht oder ob ihr einfach mit anderen
              darüber sprechen möchtet.
            </p>
          )}
          <B icon="plus" onClick={() => go("neu")} disabled={tasks.length >= 5}>
            Frage vorbereiten
          </B>
        </section>
        {!!grants.length && (
          <section className="box padded">
            <h2>Freigegebene Antworten</h2>
            <p>
              In der Reihenfolge des Eingangs. Dieselbe Kernfrage gilt für alle.
              Was jemand nicht erwähnt, bleibt offen.
            </p>
            {grants.map((g) => (
              <Row
                key={g.id}
                icon={g.alias ? "message-circle" : "book-open"}
                title={
                  (g.alias ? g.alias + " · " : "") +
                  short(g.card.fields[g.card.kind], 76)
                }
                sub={
                  status(g, true) +
                  " · " +
                  short(tasks.find((t) => t.id === g.task)?.title, 56)
                }
                click={() => go("kontakt", g.id)}
              />
            ))}
          </section>
        )}
        {tasks.map((t) => (
          <Teaser key={t.id} t={t}>
            <B
              end="arrow-right"
              variant="line"
              onClick={() => go("aufgabe", t.id)}
            >
              Frage ansehen
            </B>
            <span className="answer-count">
              {grants.filter((g) => g.task === t.id).length} aktiv
            </span>
          </Teaser>
        ))}
        {!tasks.length && (
          <section className="box padded example-case">
            <div className="meshlabel">
              <I n="book-open" />
              Ein erfundenes Beispiel
            </div>
            <h2>Würdest du den letzten Bus streichen?</h2>
            <p>
              Meistens sind um 22:04 Uhr nur zwei Leute an der Haltestelle vor
              dem Theater. Unser Modell empfahl, die Fahrt zu streichen.
            </p>
            <details>
              <summary>Die Entscheidung dahinter</summary>
              <p>
                Der Vorhang fällt erst um 22:10 Uhr. Wir haben die Abfahrt
                probeweise verschoben. Jetzt steht der letzte Anschluss am
                Bahnhof auf dem Spiel. Was würden wir überprüfen, bevor wir den
                Fahrplan ändern?
              </p>
            </details>
          </section>
        )}
      </div>
      <aside className="stack">
        <section className="box padded grass">
          <div className="meshlabel">
            <I n="lock" />
            Ein geschützter Kreis
          </div>
          <h2>Was ihr sehen könnt</h2>
          <p>
            Nur Antworten, die jemand für genau eine eurer Fragen freigibt. Jede
            Freigabe endet nach sieben Tagen oder früher auf Wunsch.
          </p>
          <p>
            Es gibt keine Suche nach Personen, keine Rangliste und keine
            KI-Bewertung. Ihr trefft eure Entscheidung im Gespräch.
          </p>
        </section>
        <details className="box padded">
          <summary>Teamzugang verwalten</summary>
          <p>
            Angemeldet als {s.contact} bis {date(s.until)} in diesem Browser.
            Für einen Ersatzlink frage David persönlich. Teile deinen
            Browserzugang nicht.
          </p>
          <B
            variant="line"
            disabled={busy}
            onClick={() =>
              confirm(
                "Teamzugang löschen?",
                "Alle eure Fragen und Gespräche verschwinden für beide Seiten. Privat gemerkte Rückmeldungen bleiben bei den Mitgliedern. Deine persönliche Mitgliedschaft ist unabhängig davon.",
                "Team endgültig löschen",
                () => run("teamLeave", { confirmed: true }, close),
              )
            }
          >
            Teamzugang löschen
          </B>
        </details>
      </aside>
    </div>
  );
}
const intro = [
  ["title", "Eure Frage", 112, "Würdest du den letzten Bus streichen?"],
  [
    "scene",
    "Was war die Situation?",
    420,
    "Welche Entscheidung stand an? Was wusstet ihr damals?",
  ],
  [
    "decision",
    "Wie habt ihr entschieden und warum?",
    420,
    "Was habt ihr übersehen oder beinahe falsch gemacht?",
  ],
  [
    "follow",
    "Was bleibt offen?",
    320,
    "Wo würdet ihr gern einen anderen Blick hören?",
  ],
];
const job = [
  ["role", "Offene Rolle", 86, "Rolle und Art der Anstellung"],
  ["place", "Arbeitsort und Umfang", 120, "Wo, wie viel, vor Ort oder remote?"],
  ["salary", "Gehaltsspanne", 110, "Brutto, Währung und Zeitraum"],
];
function NewTask() {
  const { s, busy, run, go } = useMesh();
  const [v, set, clear] = useDraft("new-task", {
    scope: "exchange",
    topic: "offen",
    lens: "missing",
  });
  const [step, move] = useState(0);
  function next(n) {
    move(n);
    window.scrollTo(0, 0);
  }
  const fields =
    step === 0
      ? intro
      : [
          ...(v.scope === "job" ? job : []),
          [
            "goal",
            v.scope === "job"
              ? "Was entscheidet die Person in den ersten 90 Tagen?"
              : "Wofür braucht ihr den Austausch?",
            360,
            "Was darf die Person entscheiden? Welche Grenzen gibt es?",
          ],
        ];
  const criteria = [v.c0, v.c1, v.c2].map((c) => c?.trim() || "");
  const distinct =
    new Set(criteria.map((c) => c.toLocaleLowerCase("de"))).size === 3;
  const valid =
    fields.every(([k]) => v[k]?.trim()) &&
    (step === 0 || (criteria.every(Boolean) && distinct));
  const task = { scope: v.scope, topic: v.topic, lens: v.lens, criteria };
  for (const [k] of [...intro, ...(v.scope === "job" ? job : []), ["goal"]])
    task[k] = v[k]?.trim();
  return (
    <div className="team-editor stack">
      <Back>Übersicht</Back>
      <div className="work-context">
        <span className="meshlabel">
          <I n={step === 2 ? "eye" : "pen-line"} />
          {step + 1} von 3 ·{" "}
          {step === 2 ? "Vorschau" : "Entwurf in diesem Fenster"}
        </span>
        <h1>
          {
            [
              "Worum ringt ihr?",
              "Was wollt ihr herausfinden?",
              "So liest es der Kreis.",
            ][step]
          }
        </h1>
      </div>
      {step === 2 ? (
        <>
          <Case t={{ ...task, org: s.org, person: s.contact }} preview />
          <div className="box padded">
            <p>
              Die Frage, eure Entscheidung, die drei Punkte und eure Teamangaben
              werden im geschlossenen Kreis sichtbar. Lasse vertrauliche und
              personenbezogene Details über Dritte weg. Zum Ändern musst du die
              Frage mitsamt allen Antworten zurückziehen.
            </p>
            <div className="actions">
              <B
                disabled={busy}
                onClick={() =>
                  run(
                    "teamPublish",
                    { task, confirmed: true },
                    (r) => {
                      clear();
                      go("aufgabe", r.id);
                    },
                    "Eure Frage ist jetzt im Kreis sichtbar.",
                  )
                }
              >
                Im Kreis veröffentlichen
              </B>
              <B disabled={busy} variant="plain" onClick={() => next(1)}>
                Überarbeiten
              </B>
            </div>
          </div>
        </>
      ) : (
        <form
          className="box padded"
          key={step}
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) next(step + 1);
          }}
        >
          {step === 0 ? (
            <>
              <label className="work-field">Worum geht es?</label>
              <div className="work-options">
                {[
                  ["exchange", "Nur Austausch"],
                  ["job", "Offene Stelle"],
                ].map(([key, title]) => (
                  <button
                    type="button"
                    aria-pressed={v.scope === key}
                    key={key}
                    onClick={() => set({ scope: key })}
                  >
                    {title}
                  </button>
                ))}
              </div>
              <p>
                {v.scope === "job"
                  ? "Nur für eine tatsächlich freigegebene Stelle. Im nächsten Schritt nennt ihr Rolle, Gehalt und Arbeitsbedingungen."
                  : "Ein offener Austausch ohne Stellenangebot oder Arbeitsauftrag."}
              </p>
            </>
          ) : (
            <p>
              Die drei Punkte stehen von Anfang an für alle fest. Haltet fest,
              was ihr beobachten möchtet, auch wenn jemand aus einer anderen
              Branche kommt.
            </p>
          )}
          {fields.map(([k, label, limit, placeholder]) => (
            <Field
              key={k}
              label={label}
              value={v[k]}
              update={(v) => set({ [k]: v })}
              limit={limit}
              placeholder={placeholder}
              lines={limit <= 120 ? 1 : 3}
            />
          ))}
          {step === 0 ? (
            <>
              <Choose
                label="Thema"
                options={topics}
                value={v.topic}
                change={(topic) => set({ topic })}
              />
              <Choose
                label="Welche Frage steckt dahinter?"
                options={lenses}
                value={v.lens}
                change={(lens) => set({ lens })}
              />
            </>
          ) : (
            <>
              {[
                "Was in den Zahlen fehlt",
                "Einen kleinen Versuch entwerfen",
                "Widersprüche im Team klären",
              ].map((p, i) => (
                <Field
                  key={i}
                  label={
                    (v.scope === "job" ? "Kriterium " : "Gesprächspunkt ") +
                    (i + 1)
                  }
                  value={v["c" + i]}
                  update={(c) => set({ ["c" + i]: c })}
                  limit={110}
                  placeholder={p}
                  lines={1}
                />
              ))}
              {criteria.every(Boolean) && !distinct && (
                <p className="warn">
                  Wählt bitte drei unterschiedliche Punkte.
                </p>
              )}
            </>
          )}
          <div className="actions">
            <B type="submit" end="arrow-right" disabled={!valid}>
              {step === 0 ? "Weiter" : "Vorschau ansehen"}
            </B>
            {step === 1 && (
              <B variant="plain" onClick={() => next(0)}>
                Zurück zur Frage
              </B>
            )}
            <B
              variant="plain"
              onClick={() => {
                clear();
                go("teams");
              }}
            >
              Entwurf verwerfen
            </B>
          </div>
        </form>
      )}
    </div>
  );
}
function Detail({ id }) {
  const { s, go, busy, confirm, close, run } = useMesh();
  const t = s.work.tasks.find((t) => t.id === id);
  if (!t) return <Gone team />;
  const answers = s.work.grants.filter((g) => g.task === id);
  return (
    <div className="team-editor stack">
      <Back>Übersicht</Back>
      <h1 className="team-detail-title">Eure Frage im Kreis</h1>
      <Case t={t} preview />
      <section className="box padded">
        <h2>Freigegebene Antworten</h2>
        {answers.length ? (
          answers.map((g) => (
            <Row
              key={g.id}
              icon="message-circle"
              title={
                (g.alias ? g.alias + " · " : "") +
                short(g.card.fields[g.card.kind], 98)
              }
              sub={status(g, true)}
              click={() => go("kontakt", g.id)}
            />
          ))
        ) : (
          <p>
            Bisher hat niemand eine Antwort freigegeben. Du siehst weder, wer
            die Frage gelesen hat, noch private Entwürfe.
          </p>
        )}
      </section>
      <div>
        <B
          variant="line"
          disabled={busy}
          onClick={() =>
            confirm(
              "Frage zurückziehen?",
              "Die Frage und alle Antworten und Gespräche dazu werden für alle Beteiligten gelöscht. Persönlich gemerkte Rückmeldungen bleiben privat.",
              "Frage endgültig entfernen",
              () =>
                run(
                  "teamWithdraw",
                  { id, confirmed: true },
                  () => {
                    close();
                    go("teams");
                  },
                  "Frage entfernt.",
                ),
            )
          }
        >
          Frage zurückziehen
        </B>
      </div>
    </div>
  );
}

export function TeamApp({ request, Sheet }) {
  const [s, set] = useState(null),
    [error, fail] = useState(""),
    [busy, work] = useState(false),
    [toast, tell] = useState(""),
    [offline, down] = useState(false);
  const [[page, id], nav] = useState(readRoute),
    [sheet, show] = useState(null);
  const last = useRef(null),
    lock = useRef(false),
    drafts = useRef({}),
    sequence = useRef(0),
    timeout = useRef();
  function say(text) {
    clearTimeout(timeout.current);
    tell(text);
    timeout.current = setTimeout(() => tell(""), 3600);
  }
  function close() {
    show(null);
    fail("");
  }
  function confirm(title, children, yes, perform) {
    show({
      kind: "confirm",
      key: Date.now(),
      meta: { title, children, yes, perform },
    });
  }
  function go(path, sub = 0) {
    const next = path + (sub ? "/" + sub : "");
    if (location.hash !== "#" + next) history.pushState(null, "", "#" + next);
    close();
    nav(readRoute());
    window.scrollTo(0, 0);
  }
  function apply(data) {
    if (data.team !== last.current) {
      drafts.current = {};
      close();
      last.current = data.team;
    }
    if (data.team) entry = "";
    set({
      ...data,
      work: { tasks: data.tasks || [], grants: data.grants || [] },
    });
    down(false);
  }
  async function refresh(fromButton = false) {
    if (lock.current) return;
    const n = ++sequence.current;
    try {
      const next = await request("teamView");
      if (n === sequence.current) {
        apply(next);
        if (fromButton) {
          fail("");
          say("Ansicht aktualisiert.");
        }
      }
    } catch (e) {
      if (n === sequence.current) down(true);
    }
  }
  async function run(action, fields = {}, done, message) {
    if (lock.current) return false;
    sequence.current++;
    lock.current = true;
    work(true);
    fail("");
    try {
      const res = await request(action, {
        ...fields,
        ...(s?.team ? { actor: s.team } : {}),
      });
      if (action === "teamLeave") {
        entry = "";
        apply({ team: null, left: true });
        history.replaceState(null, "", "/team");
        nav(["teams", 0]);
        return true;
      }
      if (action === "teamJoin") {
        entry = "";
        history.replaceState(null, "", "/team");
        nav(["teams", 0]);
      }
      try {
        apply(await request("teamView"));
      } catch {
        down(true);
      }
      done?.(res);
      if (message) say(message);
      return true;
    } catch (e) {
      if (e.code === 401) apply({ team: null });
      fail(e.message);
      return false;
    } finally {
      lock.current = false;
      work(false);
    }
  }
  useEffect(() => {
    document.title = "Mesh · Für Unternehmen";
    refresh();
    const route = () => {
      if (location.hash.startsWith("#zugang/")) {
        const value = keyFrom(location.hash);
        history.replaceState(null, "", "/team");
        if (value && !last.current) entry = value;
        else if (last.current)
          say(
            "Du bist bereits als Team angemeldet. Der Link wurde nicht eingelöst.",
          );
      }
      close();
      nav(readRoute());
      window.scrollTo(0, 0);
    };
    const check = () => {
      if (!document.hidden && last.current) refresh();
    };
    const every = setInterval(check, 6000);
    window.addEventListener("popstate", route);
    window.addEventListener("hashchange", route);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timeout.current);
      clearInterval(every);
      window.removeEventListener("popstate", route);
      window.removeEventListener("hashchange", route);
      window.removeEventListener("focus", check);
      window.removeEventListener("online", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return (
    <Context.Provider
      value={{
        s,
        busy,
        go,
        confirm,
        sheet,
        close,
        back: close,
        run,
        error,
        say,
        drafts,
      }}
    >
      <div className="team-app">
        <header className="team-top">
          <Brand go={() => go("teams")} />
          <span>Für Unternehmen</span>
          {s?.team && (
            <IB
              n="rotate-ccw"
              label="Aktualisieren"
              onClick={() => refresh(true)}
            />
          )}
          <a href="/" target="_blank" rel="noopener noreferrer">
            Zum Kreis <I n="arrow-up-right" size={16} />
          </a>
        </header>
        <main id="main">
          {offline && (
            <div className="interruption" role="status">
              Die Ansicht ist nicht aktuell.{" "}
              <button onClick={() => refresh(true)}>Erneut versuchen</button>
            </div>
          )}
          {error && !sheet && (
            <p role="alert" className="warn">
              {error}
            </p>
          )}
          {!s ? (
            !offline && <p role="status">Einen Moment …</p>
          ) : !s.team ? (
            <Join key={entry || "guest"} />
          ) : (
            <div key={s.team + "-" + page + id}>
              {page === "neu" ? (
                <NewTask />
              ) : page === "aufgabe" ? (
                <Detail id={id} />
              ) : page === "kontakt" ? (
                <div className="team-editor">
                  <h1 className="team-detail-title">Im Austausch</h1>
                  <WorkRoom id={id} team />
                </div>
              ) : (
                <Dashboard />
              )}
            </div>
          )}
        </main>
        <Legal full />
      </div>
      {sheet && <Sheet />}
      <div role="status" aria-live="polite" className={toast ? "toast" : ""}>
        {toast}
      </div>
    </Context.Provider>
  );
}
