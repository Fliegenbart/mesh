import React, { createContext, useContext, useState, useRef } from "react";
import { people, first } from "./data";
import icons from "./icons";
import { paths, showHamburg } from "./journey";
import clip from "./assets/lea.mp3";
import transcript from "./assets/lea.txt";
export const Hub = createContext(null);
export const useHub = () => useContext(Hub);
export const tid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const cn = (...a) => a.filter(Boolean).join(" ");
export const arrow = "arrow-right";
export const fresh = () => ({
  day: 0,
  tab: "Für dich",
  filter: "Alle",
  saved: [],
  likes: [],
  posts: [],
  chats: {},
  replied: {},
  read: [],
  follows: [],
  incoming: "new",
  pairs: [],
  evidence: ["base"],
  approved: {},
  public: {},
  rejected: [],
  notes: {},
  session: null,
  history: [],
  rapport: [],
  requests: [],
  offer: null,
  updates: {},
  availability: "Auf Anfrage",
  writing: {},
  goal: null,
  thoughts: [],
  seen: {},
  hidden: [],
  topics: [],
});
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
export function Avatar({ id, size = 46 }) {
  let a = people[id][0];
  return (
    <span
      role="img"
      aria-label={people[id][1]}
      className="avatar"
      style={{
        "--size": typeof size === "number" ? size + "px" : size,
        backgroundPosition: (a % 3) * 50 + "% " + Math.floor(a / 3) * 50 + "%",
      }}
    />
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
      className={cn("btn", variant, className)}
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
      className={cn("ib", className)}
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
export function By({ id, detail, size, asButton = true }) {
  const { open } = useHub();
  const A = asButton ? "button" : "div";
  return (
    <A className="by" onClick={asButton ? () => open("person", id) : undefined}>
      <Avatar id={id} size={size} />
      <span>
        <b>{people[id][1]}</b>
        <small>{detail || people[id][2]}</small>
      </span>
    </A>
  );
}
export function Row({ id, icon, title, sub, go, unread = false, side }) {
  return (
    <button className="row" onClick={go}>
      {id ? (
        <Avatar id={id} size={48} />
      ) : icon ? (
        <span className="tile">
          <I n={icon} size={24} />
        </span>
      ) : null}
      <span className="grow">
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </span>
      {unread && <span className="dot" aria-label="Neu" />}
      {side || <I n="arrow-right" size={18} />}
    </button>
  );
}
export function Section({ children }) {
  return <h3 className="section">{children}</h3>;
}
export function Save({ id }) {
  const { s, edit, toast } = useHub();
  let yes = s.saved.includes(id);
  return (
    <IB
      label={yes ? "Aus Gespeichert entfernen" : "Speichern"}
      n="bookmark"
      fill={yes}
      aria-pressed={yes}
      onClick={() => {
        edit(
          (d) =>
            (d.saved = yes
              ? d.saved.filter((k) => k !== id)
              : [id, ...d.saved]),
        );
        toast(
          yes ? "Aus Gespeichert entfernt" : "Unter „Gespeichert“ abgelegt",
        );
      }}
    />
  );
}
export function Map({ large = false, count }) {
  const { s, open, go } = useHub();
  const routes = paths(s);
  const [picked, choose] = useState(null);
  const selected = Math.max(
    0,
    routes.findIndex((x) => x.key === picked),
  );
  const trace = routes[selected];
  const walk = (dir) =>
    choose(routes[(selected + dir + routes.length) % routes.length].key);
  const active = trace?.ids || [];
  const more = Array.from(
    new Set([
      ...(s.incoming === "met" ? ["jan"] : []),
      "katja",
      "mina",
      "hanna",
      "noah",
      "lea",
      "michael",
    ]),
  ).filter((x) => !active.includes(x));
  const ids = trace
    ? [active[0], more[0], active[1], more[1], active[2] || more[2]]
    : ["david", "katja", "noah", "mina", "hanna"];
  const target = () =>
    trace.open ? open(trace.open, trace.id) : go(trace.go, trace.id);
  return (
    <>
      {large && trace && (
        <div className="pathbar">
          <Hint>Deine Verbindungen</Hint>
          {routes.length > 1 && (
            <div>
              <IB
                label="Vorherige Verbindung"
                n="arrow-left"
                size={18}
                onClick={() => walk(-1)}
              />
              <span>
                {selected + 1} von {routes.length}
              </span>
              <IB
                label="Nächste Verbindung"
                n="arrow-right"
                size={18}
                onClick={() => walk(1)}
              />
            </div>
          )}
        </div>
      )}
      <div className={cn("map", large && "large", trace && "traced")}>
        <svg viewBox="0 0 380 265" aria-hidden="true">
          <g fill="none" stroke="#528160" strokeWidth="1.35">
            <path d="M49 85C115 12 203 73 222 33Q234 1 207 22C175 45 235 122 313 47C416 118 253 139 224 171S134 254 62 226Q0 198 49 85Z" />
            <path d="M53 88C75 166 157 137 130 116C110 102 89 188 197 132Q270 99 321 215Q324 239 274 243" />
          </g>
          <circle cx="128" cy="43" r="6" fill="#dfa21f" />
          <circle cx="324" cy="128" r="5.6" fill="#ef7b56" />
          <circle cx="161" cy="222" r="6" fill="#dfa21f" />
          <circle cx="274" cy="243" r="6" fill="#adbb98" />
          {trace && (
            <path
              key={trace.key}
              d={
                "M53 88C75 166 157 137 130 116C110 102 89 188 197 132" +
                (active.length === 3 ? "Q270 99 325 215" : "")
              }
              className="thread"
              pathLength="1"
            />
          )}
        </svg>
        {ids.map((id, i) => (
          <button
            key={i}
            className={cn("node n" + i, active.includes(id) && "inpath")}
            aria-label={people[id][1]}
            onClick={() => open("person", id)}
            title={people[id][1]}
          >
            <Avatar id={id} size="100%" />
            {large && <span>{first(id)}</span>}
          </button>
        ))}
      </div>
      {!large ? (
        <button className="subline" onClick={() => go("chancen")}>
          {trace
            ? trace.short
            : count
              ? count + " neue " + (count === 1 ? "Verbindung" : "Verbindungen")
              : "Deine Verbindungen"}{" "}
          <I n="arrow-right" size={17} />
        </button>
      ) : trace ? (
        <div className="mapstory" aria-live="polite">
          <h2>{trace.title}</h2>
          <p>{trace.body}</p>
          <B variant="line" end="arrow-up-right" onClick={target}>
            {trace.action}
          </B>
        </div>
      ) : null}
    </>
  );
}
export function Voice() {
  const { s, edit } = useHub();
  const audio = useRef(null);
  const [play, P] = useState(false),
    [t, T] = useState(0),
    [err, E] = useState(false);
  const secs = (n) => "0:" + String(Math.floor(n)).padStart(2, "0");
  return (
    <div className="voice">
      <audio
        preload="metadata"
        ref={audio}
        src={clip}
        onTimeUpdate={(e) => T(e.target.currentTime)}
        onPause={() => P(false)}
        onPlay={() => {
          P(true);
          if (!s.read.includes("lea")) edit((d) => d.read.push("lea"));
        }}
        onEnded={() => {
          P(false);
          T(0);
          audio.current.currentTime = 0;
        }}
      />
      <div className="player">
        <IB
          label={play ? "Pause" : "Sprachnachricht abspielen"}
          n={play ? "pause" : "play"}
          onClick={() => {
            if (play) audio.current.pause();
            else audio.current.play().catch(() => E(true));
          }}
        />
        <label className="wave">
          <span>
            {Array.from({ length: 66 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    3 +
                    Math.abs(
                      Math.sin(i * 1.14) * Math.cos(i * 0.29) +
                        0.26 * Math.sin(i * 0.72),
                    ) *
                      26 +
                    "px",
                  background: i / 66 < t / 24.7 ? "var(--green)" : "#86a08a",
                }}
              />
            ))}
          </span>
          <input
            aria-label="Abspielposition"
            type="range"
            min="0"
            max="24.7"
            step=".1"
            value={t}
            onChange={(e) => {
              audio.current.currentTime = +e.target.value;
              T(+e.target.value);
            }}
          />
        </label>
        <span>{secs(t || 24.7)}</span>
      </div>
      {err && <p>Audio konnte nicht starten. Hier ist Leas Text.</p>}
      <details open={err || undefined}>
        <summary>Mitlesen · synthetische Stimme</summary>
        <p>{transcript}</p>
      </details>
    </div>
  );
}
export function TextForm({
  label,
  placeholder,
  initial = "",
  onSubmit,
  button = "Weiter",
  children,
  mini = false,
  disabled = false,
  limit = 900,
  cache,
  icon = "arrow-right",
  auto = false,
  after,
}) {
  const { s, edit } = useHub();
  const [val, set] = useState(cache ? (s.writing[cache] ?? initial) : initial);
  const commit = () => {
    if (!val.trim() || disabled) return;
    if (cache) edit((d) => delete d.writing[cache]);
    onSubmit(val.trim());
    set("");
  };
  return (
    <form
      className={"write " + (mini ? "mini" : "")}
      onSubmit={(e) => {
        e.preventDefault();
        commit();
      }}
    >
      {label && <label>{label}</label>}
      <div>
        <textarea
          aria-label={label || placeholder}
          autoFocus={auto}
          placeholder={placeholder}
          rows={mini ? 2 : 5}
          maxLength={limit}
          value={val}
          onChange={(e) => {
            let v = e.target.value;
            set(v);
            if (cache) edit((d) => (d.writing[cache] = v));
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              (mini || e.metaKey || e.ctrlKey) &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              commit();
            }
          }}
        />
        {mini && (
          <IB
            n={icon}
            label={button}
            disabled={disabled || !val.trim()}
            onClick={commit}
          />
        )}
      </div>
      {children}
      {!mini && (
        <div className="actions">
          <B end={icon} type="submit" disabled={disabled || !val.trim()}>
            {button}
          </B>
          {after}
        </div>
      )}
    </form>
  );
}
export function notePreview(body, max = 90) {
  return body.length > max ? body.slice(0, max - 1).trimEnd() + "…" : body;
}
export function baseEvents(s) {
  const l = [];
  for (const p of s.pairs.filter((p) => p.performed))
    l.push([
      "stage" + p.id,
      "michael",
      "Michael hat nach der Probe geschrieben.",
      "Wien · Dein Beitrag",
      "together",
      p.id,
    ]);
  if (s.incoming === "met")
    l.push([
      "met",
      "jan",
      "Jan hat auch zugesagt.",
      "Ihr könnt euch schreiben.",
      "chat",
      "jan",
    ]);
  for (let r of s.requests.filter((r) => r.answered))
    l.push([
      "note" + r.id,
      r.who,
      first(r.who) + " hat dein Fremdbild ergänzt.",
      "Deine persönliche Rückmeldung",
      "feedback",
      r.id,
    ]);
  if (s.offer?.answer)
    l.push([
      "juri",
      "juri",
      "Juri hat einen Terminvorschlag.",
      "Hamburg · Gespräch",
      "chat",
      "juri",
    ]);
  for (let [id, list] of Object.entries(s.chats)) {
    const last = list.at(-1);
    if (last?.by !== "me" && last?.by && id !== "juri")
      l.push([
        "msg" + id + last.day,
        id,
        first(id) + " hat geantwortet.",
        notePreview(last.body, 52),
        "chat",
        id,
      ]);
  }
  for (let p of s.posts)
    if (p.feedback)
      l.push([
        "post" + p.id,
        p.feedback.by,
        first(p.feedback.by) + " hat mitgedacht.",
        notePreview(p.body, 60),
        "post",
        p.id,
      ]);
  for (let m of s.pairs)
    if (m.news && !m.performed)
      l.push([
        "pair" + m.id,
        m.a,
        "Dank dir haben sich zwei getroffen.",
        first(m.a) + " und " + first(m.b),
        "pair",
        m.id,
      ]);
  if (s.incoming === "new" || s.incoming === "pending")
    l.push([
      "katja",
      "katja",
      s.incoming === "new"
        ? "Katja hat an dich gedacht."
        : "Du hast Katja zugesagt.",
      s.incoming === "new"
        ? ["Vor 12 Min.", "Gestern", "Vor einer Woche"][s.day]
        : "Eine Antwort steht noch aus.",
      "intro",
    ]);
  if (s.day > 0 && !s.hidden.includes("hanna"))
    l.push([
      "wien",
      "hanna",
      "Eine Idee aus Wien.",
      "Eine unerwartete Verbindung",
      "vienna",
    ]);
  l.push([
    "lea",
    "lea",
    "Lea hat dir eine Nachricht geschickt.",
    ["Vor 37 Min.", "Gestern", "Vor einer Woche"][s.day],
    "chat",
    "lea",
  ]);
  if (!s.offer && showHamburg(s))
    l.push([
      "hamburg",
      "juri",
      "Eine Anfrage aus Hamburg.",
      ["Vor 1 Std.", "Gestern", "Vor einer Woche"][s.day],
      "work",
    ]);
  if (s.day)
    l.push([
      "michael",
      "michael",
      "Michael erzählt, wie es weiterging.",
      "Was daraus wurde",
      "result",
      "michael",
    ]);
  return l;
}
export function DayJump({ label, variant = "line" }) {
  const { s, jump, go } = useHub();
  return (
    <B
      variant={variant}
      end={s.day < 2 ? arrow : "rotate-ccw"}
      onClick={() => (s.day < 2 ? jump() : go("karte"))}
    >
      {label || ["Morgen erleben", "Eine Woche später", "Rückblick"][s.day]}
    </B>
  );
}
