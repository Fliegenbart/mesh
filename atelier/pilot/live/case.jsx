import React, { useState } from "react";
import { useMesh, B, I, Hint, short, topics } from "./base";

export const lenses = {
  missing: "Wen die Zahlen übersehen",
  quality: "Woran wir gute Arbeit erkennen",
  choice: "Was ich der KI überlasse",
  people: "Wenn Menschen Verschiedenes brauchen",
  first: "Wie ein erster Versuch aussehen könnte",
};
export const labels = {
  experience: "Das habe ich selbst erlebt",
  choice: "Meine Entscheidung",
  ai: "Welche Rolle KI dabei gespielt hat",
  idea: "Mein Gedanke zu eurer Frage",
  question: "Das möchte ich von euch wissen",
};
export const fieldNames = {
  idea: ["idea", "question"],
  experience: ["experience", "choice", "ai", "question"],
};
export function date(t) {
  return (
    new Date(t * 1000).toLocaleString("de-DE", {
      timeZone: "Europe/Berlin",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }) + " Uhr"
  );
}
export function Back({ route = "teams", children = "Alle Fragen" }) {
  const { go } = useMesh();
  return (
    <div>
      <B variant="plain" icon="arrow-left" onClick={() => go(route)}>
        {children}
      </B>
    </div>
  );
}
export function Field({
  label,
  value,
  update,
  limit = 500,
  placeholder,
  optional = false,
  lines = 3,
  children,
}) {
  const { busy } = useMesh();
  const attrs = {
    "aria-label": label,
    maxLength: limit,
    placeholder,
    required: !optional,
    value: value || "",
    onChange: (e) => update(e.target.value),
    disabled: busy,
    autoComplete: "off",
  };
  return (
    <label className="work-field">
      {label}
      {optional && <small> · freiwillig</small>}
      {children && <span>{children}</span>}
      {lines === 1 ? (
        <input type="text" {...attrs} />
      ) : (
        <textarea rows={lines} {...attrs} />
      )}
      {value?.length > limit - 50 && (
        <small>
          {value.length} / {limit}
        </small>
      )}
    </label>
  );
}
export function useDraft(k, defaultValue) {
  const { drafts } = useMesh();
  const [values, set] = useState(() => drafts.current[k] || defaultValue);
  return [
    values,
    (change) => {
      const next = { ...values, ...change };
      drafts.current[k] = next;
      set(next);
    },
    () => {
      delete drafts.current[k];
      set(defaultValue);
    },
  ];
}
export function status(g, team = false) {
  if (g.round?.feedback) return "Rückmeldung liegt vor";
  if (g.round?.answer) return "Zwei Entscheidungen";
  if (g.round) return "Eine neue Information";
  if (g.alias) return "Im Gespräch";
  if (g.reply) return team ? "Anfrage gesendet" : "Einladung zum Gespräch";
  return team ? "Antwort ansehen" : "Freigegeben";
}
export function TaskBy({ t }) {
  return (
    <div className="work-by">
      <span className="tile">
        <I n="briefcase-business" />
      </span>
      <span>
        <b>
          {t.person} · {t.org}
        </b>
        <small>
          {t.scope === "job"
            ? "Offene Stelle"
            : "Austausch ohne Stellenangebot"}{" "}
          · {topics[t.topic]}
        </small>
      </span>
    </div>
  );
}
export function Teaser({ t, side, children }) {
  const { go } = useMesh();
  return (
    <article className="box padded case-teaser">
      <TaskBy t={t} />
      <h2>{t.title}</h2>
      <p className="written">{short(t.scene, 230)}</p>
      <div className="work-theme">
        <I n="compass" size={17} />
        {lenses[t.lens]}
      </div>
      {t.scope === "job" && (
        <p className="work-spec">{[t.role, t.place, t.salary].join(" · ")}</p>
      )}
      <div className="actions">
        {children || (
          <B
            variant="line"
            end="arrow-right"
            onClick={() => go("aufgabe", t.id)}
          >
            Erst mal mitdenken
          </B>
        )}
        {side}
      </div>
    </article>
  );
}
export function Case({ t, preview = false, children }) {
  return (
    <article className="box work-case">
      <div className="padded">
        <TaskBy t={t} />
        <h2>{t.title}</h2>
        <p className="written">{t.scene}</p>
        {children}
        <details className="team-answer" open={preview || undefined}>
          <summary>Wie hat sich {t.org} entschieden?</summary>
          <p className="written">{t.decision}</p>
          <h3>Das ist dabei offen geblieben</h3>
          <p className="written">{t.follow}</p>
        </details>
      </div>
      <div className="padded case-details">
        <div className="work-theme">
          <I n="compass" size={17} />
          {lenses[t.lens]}
        </div>
        <h3>{t.scope === "job" ? t.role : "Wir suchen einen anderen Blick"}</h3>
        {t.scope === "job" ? (
          <p className="work-spec">
            {t.place} · {t.salary}
          </p>
        ) : (
          <p>Für diesen Austausch gibt es keine offene Stelle.</p>
        )}
        <b>
          {t.scope === "job"
            ? "Deine Entscheidung in den ersten 90 Tagen"
            : "Wofür wir deinen Blick brauchen"}
        </b>
        <p className="written">{t.goal}</p>
        <b>
          {t.scope === "job"
            ? "Worauf wir im Gespräch achten"
            : "Darüber möchten wir mit dir sprechen"}
        </b>
        <ol>
          {t.criteria.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ol>
        <small>
          Angaben von {t.org}. Die drei Punkte stehen vor der ersten Antwort
          fest.
        </small>
      </div>
    </article>
  );
}
export function Card({ card, select, basis }) {
  return (
    <div className="work-card">
      <div className="meshlabel">
        <I n={card.kind === "idea" ? "lightbulb" : "book-open"} />
        {card.kind === "idea" ? "Ein Gedanke" : "Eigene Erfahrung"}
      </div>
      {fieldNames[card.kind].map((k) => {
        const v = card.fields[k];
        if (!v) return null;
        const content = (
          <>
            <b>{labels[k]}</b>
            <span className="written">{v}</span>
          </>
        );
        return select && k !== "question" ? (
          <button
            type="button"
            className="card-passage"
            aria-pressed={basis === k}
            key={k}
            onClick={() => select(k)}
          >
            {content}
            <I n={basis === k ? "circle-check" : "circle-dashed"} size={20} />
          </button>
        ) : (
          <div
            key={k}
            className={"card-passage" + (basis === k ? " chosen" : "")}
          >
            {content}
          </div>
        );
      })}
    </div>
  );
}
export function End({ g, team = false, decline = false }) {
  const { go, run, confirm, close, busy } = useMesh();
  const title = team
    ? "Austausch beenden"
    : decline
      ? "Nein, danke"
      : "Freigabe zurückziehen";
  return (
    <section className="box padded end-grant">
      <Hint>
        Freigabe bis {date(g.until)} (Berlin). Die Antwort und der gesamte
        Austausch werden danach für beide gelöscht. Separat gemerkte
        Rückmeldungen bleiben privat.
      </Hint>
      <B
        variant="plain"
        disabled={busy}
        onClick={() =>
          confirm(
            title + "?",
            "Antwort, Einladung und Nachrichten verschwinden für beide. Der andere Zugang erhält keine Begründung. Gelesenes und separat gemerkte Rückmeldungen können erhalten bleiben.",
            "Für beide löschen",
            () =>
              run(
                team ? "teamClose" : "workWithdraw",
                { id: g.id, confirmed: true },
                () => {
                  close();
                  go("teams");
                },
                "Der Austausch ist beendet.",
              ),
          )
        }
      >
        {title}
      </B>
    </section>
  );
}
