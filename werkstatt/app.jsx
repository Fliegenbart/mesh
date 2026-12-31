import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { B, I, cx, Mark, Permission, FocusPanel, Tip, privacyLine } from "./ui";
import { Talk, Notebook, sample, freshTalk } from "./conversation";
import { Stream, Mission } from "./stream";
import { Compose, Connection } from "./member";
import { Team, EditMission } from "./team";
import { Round, Mirrors } from "./change";
import { roundFor, takeaway } from "./change.mjs";
import {
  sampleMission,
  scene,
  isExample,
  isStage,
  allow,
  visible,
  advance,
  emptyDraft,
  missionFor,
} from "./exchange.mjs";
const routes = [
  "gespraech",
  "heute",
  "notiz",
  "aufgabe",
  "antwort",
  "vorschau",
  "kontakt",
  "firma",
  "auftrag",
  "runde",
  "teamrunde",
];
const route = () =>
  location.hash === "#stadtlinie"
    ? "firma"
    : location.hash === "#spielplan"
      ? "runde"
      : routes.includes(location.hash.slice(1))
        ? location.hash.slice(1)
        : "gespraech";
const teamRoute = (p) => ["firma", "auftrag", "teamrunde"].includes(p);
const freshReflection = () => ({ seen: false, thought: "" });

function Shell({
  page,
  go,
  company,
  children,
  modal,
  open,
  toast,
  share,
  busy,
  stored,
  followed,
}) {
  const links = [
    ["gespraech", "message-circle", "Gespräch"],
    ["heute", "rise", "Heute"],
    ["notiz", "book-open", "Meine Notiz", "Notiz"],
    ["aufgabe", "nodes", "Möglichkeiten", "Chancen"],
  ];
  if (share)
    links.push([
      "kontakt",
      "mail",
      share.reply ? "Einladung" : "Freigabe",
      share.contact ? "Chat" : share.reply ? "Neu" : "Freigabe",
    ]);
  const current =
    page === "antwort" || page === "vorschau"
      ? "aufgabe"
      : page === "runde"
        ? "kontakt"
        : page;
  function switchSide() {
    go(company ? (share ? "kontakt" : "heute") : "firma");
  }
  return (
    <div className={cx("frame", company && "business")}>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content").focus();
        }}
      >
        Zum Inhalt
      </a>
      <header className="rail">
        <button
          className="brand"
          aria-label="Mesh · Start"
          onClick={() => go(company ? "firma" : "gespraech")}
        >
          <Mark />
          Mesh
        </button>
        <div className="modeTag">
          <span />
          Lokale Probe
        </div>
        {company ? (
          <nav
            aria-label="Unternehmen"
            className={cx("worknav", share && "oneview")}
          >
            <button
              className={cx(
                (page === "firma" || page === "teamrunde") && "active",
              )}
              onClick={() => go("firma")}
            >
              <I n="building-2" size={23} />
              Teamansicht
            </button>
            {!share && (
              <button
                className={cx(page === "auftrag" && "active")}
                onClick={() => go("auftrag")}
              >
                <I n="pencil" size={22} />
                Eure Aufgabe
              </button>
            )}
          </nav>
        ) : (
          <nav aria-label="Privat">
            {links.map(([v, icon, title, mini]) => (
              <button
                key={v}
                className={cx(current === v && "active")}
                aria-current={current === v ? "page" : undefined}
                onClick={() => go(v)}
              >
                <I
                  n={v === "aufgabe" && followed ? "bookmark-check" : icon}
                  size={24}
                />
                <span className="wide">
                  {v === "kontakt" && share?.contact ? "Euer Gespräch" : title}
                </span>
                <span className="narrow">{mini || title}</span>
                {((v === "notiz" && stored) ||
                  (v === "kontakt" && share?.reply)) && (
                  <span className="dot" />
                )}
              </button>
            ))}
          </nav>
        )}
        <div className="bottomrail">
          <button className="switchside" onClick={switchSide}>
            <I n={company ? "user-round" : "building-2"} size={20} />
            <span>{company ? "Zu mir" : "Als Unternehmen"}</span>
            <I n="arrow-up-right" size={16} />
          </button>
          <div className="tools">
            <button
              onClick={() => open("info")}
              aria-label="Über die Probe"
              title="Über die Probe"
            >
              <I n="info" size={18} />
              <span>Info</span>
            </button>
            <button
              onClick={() => open("reset")}
              aria-label="Probe neu beginnen"
              title="Neu beginnen"
            >
              <I n="rotate-ccw" size={18} />
              <span>Neu</span>
            </button>
          </div>
        </div>
      </header>
      <main id="content" tabIndex="-1" aria-busy={busy}>
        {children}
        <footer>
          <button onClick={() => open("info")}>
            <I n="info" size={15} /> Über diese Probe
          </button>
          <span>
            Fiktiver Kreis · Beim Neuladen beginnt die Probe von vorn.
          </span>
        </footer>
      </main>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {modal}
    </div>
  );
}

function App() {
  const initial = location.hash === "#beispiel";
  const [page, setPage] = useState(route);
  const [t, setT] = useState(() => (initial ? sample() : freshTalk()));
  const [showWork, show] = useState(() =>
    ["#stadtlinie", "#spielplan"].includes(location.hash),
  );
  const [m, M] = useState(sampleMission),
    [build, setBuild] = useState(null);
  const [draft, D] = useState(emptyDraft),
    [kind, K] = useState("experience"),
    [share, S] = useState(() => scene(location.hash, Date.now()));
  const [refl, R] = useState(freshReflection),
    [small, setSmall] = useState(""),
    [followed, setFollowed] = useState(false);
  const [dialog, open] = useState(""),
    [toast, notice] = useState(""),
    [rev, rerender] = useState(0);
  const [engine, engineSet] = useState(
    location.protocol === "file:" ? "off" : "loading",
  );
  const [busy, setBusy] = useState(false),
    ctrl = useRef(null),
    timer = useRef(null);
  const [book, setBook] = useState([]),
    [forgetId, forget] = useState("");
  const [teamPad, setTeamPad] = useState({}),
    [minePad, setMinePad] = useState({}),
    [reading, readOnly] = useState(false);
  function closePads() {
    setTeamPad({});
    setMinePad({});
    readOnly(false);
  }
  const s = visible(share, m, Date.now());
  const gift = takeaway(s, m);
  const kept = !!gift && book.some((x) => x.id === gift.id);
  function keepGift() {
    const snapshot = takeaway(visible(share, m, Date.now()), m);
    if (!snapshot) return;
    setBook((items) =>
      items.some((x) => x.id === snapshot.id) ? items : [snapshot, ...items],
    );
    go("notiz");
  }
  const mirrors = (
    <Mirrors
      items={book}
      forget={(id) => {
        forget(id);
        open("forget");
      }}
    />
  );
  const company = teamRoute(page);
  const article =
    showWork &&
    !!t.stored &&
    ((isExample(m) && t.key === "backstube") ||
      (isStage(m) && t.key === "bild"));
  const banks = useRef(new Map());
  const [own, setOwn] = useState(null);
  const locked = !!s;
  function changeMission(mission) {
    banks.current.set(m.id, { draft, kind, followed, refl, build });
    const old = banks.current.get(mission.id);
    M(mission);
    K(old?.kind || "experience");
    D(old?.draft || emptyDraft());
    setFollowed(!!old?.followed);
    R(old?.refl || freshReflection());
    setBuild(old?.build || null);
  }
  function setTopic(key) {
    if (key === "kreis") {
      show(false);
      return;
    }
    const next = missionFor(key) || (own?.id === key ? own : null);
    if (key !== m.id && (locked || !next)) return;
    if (key !== m.id) {
      changeMission(next);
      if (page === "aufgabe") rerender((i) => i + 1);
    }
    show(true);
  }
  const topics = {
    active: showWork ? m.id : "kreis",
    pick: setTopic,
    m,
    limit: locked,
    own,
  };
  const edit = (patch) => setT((value) => ({ ...value, ...patch }));
  const close = () => open("");
  const notify = (text) => {
    clearTimeout(timer.current);
    notice(text);
    timer.current = setTimeout(() => notice(""), 4500);
  };
  function abort() {
    ctrl.current?.abort();
    ctrl.current = null;
    setBusy(false);
  }
  function go(next) {
    if (!routes.includes(next)) return;
    if (busy && next !== "gespraech") abort();
    close();
    notice("");
    setPage(next);
    if (location.hash !== "#" + next) history.pushState(null, "", "#" + next);
    else window.scrollTo(0, 0);
  }
  function check() {
    if (location.protocol !== "http:" || location.hostname !== "127.0.0.1") {
      engineSet("off");
      return;
    }
    engineSet("loading");
    fetch("/api/modell", {
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(4500),
    })
      .then((r) => (r.ok ? r.json() : {}))
      .then((res) =>
        engineSet(
          ["vllm", "ollama", "hetzner"].includes(res.engine)
            ? res.engine
            : "off",
        ),
      )
      .catch(() => engineSet("off"));
  }
  useEffect(() => {
    check();
    function nav() {
      abort();
      close();
      setPage(route());
    }
    window.addEventListener("popstate", nav);
    return () => {
      window.removeEventListener("popstate", nav);
      abort();
      clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (!share) return;
    const expire = () => {
      if (Date.now() >= share.until) {
        S(null);
        closePads();
        close();
        notify("Die Freigabe ist abgelaufen.");
      }
    };
    const handle = setTimeout(
      expire,
      Math.max(0, share.until - Date.now() + 10),
    );
    window.addEventListener("focus", expire);
    document.addEventListener("visibilitychange", expire);
    return () => {
      clearTimeout(handle);
      window.removeEventListener("focus", expire);
      document.removeEventListener("visibilitychange", expire);
    };
  }, [share]);
  useLayoutEffect(() => {
    document.getElementById("content")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [page, rev]);
  function choose(key) {
    if (t.turns.length || t.draft || t.note) {
      open("replace-" + key);
      return;
    }
    setT(sample(key));
    go("gespraech");
  }
  const resetTalk = () => {
    abort();
    setT(freshTalk());
    go("gespraech");
    rerender((i) => i + 1);
  };
  const reset = () => {
    resetTalk();
    S(null);
    closePads();
    setBook([]);
    show(false);
    banks.current.clear();
    setOwn(null);
    M(sampleMission);
    setBuild(null);
    K("experience");
    D(emptyDraft());
    R(freshReflection());
    setSmall("");
    setFollowed(false);
    notify("Die Probe beginnt von vorn.");
  };
  function send(val) {
    if (s) return;
    closePads();
    S(allow(m, val, Date.now()));
    show(true);
    go("kontakt");
  }
  function dispatch(action) {
    if (action.type === "respond" && (company || reading)) return;
    if (["offer", "reflect"].includes(action.type) && !company) return;
    S((old) => advance(old, m, action, Date.now()));
    if (action.type !== "say") rerender((i) => i + 1);
  }
  function save(mission) {
    if (s) return;
    changeMission(mission);
    banks.current.delete(m.id);
    setOwn(mission);
    show(true);
    setBuild(null);
    go("heute");
    notify("Die neue Aufgabe ist im Beispielstream.");
  }
  const retract = () => open("stop");
  const decline = () => open("decline");
  function release() {
    S(null);
    closePads();
    close();
    go(company ? "firma" : "heute");
    notify(
      company
        ? "Die Freigabe ist geschlossen."
        : "Das Team sieht deinen Text nicht mehr.",
    );
  }
  const tip = () => open("tipp");
  const askDiscard = () => open("discard");
  const permission = (
    <Permission
      mission={m}
      share={s}
      open={() => go(s ? "kontakt" : "firma")}
      stop={retract}
    />
  );
  const base = {
    m,
    go,
    share: s,
    permission,
    tipp: tip,
    reflection: refl,
    bridge: article,
    talk: t,
    followed,
    setFollowed,
    topics,
    showWork,
  };
  let body;
  if (
    (page === "runde" || page === "teamrunde") &&
    s?.contact &&
    (company || s.round)
  ) {
    body = (
      <Round
        go={go}
        mission={m}
        team={company}
        quick={location.hash === "#spielplan"}
        alias={s.contact}
        r={roundFor(s.round, company, reading)}
        criterion={s.reply.criterion}
        dispatch={dispatch}
        draft={company ? teamPad : minePad}
        setDraft={company ? setTeamPad : setMinePad}
        kept={!company && kept}
        keep={company ? undefined : keepGift}
        reading={!company && reading}
        peek={
          company
            ? undefined
            : () => {
                readOnly(true);
                rerender((i) => i + 1);
              }
        }
      />
    );
  } else if (
    page === "firma" ||
    page === "teamrunde" ||
    (page === "auftrag" && s)
  )
    body = (
      <Team
        m={m}
        s={s}
        go={go}
        dispatch={dispatch}
        decline={decline}
        canEdit={!s}
        edit={() => go("auftrag")}
      />
    );
  else if (page === "auftrag")
    body = (
      <EditMission
        m={m}
        go={go}
        save={save}
        build={build}
        setBuild={setBuild}
      />
    );
  else if (page === "heute")
    body = <Stream {...base} small={small} setSmall={setSmall} />;
  else if (page === "notiz")
    body = (
      <Notebook
        mirrors={mirrors}
        topics={topics}
        talk={t}
        edit={edit}
        choose={choose}
        go={go}
        permission={permission}
        askDiscard={askDiscard}
      />
    );
  else if (page === "aufgabe")
    body = (
      <Mission
        key={m.id}
        {...base}
        patch={(patch) => R((prev) => ({ ...prev, ...patch }))}
      />
    );
  else if (
    page === "kontakt" ||
    page === "runde" ||
    (["antwort", "vorschau"].includes(page) && s)
  )
    body = (
      <Connection
        m={m}
        go={go}
        share={s}
        dispatch={dispatch}
        withdraw={retract}
        decline={decline}
      />
    );
  else if (["antwort", "vorschau"].includes(page))
    body = (
      <Compose
        {...base}
        draft={draft}
        patch={(patch) => D((old) => ({ ...old, ...patch }))}
        kind={kind}
        setKind={K}
        preview={page === "vorschau"}
        send={send}
        note={t.stored ? t.note : ""}
        resetText={() => open("erase")}
      />
    );
  else
    body = (
      <Talk
        talk={t}
        edit={edit}
        go={go}
        choose={choose}
        engine={engine}
        check={check}
        askDiscard={askDiscard}
        busy={busy}
        setBusy={setBusy}
        callId={ctrl}
      />
    );
  const confirms = {
    forget: [
      "Fremdbild entfernen?",
      "Die private Kopie verschwindet. Solange ihr verbunden seid, bleibt die Rückmeldung in eurer gemeinsamen Runde lesbar.",
      "Entfernen",
      () => {
        setBook((items) => items.filter((x) => x.id !== forgetId));
        forget("");
        close();
      },
    ],
    reset: [
      "Von vorn anfangen?",
      "Das Gespräch, alle Eingaben, die Freigabe und der Rollenwechsel dieser Probe werden zurückgesetzt. Dein echtes Mesh-Konto bleibt unberührt.",
      "Neu beginnen",
      reset,
    ],
    discard: [
      "Dieses Gespräch verwerfen?",
      "Gespräch und private Notiz verschwinden. Separat kopierte Entwürfe oder Freigaben bleiben erhalten.",
      "Gespräch verwerfen",
      resetTalk,
    ],
    erase: [
      "Entwurf verwerfen?",
      "Das löscht beide Fassungen deiner Antwort. Die private Notiz bleibt erhalten.",
      "Entwurf verwerfen",
      () => {
        D(emptyDraft());
        close();
      },
    ],
    stop: [
      "Freigabe zurückziehen?",
      "Die geteilte Karte, das Gespräch und die zweite Runde verschwinden. Dein privater Entwurf und ein bewusst behaltenes Fremdbild bleiben bis zum Neuladen. Gelesenes lässt sich nicht zurückholen.",
      "Freigabe zurückziehen",
      release,
    ],
    decline: [
      company ? "Freigabe schließen?" : "Einladung ablehnen?",
      company
        ? "Euer Gespräch, der Text und die zweite Runde verschwinden. Eine schon übernommene Rückmeldung bleibt der anderen Person bis zum Neuladen."
        : "Die Einladung und die Freigabe enden. Dein gewählter Name bleibt bei dir.",
      company ? "Freigabe schließen" : "Ablehnen und zurückziehen",
      release,
    ],
  };
  const confirmation = dialog.startsWith("replace-")
    ? [
        "Beispiel öffnen?",
        "Hierbei ersetzt du das Gespräch und deine private Notiz durch ein Beispiel.",
        "Beispiel öffnen",
        () => {
          abort();
          setT(sample(dialog.slice(8)));
          go("gespraech");
        },
      ]
    : confirms[dialog];
  let modal =
    dialog === "tipp" ? (
      <Tip m={m} close={close} />
    ) : dialog === "info" ? (
      <FocusPanel title="Die Mesh-Werkstatt" close={close}>
        <p>{privacyLine}</p>
        <p>
          Alle Namen, Aufgaben und Beispiele sind erfunden. Die Rollen teilen
          sich denselben Browser. Es gibt keine getrennten Konten, keine
          Verbindung zum Achterkreis und keinen echten Versand.
        </p>
        <p>
          Die Aufzeichnung stammt aus einer Probe mit Qwen3.5-9B auf Hetzner.{" "}
          {engine === "ollama"
            ? "Eigene KI-Fragen verarbeitet in dieser Version Qwen3-VL auf diesem Mac."
            : engine === "hetzner"
              ? "Eigene KI-Fragen und die Satzauswahl verarbeitet das befristet gestartete Qwen3.5-9B auf dem eigenen Hetzner-Server."
              : engine === "vllm"
                ? "Eigene KI-Fragen verarbeitet die lokal angebundene vLLM-Testinstanz."
                : "Es ist kein Live-Modell verbunden."}{" "}
          Text wird nur bei einer KI-Aktion an das Modell gegeben. Die Werkstatt
          selbst speichert keine Dialoge auf der Festplatte.
        </p>
        <p>
          Für die Eignung gibt es keine Punktzahl. Die Person und das Team
          entscheiden unabhängig, ob sie miteinander sprechen möchten.
        </p>
        <B onClick={close}>Verstanden</B>
      </FocusPanel>
    ) : confirmation ? (
      <FocusPanel title={confirmation[0]} close={close}>
        <p>{confirmation[1]}</p>
        <div className="actions">
          <B onClick={confirmation[3]}>{confirmation[2]}</B>
          <B variant="outline" onClick={close}>
            Abbrechen
          </B>
        </div>
      </FocusPanel>
    ) : null;
  return (
    <Shell
      page={page}
      go={go}
      company={company}
      modal={modal}
      open={open}
      toast={toast}
      share={s}
      busy={busy}
      stored={t.stored || book.length > 0}
      followed={followed}
    >
      {body}
    </Shell>
  );
}
createRoot(document.getElementById("root")).render(<App />);
