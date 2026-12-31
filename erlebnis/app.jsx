import React, { useEffect, useLayoutEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { people, dayWord, response } from "./data";
import {
  cn,
  fresh,
  Hub,
  useHub,
  Mark,
  Sun,
  B,
  IB,
  I,
  Avatar,
  Map,
  Hint,
  DayJump,
  baseEvents,
  Row,
  Section,
} from "./shared";
import { Stream, Saved, Compose, PostDetail, Filter } from "./stream";
import { Talk, Insight, EditInsight, FreeTalk } from "./talk";
import {
  Profile,
  Outside,
  NewOffer,
  MapPage,
  Review,
  Work,
  Vienna,
  Recap,
} from "./profile";
import { Together } from "./outcomes";
import { deliverRehearsal, isRehearsal, showHamburg } from "./journey";
import { Feedback, deliver } from "./mirror";
import { Inbox, Person, Intro, NewPair, Pair, Message, Guest } from "./people";
const nav = [
  ["heute", "rise", "Heute"],
  ["gespraeche", "message-circle", "Gespräche"],
  ["chancen", "nodes", "Möglichkeiten"],
  ["profil", "user-round", "Mein Profil"],
  ["gespeichert", "bookmark", "Gespeichert"],
];
const names = Object.fromEntries(nav.map(([k, , name]) => [k, name]));
Object.assign(names, {
  reden: "Mit Mesh sprechen",
  blick: "Dein Fremdbild",
  aussen: "Außenansicht",
  frei: "Freies Gespräch",
  post: "Dein Beitrag",
  gast: "Die andere Seite",
  karte: "Dein Rückblick",
});
const storeKey = "mesh.studio.3";
let memoryOnly = false;
function restore() {
  try {
    const data = localStorage.getItem(storeKey);
    if (data) return { ...fresh(), ...JSON.parse(data) };
  } catch {
    memoryOnly = true;
  }
  return fresh();
}
const getRoute = () => {
  let [tab, sub] = location.hash.slice(1).split("/");
  if (sub && !/^[a-z0-9-]+$/.test(sub)) sub = undefined;
  return [Object.hasOwn(names, tab) ? tab : "heute", sub];
};
function Brand() {
  const { go } = useHub();
  return (
    <button
      className="brand"
      onClick={() => go("heute")}
      aria-label="Mesh · Start"
    >
      <Mark />
      Mesh
    </button>
  );
}
function Nav() {
  const { s, route, go, open } = useHub();
  const active =
    {
      reden: "gespraeche",
      frei: "gespraeche",
      aussen: "profil",
      blick: "profil",
      karte: "chancen",
      post: "heute",
    }[route] || route;
  const item = ([key, icon, name], mobile = false) => (
    <button
      key={key}
      className={cn("navitem", active === key && "active")}
      aria-current={active === key ? "page" : undefined}
      onClick={() => go(key)}
    >
      <span>
        <I n={icon} size={24} />
      </span>
      {mobile ? { chancen: "Chancen", profil: "Profil" }[key] || name : name}
    </button>
  );
  return (
    <>
      <aside className="rail">
        <Brand />
        <nav>{nav.map((a) => item(a))}</nav>
        <B icon="plus" onClick={() => open("compose")}>
          Etwas teilen
        </B>
        <button className="owner" onClick={() => open("demo")}>
          <Avatar id="david" size={44} />
          <span>
            <b>David Kern</b>
            <small>Demo · {dayWord[s.day]}</small>
          </span>
          <I n="ellipsis" />
        </button>
      </aside>
      <nav className="mobileNav">
        {nav.slice(0, 2).map((a) => item(a, true))}
        <IB
          n="plus"
          size={24}
          label="Etwas teilen"
          onClick={() => open("compose")}
        />
        {nav.slice(2, 4).map((a) => item(a, true))}
      </nav>
    </>
  );
}
function Header() {
  const { s, open, route } = useHub();
  return (
    <header className="top">
      <Brand />
      <h1 tabIndex="-1" id="heading">
        {route === "heute" ? (
          <>
            {s.day === 0
              ? "Guten Morgen, David"
              : s.day === 1
                ? "Da bist du ja, David"
                : "Eine Woche später"}
            <Sun />
          </>
        ) : (
          names[route]
        )}
      </h1>
      <div className="tools">
        <button
          onClick={() => open("demo")}
          className="demoMini"
          aria-label="Demo öffnen"
        >
          Demo
        </button>
        <IB
          n="clock-3"
          size={25}
          label="Demo und Zeitsprünge"
          onClick={() => open("demo")}
          className="clock"
        />
        <DayJump />
        <IB
          n="bell"
          label="Neuigkeiten"
          size={25}
          onClick={() => open("news")}
          className={
            baseEvents(s).some((e) => !s.read.includes(e[0])) ? "unread" : ""
          }
        />
      </div>
    </header>
  );
}
function Events({ full = false }) {
  const { s, open, go, edit } = useHub();
  let list = baseEvents(s);
  return (
    <>
      <div className="events">
        {(full ? list : list.slice(0, 3)).map(([k, id, label, time, a, b]) => (
          <button
            className="event"
            key={k}
            onClick={() => {
              edit((d) => {
                if (!d.read.includes(k)) d.read.push(k);
              });
              if (a === "chat") go("gespraeche", b);
              else if (a === "post") go("post", b);
              else open(a, b);
            }}
          >
            <Avatar id={id} size={full ? 52 : "var(--face)"} />
            <span>
              <strong>{label}</strong>
              <small>{time}</small>
            </span>
            {full && !s.read.includes(k) && <i className="dot" />}
          </button>
        ))}
      </div>
      {full && (
        <B
          variant="plain"
          icon="check"
          onClick={() => edit((d) => (d.read = list.map((x) => x[0])))}
        >
          Alle als gelesen markieren
        </B>
      )}
    </>
  );
}
function Sidebar() {
  const { s, open, route, go } = useHub();
  const num =
    (s.incoming === "new" ? 1 : 0) +
    (!s.offer && showHamburg(s) ? 1 : 0) +
    (s.hidden.includes("hanna") ? 0 : 1);
  return (
    <aside className="side">
      {route !== "chancen" && (
        <section className="box constellation">
          <button className="headline" onClick={() => go("chancen")}>
            Dein Möglichkeitsraum <I n="arrow-up-right" />
          </button>
          <Map count={num} />
        </section>
      )}
      {s.day > 0 &&
      route === "heute" &&
      s.tab === "Für dich" &&
      s.filter === "Alle" ? (
        <section className="box panelLinks">
          <button className="headline" onClick={() => go("karte")}>
            Was du anstößt <I n="arrow-up-right" />
          </button>
          <Row
            icon="sprout"
            title="Dein Rückblick"
            sub={
              s.pairs.some((p) => p.news)
                ? "Zwei Menschen haben einander gefunden."
                : "Eine kleine Frage mit Folgen."
            }
            go={() => go("karte")}
          />
          <Row
            icon="user-round"
            title="Dein Fremdbild"
            sub={
              s.requests.some((r) => r.answered)
                ? "Ein neuer Blick von außen."
                : "Wessen Blick fehlt dir noch?"
            }
            go={() => go("profil")}
          />
          <Row
            icon="star"
            title="Mit Mesh sprechen"
            sub="Ein Gedanke nur für dich."
            go={() => go("reden")}
          />
        </section>
      ) : (
        <section className="box updates">
          <button className="headline" onClick={() => open("news")}>
            Für dich passiert
          </button>
          <Events />
        </section>
      )}
      <button className="box demo" onClick={() => open("demo")}>
        <I n="play" size={17} />
        Prototyp · {dayWord[s.day]}
        <I n="ellipsis" />
      </button>
      {memoryOnly && (
        <Hint ico="info">
          Diese Sitzung kann nicht dauerhaft gespeichert werden.
        </Hint>
      )}
    </aside>
  );
}
function Demo() {
  const { s, go, open } = useHub();
  const pair = s.pairs.find((p) => isRehearsal(p) && !p.closed);
  return (
    <>
      <h2>Deine Woche mit Mesh</h2>
      <p>
        Du spielst David. Der Kreis, alle Nachrichten, Reaktionen und Angebote
        sind erfunden. Niemand bekommt etwas geschickt.
      </p>
      <div className="steps">
        <Row
          icon="star"
          title="Mit Mesh sprechen"
          sub="Ein Zweifel, ein erster Entwurf und ein Blick von außen."
          go={() => go("reden")}
        />
        <Row
          icon="nodes"
          title={
            pair?.performed
              ? "Nach der Probe in Wien"
              : pair
                ? "Michael und Hanna"
                : "Ich kenne jemanden"
          }
          sub={
            pair?.performed
              ? "Wie eine Frage aus der letzten Reihe weiterwirkt."
              : pair?.news
                ? "Was aus deiner Vorstellung geworden ist."
                : pair
                  ? "Zurück zu den beiden Entscheidungen."
                  : "Stell Michael und Hanna einander vor und schau, was daraus wird."
          }
          go={() =>
            pair
              ? open(pair.news && !pair.passed ? "together" : "pair", pair.id)
              : open("connect", "michael")
          }
        />
        <Row
          icon="users"
          title="Jemand hat an dich gedacht"
          sub="Katjas Vorschlag und zwei unabhängige Zusagen."
          go={() => open("intro")}
        />
        <Row
          icon="user-round"
          title="Was andere in dir sehen"
          sub="Entscheide, was Firmen erfahren dürfen."
          go={() => go("profil")}
        />
        {showHamburg(s) && (
          <Row
            icon="briefcase-business"
            title="Drei Tage in Hamburg"
            sub="Deine Antwort auf eine bezahlte Anfrage."
            go={() => open("work")}
          />
        )}
        <Row
          icon="bookmark"
          title={"Gespeichert (" + s.saved.length + ")"}
          go={() => go("gespeichert")}
        />
      </div>
      <Section>
        {s.day === 2 ? "Am Ende deiner Woche" : "Der nächste Morgen"}
      </Section>
      <p>
        Ein Zeitsprung spielt die Reaktionen auf deine Entscheidungen durch. Auf
        Tag 2 folgt Tag 8.
      </p>
      <div className="actions">
        {s.day < 2 ? (
          <DayJump variant="solid" />
        ) : (
          <B onClick={() => go("karte")}>Dein Wochenrückblick</B>
        )}
        <B variant="line" onClick={() => open("reset")}>
          Neu beginnen
        </B>
      </div>
      <Hint>
        Deine Eingaben bleiben in diesem Browser. „Neu beginnen“ löscht sie
        hier. Das geführte Gespräch ist inszeniert. Die Mac-Version kann mit
        einem lokalen Modell passende Rückfragen auswählen.
      </Hint>
    </>
  );
}
function Modal({ modal }) {
  const { close, back, open, go, reset, s } = useHub();
  const ref = useRef();
  useLayoutEffect(() => {
    const el = ref.current;
    el.showModal();
    document.body.classList.add("locked");
    return () => {
      el.close();
      document.body.classList.remove("locked");
    };
  }, []);
  useLayoutEffect(() => {
    ref.current.scrollTop = 0;
    ref.current.querySelector(".sheet")?.focus({ preventScroll: true });
  }, [modal.name, modal.id]);
  const { name, id, meta } = modal;
  const dict = {
    demo: Demo,
    compose: Compose,
    person: Person,
    intro: Intro,
    connect: NewPair,
    pair: Pair,
    result: PostDetail,
    filter: Filter,
    work: Work,
    vienna: Vienna,
    review: Review,
    reflect: EditInsight,
    availability: NewOffer,
    feedback: Feedback,
    together: Together,
  };
  const View = dict[name];
  return (
    <dialog
      ref={ref}
      aria-label="Mesh · Details"
      onCancel={(e) => {
        e.preventDefault();
        back();
      }}
      onClick={(e) => {
        if (e.target === ref.current) back();
      }}
    >
      <div className="sheet" tabIndex={-1}>
        <div className="sheetbar">
          <IB n="arrow-left" label="Zurück" onClick={back} />
          <IB n="x" label="Schließen" onClick={close} />
        </div>
        <div className="pad" key={name + (typeof id === "string" ? id : "")}>
          {View ? (
            <View id={id} meta={meta} />
          ) : name === "news" ? (
            <>
              <h2>Für dich passiert</h2>
              <Events full />
              <Row
                icon="clock-3"
                title={"Prototyp · " + dayWord[s.day]}
                sub="Zur Geschichte und zum Neustart"
                go={() => open("demo")}
              />
            </>
          ) : name === "reset" ? (
            <>
              <h2>Noch mal von vorn?</h2>
              <p>
                Alle deine Texte und Entscheidungen in diesem Prototyp werden
                aus diesem Browser gelöscht. Der echte Pilot bleibt unberührt.
              </p>
              <div className="actions">
                <B onClick={reset}>Löschen und neu beginnen</B>
                <B variant="line" onClick={back}>
                  Abbrechen
                </B>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
function Inner() {
  const { s, route, sub, go, open } = useHub();
  if (route === "gast") return <Guest id={sub} />;
  const View =
    {
      heute: Stream,
      gespraeche:
        sub &&
        Object.hasOwn(people, sub) &&
        (sub !== "jan" || s.incoming === "met") &&
        sub !== "david"
          ? Message
          : Inbox,
      reden: Talk,
      frei: FreeTalk,
      profil: Profile,
      aussen: Outside,
      blick: Insight,
      gespeichert: Saved,
      chancen: MapPage,
      karte: Recap,
      post: PostDetail,
    }[route] || Stream;
  return (
    <div className={cn("shell", "view-" + route, "day-" + s.day)}>
      <a
        href="#main"
        className="skip"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main").focus();
        }}
      >
        Zum Inhalt
      </a>
      <Nav />
      <main id="main" tabIndex="-1">
        <Header />
        <div className="layout">
          <div className="maincol" key={route + sub}>
            <View id={sub} />
          </div>
          {route !== "aussen" && <Sidebar />}
        </div>
        <button className="mobileDemo" onClick={() => open("demo")}>
          Prototyp · {dayWord[s.day]} · Deine Woche mit Mesh{" "}
          <I n="chevron-right" size={15} />
        </button>
      </main>
    </div>
  );
}
function App() {
  const [s, set] = useState(restore),
    [[route, sub], routeTo] = useState(getRoute),
    [modals, push] = useState([]),
    [alert, notify] = useState(""),
    timer = useRef(),
    trigger = useRef(),
    headingPending = useRef(false),
    [version, v] = useState(0);
  const toast = (text) => {
    clearTimeout(timer.current);
    notify(text);
    timer.current = setTimeout(() => notify(""), 3400);
  };
  const edit = (fn) =>
    set((prev) => {
      const d = structuredClone(prev);
      fn(d);
      return d;
    });
  const open = (name, id, meta) => {
    if (
      name === "result" ||
      name === "feedback" ||
      name === "pair" ||
      name === "intro" ||
      name === "work" ||
      name === "vienna"
    ) {
      const key =
        name === "intro"
          ? "katja"
          : name === "work"
            ? "hamburg"
            : name === "vienna"
              ? "wien"
              : name === "feedback"
                ? "note" + id
                : name === "result"
                  ? id
                  : "pair" + id;
      if (baseEvents(s).some((e) => e[0] === key) && !s.read.includes(key))
        edit((d) => d.read.push(key));
    }
    if (
      name === "together" &&
      s.pairs.some((x) => x.id === id && x.performed) &&
      !s.read.includes("stage" + id)
    )
      edit((d) => d.read.push("stage" + id));
    if (!modals.length) trigger.current = document.activeElement;
    push((p) => [...p, { name, id, meta }]);
  };
  const close = () => {
    push([]);
    const last = trigger.current;
    requestAnimationFrame(() => {
      if (last?.isConnected && document.activeElement === document.body)
        last.focus({ preventScroll: true });
    });
  };
  const back = () =>
    modals.length <= 1 ? close() : push((p) => p.slice(0, -1));
  const go = (tab, detail) => {
    const h = tab + (detail ? "/" + detail : "");
    if (location.hash !== "#" + h) history.pushState(null, "", "#" + h);
    push([]);
    routeTo([tab, detail]);
    window.scrollTo(0, 0);
    headingPending.current = true;
  };
  useLayoutEffect(() => {
    if (!headingPending.current) return;
    headingPending.current = false;
    if (
      !modals.length &&
      !document.activeElement?.matches("textarea, input, select")
    )
      document.getElementById("heading")?.focus({ preventScroll: true });
  });
  useEffect(() => {
    const handle = () => {
      routeTo(getRoute());
      push([]);
      window.scrollTo(0, 0);
    };
    window.addEventListener("popstate", handle);
    window.addEventListener("hashchange", handle);
    return () => {
      window.removeEventListener("popstate", handle);
      window.removeEventListener("hashchange", handle);
    };
  }, []);
  useEffect(() => {
    document.title = "Mesh · " + names[route];
  }, [route]);
  useEffect(() => {
    try {
      localStorage.setItem(storeKey, JSON.stringify(s));
    } catch {
      if (!memoryOnly) toast("Deine Änderungen bleiben nur in diesem Tab.");
      memoryOnly = true;
    }
  }, [s]);
  function reset() {
    set(fresh());
    v((x) => x + 1);
    go("heute");
    toast("Willkommen zurück an Tag 1.");
  }
  function jump() {
    if (s.day === 2) {
      go("karte");
      return;
    }
    edit((d) => {
      d.day++;
      d.filter = "Alle";
      d.tab = "Für dich";
      if (d.incoming === "pending") d.incoming = "met";
      for (const [id, list] of Object.entries(d.chats)) {
        if (list.at(-1)?.by === "me" && response[id] && !d.replied[id]) {
          if (
            id === "michael" &&
            !d.evidence.includes("listen") &&
            !d.rejected.includes("listen")
          )
            d.evidence.unshift("listen");
          list.push({ by: id, body: response[id], day: d.day });
          d.replied[id] = true;
        }
      }
      if (d.offer && !d.offer.answer) {
        d.offer.answer = true;
        d.chats.juri ??= [];
        if (d.chats.juri.at(-1)?.body !== response.juri)
          d.chats.juri.push({ by: "juri", body: response.juri, day: d.day });
      }
      for (const p of d.posts) {
        if (!p.feedback && p.audience !== "private") {
          const id =
            p.audience === "circle"
              ? p.kind === "forecast"
                ? "katja"
                : "mina"
              : p.audience;
          p.feedback = {
            by: id,
            body:
              p.kind === "forecast" && id === "katja"
                ? "Können wir die Kurven anschauen, ohne dass du mir verrätst, welche deine ist? Ich kenne jemanden, der für genau solche Vergleiche Zeit hat."
                : "Ich bin bei deiner Frage hängen geblieben. Hättest du Lust, mir den Moment zu zeigen, an dem du selbst nicht mehr weiterwusstest? Ich habe morgen Zeit.",
          };
        }
      }
      for (const r of d.requests) if (!r.answered) deliver(d, r);
      for (const p of d.pairs)
        if (p.aYes && p.bYes && !p.closed) {
          p.news = true;
          if (d.day === 2) deliverRehearsal(d, p);
        }
    });
    go("heute");
    toast(
      s.day === 0
        ? "Tag 2 · Dein nächster Morgen"
        : "Tag 8 · Eine Woche später",
    );
  }
  const api = {
    s,
    edit,
    go,
    route,
    sub,
    modal: modals.at(-1),
    open,
    close,
    back,
    jump,
    toast,
    reset,
  };
  return (
    <Hub.Provider value={api}>
      <Inner key={version} />
      {modals.length > 0 && <Modal modal={modals.at(-1)} />}
      <div aria-live="polite" role="status" className={alert ? "toast" : ""}>
        {alert}
      </div>
    </Hub.Provider>
  );
}
createRoot(document.getElementById("root")).render(<App />);
