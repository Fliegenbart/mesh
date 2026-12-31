import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Context,
  useMesh,
  Brand,
  I,
  IB,
  B,
  Avatar,
  By,
  Row,
  Legal,
  Hint,
  Confirm,
  Upgrade,
  Sun,
  cx,
  local,
  setLocal,
  name,
  first,
  short,
  when,
  topics,
} from "./base";
import { Entry } from "./entry";
import {
  Stream,
  PostPage,
  Saved,
  Compose,
  Reply,
  Result,
  Filter,
  Tune,
} from "./stream";
import { TeamApp } from "./team";
import { Tasks, TaskPage, ShowCard, WorkRoom } from "./work";
import { Talk } from "./talk";
import {
  Orbit,
  Connections,
  Person,
  NewIntro,
  Intro,
  ProjectMessage,
} from "./links";
import { Inbox, Chat, Mirror } from "./mail";
import {
  Profile,
  Preview,
  EditProfile,
  Photo,
  Book,
  Settings,
} from "./profile";
import { events } from "./events";
let invitation =
  location.hash.match(/^#beitritt\/([a-zA-Z0-9_-]{43})$/)?.[1] || "";
if (location.hash.startsWith("#beitritt/")) history.replaceState(null, "", "/");
const nav = [
  ["heute", "rise", "Heute"],
  ["gespraeche", "message-circle", "Gespräche"],
  ["chancen", "nodes", "Möglichkeiten"],
  ["profil", "user-round", "Mein Profil"],
  ["gespeichert", "bookmark", "Gespeichert"],
];
const titles = {
  ...Object.fromEntries(nav.map(([k, _, v]) => [k, v])),
  frage: "Im Kreis",
  gruppe: "Zu dritt",
  aussen: "Außenansicht",
  reden: "Mit Mesh sprechen",
  teams: "Fragen von Teams",
  aufgabe: "Ein Blick ins Team",
  antwort: "Deine Antwort",
  kontakt: "Austausch mit dem Team",
  rueckblick: "Dein Rückblick",
};
function route() {
  const [tab, sub] = location.hash.slice(1).split("/");
  const aliases = { ich: "profil", kontakte: "gespraeche", neu: "reden" };
  return [
    Object.hasOwn(titles, tab)
      ? tab
      : Object.hasOwn(aliases, tab)
        ? aliases[tab]
        : "heute",
    /^\d{1,15}$/.test(sub) ? Number(sub) : 0,
  ];
}
function Nav() {
  const { s, page, open, go, unread } = useMesh();
  const current =
    {
      reden: "gespraeche",
      teams: "chancen",
      aufgabe: "chancen",
      antwort: "chancen",
      kontakt: "chancen",
      aussen: "profil",
      gruppe: "gespraeche",
      frage: "heute",
      rueckblick: "chancen",
    }[page] || page;
  const item = ([k, ico, title], small = false) => (
    <button
      type="button"
      className={cx("navitem", current === k && "active")}
      key={k}
      aria-current={current === k ? "page" : undefined}
      onClick={() => go(k)}
    >
      <span>
        <I n={ico} size={24} />
      </span>
      {small ? { profil: "Profil", chancen: "Chancen" }[k] || title : title}
    </button>
  );
  return (
    <>
      <aside className="rail">
        <Brand go={go} />
        <nav aria-label="Hauptnavigation">{nav.map((x) => item(x))}</nav>
        <B icon="plus" onClick={() => open("compose")}>
          Etwas teilen
        </B>
        <button className="owner" onClick={() => open("settings")}>
          <Avatar id={s.uid} size={45} />
          <span>
            <b>{name(s, s.uid)}</b>
            <small>Erster Kreis</small>
          </span>
          <I n="ellipsis" />
        </button>
        <Legal />
      </aside>
      <nav className="mobileNav" aria-label="Hauptnavigation">
        {nav.slice(0, 2).map((x) => item(x, true))}
        <IB
          n="plus"
          size={24}
          label="Etwas teilen"
          onClick={() => open("compose")}
        />
        {nav.slice(2, 4).map((x) => item(x, true))}
      </nav>
    </>
  );
}
function Top() {
  const { s, page, open, go, unread, refresh } = useMesh();
  const hour = Number(
    new Intl.DateTimeFormat("de-DE", {
      timeZone: "Europe/Berlin",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date(s.server * 1000)),
  );
  const hi =
    hour >= 5 && hour < 12
      ? "Guten Morgen"
      : hour >= 18
        ? "Guten Abend"
        : "Hallo";
  return (
    <header className="top">
      <Brand go={go} />
      <h1 tabIndex="-1" id="heading">
        {page === "heute" ? (
          <>
            <span>
              {hi}, {short(first(s, s.uid), 19)}
            </span>
            <Sun />
          </>
        ) : (
          titles[page]
        )}
      </h1>
      <div className="tools">
        <IB
          n="rotate-ccw"
          size={21}
          label="Aktualisieren"
          onClick={() => refresh(true)}
          className="refreshTop"
        />
        <B variant="line" icon="users" onClick={() => open("members")}>
          {s.members.length} im Kreis
        </B>
        <IB
          n="bell"
          size={25}
          className={unread.length ? "unread" : ""}
          label="Neuigkeiten"
          onClick={() => open("news")}
        />
      </div>
    </header>
  );
}
export function Notices({ full = false }) {
  const { s, go, open, list, unread, see, activate } = useMesh();
  return (
    <>
      {full && <h2>Für dich passiert</h2>}
      {list.length ? (
        <div className="events">
          {(full ? list : list.slice(0, 3)).map((e) => (
            <button
              type="button"
              key={e.key}
              className="event"
              onClick={() => activate(e)}
            >
              {e.id ? (
                <Avatar id={e.id} size={full ? 48 : "var(--face)"} />
              ) : (
                <span className="tile">
                  <I n="briefcase-business" />
                </span>
              )}
              <span className="grow">
                <strong>{e.title}</strong>
                <small>{e.sub}</small>
                {full && <small>{when(s, e.ts)}</small>}
              </span>
              {e.unread && <span className="dot" aria-label="Ungelesen" />}
            </button>
          ))}
        </div>
      ) : (
        <div className="emptyupdates">
          <p>
            {s.members.length === 1
              ? "Sobald jemand auf deine Frage reagiert, erfährst du es hier."
              : "Hier landen Antworten, Rückmeldungen und persönliche Vorstellungen."}
          </p>
          {s.members.length > 1 && (
            <B
              variant="plain"
              icon="user-round-plus"
              onClick={() => open("mirror")}
            >
              Um ein Fremdbild bitten
            </B>
          )}
        </div>
      )}
      {full && !!unread.length && (
        <B
          variant="plain"
          icon="check"
          onClick={() => see(unread.map((e) => e.key))}
        >
          Alle als gelesen markieren
        </B>
      )}
      {full && (
        <Row
          icon="users"
          title="Menschen im Kreis"
          sub="Wer ist schon dabei?"
          click={() => open("members")}
        />
      )}
    </>
  );
}
function Side() {
  const { s, page, go, open } = useMesh();
  return (
    <aside className="side">
      {page !== "chancen" && (
        <section className="box constellation">
          <button className="headline" onClick={() => go("chancen")}>
            Dein Möglichkeitsraum <I n="arrow-up-right" />
          </button>
          <Orbit />
        </section>
      )}
      <section className="box updates">
        <button className="headline" onClick={() => open("news")}>
          Für dich passiert <I n="arrow-up-right" />
        </button>
        <Notices />
      </section>
      {page !== "rueckblick" && (
        <section className="box panelLinks">
          <button className="headline" onClick={() => go("rueckblick")}>
            Was du anstößt <I n="arrow-up-right" />
          </button>
          <Row
            icon="sprout"
            title="Dein Rückblick"
            sub="Welche Frage wirkt noch nach?"
            click={() => go("rueckblick")}
          />
          <Row
            icon="user-round"
            title="Dein Fremdbild"
            sub="Was andere in dir sehen"
            click={() => go("profil")}
          />
        </section>
      )}
    </aside>
  );
}
function Members() {
  const { s, go, open } = useMesh();
  return (
    <>
      <h2>Menschen im Kreis</h2>
      <p>
        {s.members.length === 1
          ? "Du bist als Erste oder Erster hier. Sobald weitere Menschen beitreten, findest du sie hier."
          : "Alle, die deiner Einladung oder einer der anderen Einladungen gefolgt sind."}
      </p>
      {s.members.map((m) => (
        <Row
          key={m.id}
          id={m.id}
          title={m.alias + (m.id === s.uid ? " · du" : "")}
          sub={short(m.bio, 92)}
          click={() => (m.id === s.uid ? go("profil") : open("person", m.id))}
        />
      ))}
      <Hint>
        Nur Mitglieder können diesen Kreis sehen. Bitte lass das, was andere
        hier teilen, im Kreis.
      </Hint>
    </>
  );
}
const sheets = {
  projectMessage: ProjectMessage,
  compose: Compose,
  reply: Reply,
  result: Result,
  filter: Filter,
  tune: Tune,
  person: Person,
  intro: NewIntro,
  pair: Intro,
  mirror: Mirror,
  editProfile: EditProfile,
  photo: Photo,
  settings: Settings,
  members: Members,
  upgrade: Upgrade,
};
function Sheet() {
  const { sheet, close, back, error, busy } = useMesh();
  const dlg = useRef();
  useLayoutEffect(() => {
    const el = dlg.current;
    el.showModal();
    document.body.classList.add("locked");
    return () => {
      el.close();
      document.body.classList.remove("locked");
    };
  }, []);
  useLayoutEffect(() => {
    dlg.current.scrollTop = 0;
    dlg.current.querySelector(".sheet")?.focus({ preventScroll: true });
  }, [sheet.key]);
  const View = sheets[sheet.kind];
  return (
    <dialog
      ref={dlg}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) back();
      }}
      aria-label="Mesh · Details"
      onClick={(e) => {
        if (e.target === dlg.current && !busy) back();
      }}
    >
      <div className="sheet" tabIndex="-1">
        <div className="sheetbar">
          <IB n="arrow-left" label="Zurück" disabled={busy} onClick={back} />
          <IB n="x" label="Schließen" disabled={busy} onClick={close} />
        </div>
        <div className="pad" key={sheet.key}>
          {View ? (
            <View id={sheet.id} meta={sheet.meta} />
          ) : sheet.kind === "news" ? (
            <Notices full />
          ) : sheet.kind === "confirm" ? (
            <Confirm {...sheet.meta} />
          ) : null}
          {error && (
            <p role="alert" className="warn">
              {error}
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
function Circle() {
  const {
    s,
    go,
    page,
    id,
    error,
    sheet,
    offline,
    refresh,
    enable,
    open,
    toast,
  } = useMesh();
  const View =
    {
      heute: Stream,
      gespraeche: id ? Chat : Inbox,
      chancen: Connections,
      profil: Profile,
      gespeichert: Saved,
      frage: PostPage,
      gruppe: Chat,
      aussen: Preview,
      reden: Talk,
      teams: Tasks,
      aufgabe: TaskPage,
      antwort: ShowCard,
      kontakt: WorkRoom,
      rueckblick: Book,
    }[page] || Stream;
  return (
    <>
      <div className={"shell view-" + page}>
        <a
          className="skip"
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("main").focus();
          }}
        >
          Zum Inhalt
        </a>
        <Nav />
        <main id="main" tabIndex="-1">
          <Top />
          {offline && (
            <div className="interruption" role="status">
              Die Verbindung ist unterbrochen. Deine letzte Ansicht bleibt hier.{" "}
              <button onClick={() => refresh()}>Erneut versuchen</button>
            </div>
          )}
          {!s.ready && page === "heute" && (
            <section className="reentry">
              <I n="sprout" />
              <span>
                Dein Kreis hat jetzt auch persönliche Gespräche und ein
                Fremdbild.
              </span>
              <B variant="line" onClick={() => open("upgrade")}>
                Ansehen
              </B>
            </section>
          )}
          {error && !sheet && (
            <p className="warn" role="alert">
              {error}
            </p>
          )}
          <div className="layout">
            <div className="maincol" key={page + "/" + id}>
              <View id={id} room={page === "gruppe"} />
            </div>
            {page !== "aussen" && <Side />}
          </div>
          <div className="mobileEnd">
            <button onClick={() => open("settings")}>
              Kreis und Einstellungen
            </button>
            <Legal full />
          </div>
        </main>
      </div>
      {sheet && <Sheet />}
      <div role="status" aria-live="polite" className={toast ? "toast" : ""}>
        {toast}
      </div>
    </>
  );
}
async function request(action, fields) {
  let res;
  try {
    res = await fetch("/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...fields }),
      cache: "no-store",
      credentials: "same-origin",
      signal: AbortSignal.timeout(16000),
    });
  } catch {
    throw Error(
      "Keine Verbindung zu Mesh. Bitte prüfe vor dem erneuten Senden, ob die Änderung angekommen ist.",
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !Object.keys(data).length)
    throw Object.assign(
      Error(
        data.error ||
          (res.status === 429
            ? "Kurze Pause. Bitte versuche es gleich noch einmal."
            : "Mesh ist gerade nicht erreichbar. Bitte versuche es erneut."),
      ),
      { code: res.status },
    );
  return data;
}
function App() {
  const [s, set] = useState(null),
    [error, fail] = useState(""),
    [busy, work] = useState(false),
    [offline, down] = useState(false),
    [toast, tell] = useState(""),
    [[page, id], navTo] = useState(route),
    [sheets, push] = useState([]),
    [seen, mark] = useState({}),
    [tab, choose] = useState("Für dich"),
    [filter, F] = useState("alle"),
    [topic, T] = useState("offen"),
    [thought, think] = useState(null),
    [notes, note] = useState([]);
  const lock = useRef(false),
    seq = useRef(0),
    lastUser = useRef(null),
    trigger = useRef(),
    counter = useRef(0),
    timer = useRef(),
    focus = useRef(false),
    drafts = useRef({}),
    visited = useRef(""),
    timeOfSync = useRef(0),
    lastAction = useRef(Date.now());
  const sheet = sheets.at(-1),
    list = s?.uid ? events(s, seen) : [],
    unread = list.filter((x) => x.unread);
  function say(text) {
    clearTimeout(timer.current);
    tell(text);
    timer.current = setTimeout(() => tell(""), 3100);
  }
  function wipe() {
    drafts.current = {};
    mark({});
    think(null);
    note([]);
    choose("Für dich");
    F("alle");
    push([]);
    visited.current = "";
    tell("");
  }
  function apply(next) {
    if (next.uid !== lastUser.current) {
      wipe();
      lastUser.current = next.uid;
      if (next.uid) {
        invitation = "";
        T(local("kreis-thema-" + next.uid, "offen"));
        mark(local("mesh.lesen." + next.uid, {}));
      }
    }
    set(next);
    down(false);
    timeOfSync.current = Date.now();
  }
  async function refresh(explicit = false) {
    if (lock.current) return false;
    const ticket = ++seq.current;
    try {
      const data = await request("view");
      if (ticket !== seq.current) return false;
      if (data.uid && invitation && lastUser.current == null) {
        apply(data);
        say("Schon angemeldet. Eine Einladung wurde hier nicht eingelöst.");
      } else apply(data);
      if (explicit) {
        fail("");
        if (data.uid) say("Du bist auf dem neuesten Stand.");
      }
      return true;
    } catch (e) {
      if (ticket === seq.current) {
        if (lastUser.current) down(true);
        else fail(e.message);
      }
      return false;
    }
  }
  async function run(action, fields = {}, done, message) {
    if (lock.current) return false;
    seq.current++;
    lock.current = true;
    work(true);
    fail("");
    try {
      const res = await request(action, {
        ...fields,
        ...(s?.uid ? { actor: s.uid } : {}),
      });
      if (action === "leave") {
        for (const k of [
          "kreis-thema-" + s.uid,
          "kreis-thema-" + s.uid + "-skip",
          "mesh.lesen." + s.uid,
          "kreis-beruf-" + s.uid,
        ])
          setLocal(k, null);
        invitation = "";
        apply({ uid: null, left: true });
        history.replaceState(null, "", "/");
        navTo(["heute", 0]);
        return true;
      }
      const ticket = ++seq.current;
      try {
        const data = await request("view");
        if (ticket === seq.current) apply(data);
      } catch {
        down(true);
        if (action === "join") {
          invitation = "";
          fail("Beitritt gespeichert. Bitte lade die Seite erneut.");
          return true;
        }
      }
      if (done) done(res);
      if (message) say(message);
      return true;
    } catch (e) {
      if (e.code === 401 && s?.uid) {
        apply({ uid: null });
        history.replaceState(null, "", "/");
      }
      fail(e.message);
      return false;
    } finally {
      lock.current = false;
      work(false);
    }
  }
  function go(path, sub = 0) {
    const k = path + (sub ? "/" + sub : "");
    if (location.hash !== "#" + k) history.pushState(null, "", "#" + k);
    fail("");
    push([]);
    navTo(route());
    window.scrollTo(0, 0);
    focus.current = true;
  }
  function close() {
    const t = trigger.current;
    fail("");
    push([]);
    requestAnimationFrame(() => {
      if (t?.isConnected && document.activeElement === document.body)
        t.focus({ preventScroll: true });
    });
  }
  function back() {
    if (sheets.length <= 1) close();
    else {
      fail("");
      push((arr) => arr.slice(0, -1));
    }
  }
  function see(keys) {
    const arr = Array.isArray(keys) ? keys : [keys];
    if (!arr.some((k) => !seen[k])) return;
    mark((old) => {
      const n = { ...old };
      for (const k of arr) n[k] = 1;
      const trimmed = Object.fromEntries(Object.entries(n).slice(-600));
      setLocal("mesh.lesen." + s.uid, trimmed);
      return trimmed;
    });
  }
  function open(kind, id, meta) {
    if (["mirror", "editProfile", "photo"].includes(kind) && !s.ready)
      kind = "upgrade";
    if (!sheets.length) trigger.current = document.activeElement;
    const key = ++counter.current;
    fail("");
    push((arr) => [...arr, { kind, id, meta, key }]);
    if (kind === "mirror" || kind === "pair")
      see(
        list.filter((e) => e.modal === kind && e.obj === id).map((e) => e.key),
      );
  }
  function enable(fn) {
    if (!s.ready) {
      open("upgrade");
      return false;
    }
    fn();
    return true;
  }
  function activate(e) {
    see(e.key);
    if (e.route) go(e.route);
    else open(e.modal, e.obj);
  }
  function setTopic(k) {
    T(k);
    setLocal("kreis-thema-" + s.uid, k);
  }
  function setTab(t) {
    choose(t);
    F("alle");
  }
  function home(t = "Für dich") {
    setTab(t);
    go("heute");
  }
  function confirm(title, children, yes, perform) {
    open("confirm", null, { title, children, yes, perform });
  }
  useLayoutEffect(() => {
    if (focus.current) {
      focus.current = false;
      if (!sheet)
        document.getElementById("heading")?.focus({ preventScroll: true });
    }
  });
  useEffect(() => {
    refresh();
    const onNav = () => {
      if (location.hash.startsWith("#beitritt/")) {
        const value = location.hash.match(
          /^#beitritt\/([a-zA-Z0-9_-]{43})$/,
        )?.[1];
        history.replaceState(null, "", "/");
        if (value && !lastUser.current) invitation = value;
        else if (lastUser.current)
          say("Du bist bereits angemeldet. Der Link wurde nicht eingelöst.");
      }
      push([]);
      fail("");
      navTo(route());
      window.scrollTo(0, 0);
    };
    const touch = () => {
      lastAction.current = Date.now();
    };
    const check = () => {
      if (!document.hidden) {
        touch();
        if (Date.now() - timeOfSync.current > 2000) refresh();
      }
    };
    for (const event of ["pointerdown", "keydown"])
      window.addEventListener(event, touch);
    const every = setInterval(() => {
      if (
        !document.hidden &&
        lastUser.current &&
        Date.now() - timeOfSync.current >=
          (/^#(gespraeche|gruppe|kontakt)\//.test(location.hash) ? 3100 : 10500)
      )
        refresh();
    }, 4000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    window.addEventListener("popstate", onNav);
    window.addEventListener("hashchange", onNav);
    return () => {
      for (const event of ["pointerdown", "keydown"])
        window.removeEventListener(event, touch);
      clearInterval(every);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("online", check);
      window.removeEventListener("popstate", onNav);
      window.removeEventListener("hashchange", onNav);
    };
  }, []);
  useEffect(() => {
    document.title = s?.uid ? "Mesh · " + titles[page] : "Mesh · Erster Kreis";
    if (!s?.uid || page !== "heute") return;
    const visit = () => {
      const key = s.uid + "-" + s.today;
      if (
        visited.current === key ||
        document.hidden ||
        Date.now() - lastAction.current > 60000
      )
        return;
      visited.current = key;
      request("visit", { actor: s.uid }).catch(() => {
        if (visited.current === key) visited.current = "";
      });
    };
    visit();
    const triggers = ["visibilitychange", "pointerup", "keyup", "focus"];
    for (const event of triggers) window.addEventListener(event, visit);
    return () => {
      for (const event of triggers) window.removeEventListener(event, visit);
    };
  }, [s?.uid, s?.today, page, offline]);
  useEffect(() => {
    if (s?.uid && !sheet) {
      const todo = list.filter(
        (e) => e.unread && e.route === page + (id ? "/" + id : ""),
      );
      if (todo.length) see(todo.map((e) => e.key));
    }
  }, [page, id, s, sheet]);
  const api = {
    request,
    s,
    page,
    id,
    go,
    home,
    run,
    error,
    busy,
    offline,
    refresh,
    toast,
    say,
    open,
    back,
    close,
    enable,
    confirm,
    see,
    seen,
    list,
    unread,
    activate,
    sheet,
    tab,
    setTab,
    filter,
    setFilter: F,
    topic,
    setTopic,
    thought,
    think,
    notes,
    note,
    drafts,
  };
  return (
    <Context.Provider value={api}>
      {s?.uid ? (
        <Circle key={s.uid} />
      ) : (
        <Entry key={invitation || "entry"} invite={invitation} />
      )}
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")).render(
  location.pathname === "/team" ? (
    <TeamApp request={request} Sheet={Sheet} />
  ) : (
    <App />
  ),
);
