import React, { useEffect, useRef, useState } from "react";
import { B, I, Mark, Sun, cx } from "../atelier/pilot/live/base.jsx";
import {
  teamLabels,
  isExample,
  isStage,
  fieldsFor,
  publicTip,
  topics,
} from "./exchange.mjs";
export { B, I, Mark, Sun, cx };
export const P = (props) => (
  <p {...props} className={cx("muted", props.className)} />
);
export const Lock = ({ children = "Nur für dich" }) => (
  <span className="lock">
    <I n="lock" size={15} />
    {children}
  </span>
);
export const Art = ({ className = "" }) => (
  <div
    role="img"
    aria-label="In der Abenddämmerung führt ein roter Faden von einer Backstube bis zum wartenden Bus."
    className={cx("art", className)}
  />
);
export const Head = ({ children, info, icon, back, action }) => (
  <div className="heading">
    {back && (
      <B variant="plain" icon="arrow-left" onClick={back[1]}>
        {back[0]}
      </B>
    )}
    <div className="headrow">
      <h1>
        {children}
        {icon && <Sun />}
      </h1>
      {action}
    </div>
    {info && <P>{info}</P>}
  </div>
);
export function Columns({ children, aside, cls = "" }) {
  return (
    <div className={cx("columns", cls)}>
      <div className="maincol">{children}</div>
      <aside>{aside}</aside>
    </div>
  );
}
export const Person = ({ m, friend = false }) => (
  <div className="flex person">
    <span
      aria-hidden="true"
      className={cx(
        "face",
        friend && "friend",
        m && isStage(m) && "stageface",
        m && !isExample(m) && !isStage(m) && "initial",
      )}
    >
      {m && !isExample(m) && !isStage(m) ? m.person.charAt(0) : ""}
    </span>
    <div>
      {friend ? (
        <>
          <strong>Lea</strong>
          <small>Aus deinem Kreis · Beispiel</small>
        </>
      ) : (
        <>
          <strong>{m.person}</strong>
          <small>{m.org} · Beispielteam</small>
        </>
      )}
    </div>
  </div>
);
export const SmallHelp = ({ children, title }) => (
  <details>
    <summary>{title}</summary>
    <div>{children}</div>
  </details>
);
export function Field({
  label,
  value = "",
  set,
  limit = 500,
  placeholder,
  rows = 3,
  single = false,
  autoFocus = false,
  help,
  disabled = false,
  required = false,
}) {
  const params = {
    value,
    onChange: (e) => set(e.target.value),
    maxLength: limit,
    placeholder,
    autoFocus,
    disabled,
    required,
    spellCheck: true,
  };
  return (
    <label className="field">
      <span>{label}</span>
      {help && <small>{help}</small>}
      {single ? <input {...params} /> : <textarea rows={rows} {...params} />}
      {value.length >= limit - 40 && (
        <small aria-live="polite">{limit - value.length} Zeichen übrig</small>
      )}
    </label>
  );
}
export function FocusPanel({ title, children, close }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-labelledby="modalHeading"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="modalHead">
        <h2 id="modalHeading">{title}</h2>
        <button
          className="square"
          onClick={close}
          aria-label="Fenster schließen"
        >
          <I n="x" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Permission({ mission, share, open, stop }) {
  if (!share)
    return (
      <div className="paper asidecard">
        <I n="eye-off" size={25} />
        <h3>Das Team sieht noch nichts.</h3>
        <P>
          Es erfährt erst von dir, wenn du ihm einen Text für diese Stelle
          freigibst.
        </P>
        <B variant="link" end="arrow-up-right" onClick={open}>
          Zum Unternehmen wechseln
        </B>
      </div>
    );
  return (
    <div className="paper asidecard sage">
      <I n={share.contact ? "handshake" : "eye"} size={25} />
      <h3>
        {share.contact
          ? "Ihr seid im Gespräch."
          : share.reply
            ? "Eine Einladung wartet."
            : "Eine Freigabe läuft."}
      </h3>
      <P>
        {mission.org} · {mission.role}
        <br />
        Bis {expiry(share.until)}
      </P>
      <B variant="link" end="arrow-right" onClick={open}>
        Ansehen
      </B>
      {stop && (
        <B variant="link" className="danger" onClick={stop}>
          Freigabe zurückziehen
        </B>
      )}
    </div>
  );
}
export const expiry = (t) =>
  new Date(t).toLocaleString("de-DE", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
export function Evidence({ card, contact, basis, pick }) {
  return (
    <div className="viewcard">
      <div className="flex">
        <span className="initialdot">
          <I n="user-round" size={21} />
        </span>
        <strong>{contact || "Ohne Namen"}</strong>
        <span className="subtle">
          {card.kind === "experience"
            ? "Eigene Erfahrung"
            : "Gedankenexperiment"}
        </span>
      </div>
      {pick && (
        <p className="pickhint">
          Wähle die Stelle, über die du sprechen möchtest.
        </p>
      )}
      {fieldsFor(card.kind)
        .filter((k) => card.fields[k])
        .map((k) =>
          pick && k !== "question" ? (
            <button
              type="button"
              className="pickline"
              key={k}
              aria-pressed={basis === k}
              onClick={() => pick(k)}
            >
              <span>
                <small>{teamLabels[k]}</small>
                <span className="writing">{card.fields[k]}</span>
              </span>
              <I n={basis === k ? "circle-check" : "circle-dashed"} size={20} />
            </button>
          ) : (
            <div className={cx("excerpt", basis === k && "selected")} key={k}>
              <small>{teamLabels[k]}</small>
              <p className="writing">{card.fields[k]}</p>
            </div>
          ),
        )}
    </div>
  );
}
export function Purpose({ m, full = true }) {
  return (
    <div className="job">
      <div className="flex">
        <I n="briefcase-business" size={22} />
        <strong>{m.org}</strong>
      </div>
      <h3>{m.role}</h3>
      <p>{m.place}</p>
      <p>{m.salary}</p>
      {full && (
        <>
          <h4>Deine ersten 90 Tage</h4>
          <p>{m.goal}</p>
        </>
      )}
    </div>
  );
}
export function Tip({ m, close }) {
  const [state, set] = useState(false);
  const ref = useRef();
  async function copy() {
    try {
      await navigator.clipboard.writeText(publicTip(m));
      set("Kopiert. Es wurde nichts versendet.");
    } catch {
      ref.current.select();
      set("Der Text ist ausgewählt. Du kannst ihn jetzt selbst kopieren.");
    }
  }
  return (
    <FocusPanel close={close} title="An wen musst du denken?">
      <p>
        Schick erst einmal nur die Frage. Dein Name, deine Notiz und die
        Antworten aus dem Kreis bleiben hier.
      </p>
      <label className="field">
        <span>Vorschau des Tipps</span>
        <textarea rows={8} readOnly ref={ref} value={publicTip(m)} />
      </label>
      <div className="actions">
        <B icon="copy" onClick={copy}>
          Text kopieren
        </B>
        <B variant="plain" onClick={close}>
          Fertig
        </B>
      </div>
      <small role="status">
        {state || "Fiktives Beispiel · Es geht keine Nachricht raus."}
      </small>
    </FocusPanel>
  );
}
export const privacyLine =
  "Beide Seiten sind hier im selben Fenster spielbar. Alles bleibt eine Probe. Beim Neuladen verschwindet dein Stand.";
export const MissionArt = ({ m }) =>
  isExample(m) ? (
    <Art />
  ) : isStage(m) ? (
    <div
      role="img"
      aria-label="Menschen bereiten die Bühne im Theater vor."
      className="art scene"
    />
  ) : null;
export function Topics({
  active,
  pick,
  m,
  own,
  limit = false,
  title = "Was möchtest du heute sehen?",
}) {
  const choices = topics.filter(([v]) => !limit || v === "kreis" || v === m.id);
  if (own && (!limit || own.id === m.id))
    choices.push([own.id, "Die Frage von " + own.org]);
  return (
    <fieldset className="topicprefs">
      <legend>{title}</legend>
      <div className="options">
        {choices.map(([v, title]) => (
          <button key={v} onClick={() => pick(v)} aria-pressed={v === active}>
            <I n={active === v ? "circle-check" : "circle-dashed"} size={18} />
            {title}
          </button>
        ))}
      </div>
      <small>
        Deine Auswahl gilt nur hier. Kein Team sieht sie.
        {limit
          ? " Für einen anderen Fall schließe bitte zuerst die aktuelle Freigabe."
          : ""}
      </small>
    </fieldset>
  );
}
