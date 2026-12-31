import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
} from "react";
import icons from "../../../erlebnis/icons.js";
export const Context = createContext(null);
export const useMesh = () => useContext(Context);
export const cx = (...args) => args.filter(Boolean).join(" ");
export const topics = {
  offen: "Offene Frage",
  bauen: "Dinge bauen",
  daten: "Daten & Forschung",
  menschen: "Menschen verbinden",
  wege: "Neue Arbeit",
  handwerk: "Handwerk",
  kultur: "Musik & Kultur",
  sprache: "Sprache & Lernen",
  alltag: "Alltag & Teilhabe",
};
export const modes = {
  open: "Auf Anfrage",
  think: "Einfach mitdenken",
  together: "Gemeinsam etwas anfangen",
  paid: "Bezahlte Projekte",
  role: "Eine feste Rolle",
  quiet: "Gerade keine Anfragen",
};
export const types = {
  question: "Offene Frage",
  opportunity: "Etwas gemeinsam anfangen",
  project: "Bezahltes Projekt",
  table: "Am langen Tisch",
};
export const prompts = [
  "Wann habe ich dir geholfen, ohne es selbst zu merken?",
  "Wofür würdest du mich jemandem empfehlen?",
  "Was würdest du mir zutrauen, das ich selbst noch nicht sehe?",
];
export const short = (str, n = 65) =>
  str?.length > n ? str.slice(0, n - 1).trimEnd() + "…" : str;
export const who = (s, id) => s.members.find((m) => m.id === id);
export const name = (s, id) => who(s, id)?.alias || "Mitglied";
export const first = (s, id) => name(s, id).split(/\s/)[0];
export const can = (s, id) => who(s, id)?.ready && !s.muted.includes(id);
export function when(s, t) {
  if (!t) return "";
  const elapsed = Math.max(0, s.server - t);
  if (elapsed < 60) return "gerade eben";
  if (elapsed < 3600) return "vor " + Math.floor(elapsed / 60) + " Min.";
  if (elapsed < 86400) return "vor " + Math.floor(elapsed / 3600) + " Std.";
  return new Date(t * 1000).toLocaleDateString("de-DE", {
    timeZone: "Europe/Berlin",
    day: "numeric",
    month: "short",
  });
}
export function local(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function setLocal(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function Legal({ full = false }) {
  return (
    <footer className={cx("legalbar", full && "full")}>
      <a href="/datenschutz" target="_blank" rel="noopener noreferrer">
        Datenschutz
      </a>
      <a href="/impressum" target="_blank" rel="noopener noreferrer">
        Impressum
      </a>
      <a href="mailto:mail@davidwegener.de">Kontakt</a>
    </footer>
  );
}
export function Brand({ go }) {
  return (
    <button
      className="brand"
      type="button"
      aria-label="Mesh · Start"
      onClick={() => (go ? go("heute") : window.scrollTo(0, 0))}
    >
      <Mark />
      Mesh
    </button>
  );
}

const other = {
  rise: '<path d="M2 19h20M6 16a6.1 6 0 0 1 12 0M12 3v3m-6.4-1.5L7 7M1.8 9.6l2.4 1.1M18.5 4.5 17 7m5.2 2.6-2.4 1.1M3 16h18"/>',
  nodes:
    '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="M12 8v3l-5 4.5M12 11l5 4.5"/>',
  star: '<path d="M12 1C13.3 9.3 14.7 10.7 23 12 14.7 13.3 13.3 14.7 12 23 10.7 14.7 9.3 13.3 1 12 9.3 10.7 10.7 9.3 12 1Z"/>',
  play: '<path d="M6 4 Q6 2 8 3 L21 11 Q22 12 21 13 L8 21 Q6 22 6 20 Z"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4"/>',
  copy: '<rect x="8" y="8" height="13" width="13" rx="3"/><path d="M15 5V3H4Q3 3 3 4v11h2"/>',
  wave: '<path d="M1 15q5-6 10 0t12 0M1 20q5-6 10 0t12 0M6 11l1-6h10l1 7M11 5V1h3v4"/>',
};
export function I({ n, size = 21, fill = false }) {
  let item = other[n] || icons[n];
  if (!item) throw new Error("Unbekanntes Symbol " + n);
  return (
    <svg
      aria-hidden="true"
      className={"i i-" + n}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: item }}
    />
  );
}
export function Mark() {
  return (
    <svg
      aria-hidden="true"
      width="41"
      height="41"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.9"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M24 24C9 9 23-3 31 7C39 17 12 28 17 38C23 51 39 39 27 27M24 24C10 38-3 25 8 17C17 10 29 38 39 30C50 21 36 11 27 21" />
    </svg>
  );
}
export function Sun() {
  return (
    <svg
      aria-hidden="true"
      className="sun"
      viewBox="0 0 99 53"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
    >
      <path d="M3 49q58-13 93-9M28 42C31 24 57 22 65 40M9 29l11 4M23 13l7 11M44 5l1 13M65 11l-6 11M80 21l-10 7" />
    </svg>
  );
}
export function B({
  children,
  onClick,
  icon,
  end,
  className = "",
  variant = "solid",
  ...props
}) {
  return (
    <button
      type="button"
      className={cx("btn", variant, className)}
      onClick={onClick}
      {...props}
    >
      {icon && <I n={icon} size={19} />}
      {children}
      {end && <I n={end} size={18} />}
    </button>
  );
}
export function IB({
  n,
  label,
  onClick,
  className = "",
  size = 21,
  fill,
  ...rest
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cx("ib", className)}
      {...rest}
    >
      <I n={n} size={size} fill={fill} />
    </button>
  );
}
export function Hint({ ico = "lock", children }) {
  return (
    <p className="hint">
      <I n={ico} size={16} />
      <span>{children}</span>
    </p>
  );
}

export function Avatar({ id, size = 46 }) {
  const { s } = useMesh();
  const person = who(s, id);
  const letter = (person?.alias || "·")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => Array.from(p)[0])
    .join("")
    .toLocaleUpperCase("de-DE");
  const [missing, set] = useState(null);
  return (
    <span
      aria-hidden="true"
      className={cx("avatar", "tint" + (id % 8))}
      style={{ "--size": typeof size === "number" ? size + "px" : size }}
    >
      {person?.image && person.image !== missing ? (
        <img
          alt=""
          src={"/bild/" + id + "/" + person.image}
          onError={() => set(person.image)}
        />
      ) : (
        <span>{letter}</span>
      )}
    </span>
  );
}
export function By({ id, detail, size, plain = false }) {
  const { s, open, go } = useMesh();
  const Tag = plain ? "div" : "button";
  return (
    <Tag
      className="by"
      onClick={
        plain
          ? undefined
          : () => (id === s.uid ? go("profil") : open("person", id))
      }
    >
      <Avatar id={id} size={size} />
      <span>
        <b>{name(s, id)}</b>
        {detail && <small>{detail}</small>}
      </span>
    </Tag>
  );
}
export function Row({
  title,
  sub,
  id,
  icon,
  click,
  unread = false,
  side,
  className = "",
}) {
  return (
    <button type="button" className={cx("row", className)} onClick={click}>
      {id ? (
        <Avatar id={id} size={46} />
      ) : icon ? (
        <span className="tile">
          <I n={icon} />
        </span>
      ) : null}
      <span className="grow">
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </span>
      {unread && <span className="dot" aria-label="Ungelesen" />}
      {side || <I n="arrow-right" size={18} />}
    </button>
  );
}
export function Section({ children }) {
  return <h3 className="section">{children}</h3>;
}
export function Blank({ icon = "leaf", title, children, button }) {
  return (
    <section className="box padded blank">
      <span className="tile">
        <I n={icon} size={24} />
      </span>
      <h2>{title}</h2>
      <p>{children}</p>
      {button}
    </section>
  );
}
export function Head({
  title,
  button,
  action,
  label = "Nur für dich",
  moment = 0,
  privateMark = true,
}) {
  return (
    <section
      className={cx(
        "hero",
        moment === 1 && "journey1",
        moment === 2 && "journey2",
      )}
    >
      <div className="heroMeta">
        <b>
          <I n="star" /> Mesh
        </b>
        <span>
          <I n={privateMark ? "lock" : "users"} size={14} />
          {label}
        </span>
      </div>
      <h2>
        {title || (
          <>
            Was beschäftigt dich
            <br />
            gerade wirklich?
          </>
        )}
      </h2>
      {button && (
        <B end="arrow-up-right" onClick={action}>
          {button}
        </B>
      )}
    </section>
  );
}
export function Choose({ label, options, value, change }) {
  return (
    <label className="select">
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Write({
  label,
  placeholder,
  initial = "",
  limit = 700,
  submit,
  button = "Senden",
  mini = false,
  shortcut = true,
  disabled = false,
  cache,
  children,
  after,
  auto = false,
}) {
  const { busy, drafts } = useMesh();
  const [txt, setTxt] = useState(() =>
    cache ? (drafts.current[cache] ?? initial) : initial,
  );
  const working = useRef(false);
  const blocked = busy || !txt.trim() || disabled || txt.length > limit;
  async function send(ev) {
    ev?.preventDefault();
    if (working.current || blocked) return;
    working.current = true;
    try {
      const ok = await submit(txt.trim());
      if (ok !== false) {
        setTxt("");
        if (cache) delete drafts.current[cache];
      }
    } finally {
      working.current = false;
    }
  }
  return (
    <form className={cx("write", mini && "mini")} onSubmit={send}>
      {label && <label>{label}</label>}
      <div>
        <textarea
          autoFocus={auto}
          rows={mini ? 2 : 5}
          maxLength={limit}
          value={txt}
          aria-label={label || placeholder}
          placeholder={placeholder}
          readOnly={busy || disabled}
          onChange={(e) => {
            setTxt(e.target.value);
            if (cache) drafts.current[cache] = e.target.value;
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              shortcut &&
              (mini || e.metaKey || e.ctrlKey) &&
              !e.nativeEvent.isComposing
            )
              send(e);
          }}
        />
        {mini && (
          <IB n="arrow-right" type="submit" label={button} disabled={blocked} />
        )}
      </div>
      {txt.length > limit - 80 && (
        <small>
          {txt.length} / {limit}
        </small>
      )}
      {children}
      {!mini && (
        <div className="actions">
          <B type="submit" end="arrow-right" disabled={blocked}>
            {button}
          </B>
          {after}
        </div>
      )}
    </form>
  );
}
export function ConsentText({ upgrade = false }) {
  return (
    <div className="consenttext">
      <p>
        Dein Name, freigegebene Profilangaben, Beiträge und Rückblicke sind im
        geschlossenen Kreis sichtbar, auch für spätere Mitglieder. Ein Kürzel
        genügt.
      </p>
      <p>
        Antworten, Gespräche und Rückmeldungen sehen nur die Beteiligten. Der
        Betreiber hat technisch Zugriff. Du kannst im Browser für dich
        nachdenken oder auf Wunsch Qwen auf unserem Hetzner-Server fragen. Teams
        sehen nur, was du für eine einzelne Aufgabe ausdrücklich mit ihnen
        teilst.
      </p>
      <details>
        <summary>Teilnahme, Auswertung und Löschen</summary>
        <p>
          Wir werten aus, ob Menschen Hilfe bekommen und wann sie wiederkommen.
          Der Pilot speichert unter anderem Besuchstage, Aktionen und Inhalte
          auf dem Server. Bitte teile keine vertraulichen Angaben über Dritte.
        </p>
        <p>
          Du kannst im Profil jederzeit den Kreis verlassen und deine Daten
          löschen. Wir löschen die aktiven Pilotdaten 30 Tage nach Abschluss.
          Bereits gelesene oder kopierte Angaben können bei anderen bleiben.
        </p>
        <p>
          David Wegener Marketing Consulting GmbH ·{" "}
          <a href="mailto:mail@davidwegener.de">mail@davidwegener.de</a>
        </p>
      </details>
      <p>
        <a href="/datenschutz" target="_blank" rel="noopener noreferrer">
          Datenschutzhinweise und Widerruf
        </a>
      </p>
    </div>
  );
}
export function Upgrade() {
  const { run, close, busy } = useMesh();
  return (
    <>
      <h2>Neu in deinem Kreis</h2>
      <p>
        Du kannst jetzt Menschen um einen persönlichen Blick bitten, unter vier
        Augen oder zu dritt schreiben und selbst entscheiden, was in deinem
        Profil steht.
      </p>
      <ConsentText upgrade />
      <div className="actions">
        <B
          disabled={busy}
          onClick={() => run("enable", { accepted: true }, () => close())}
        >
          Einwilligen und aktivieren
        </B>
        <B variant="plain" onClick={close}>
          Später
        </B>
      </div>
    </>
  );
}
export function Confirm({ title, children, yes, perform }) {
  const { busy, back } = useMesh();
  return (
    <>
      <h2>{title}</h2>
      <p>{children}</p>
      <div className="actions">
        <B disabled={busy} onClick={perform}>
          {yes}
        </B>
        <B variant="line" onClick={back}>
          Abbrechen
        </B>
      </div>
    </>
  );
}
