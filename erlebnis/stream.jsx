import React, { useState } from "react";
import { people, dayWord, first, postBy, stories } from "./data";
import {
  cn,
  tid,
  useHub,
  By,
  IB,
  B,
  I,
  Hint,
  DayJump,
  Row,
  Section,
  Voice,
  Save,
  TextForm,
  baseEvents,
} from "./shared";
import { Invitations } from "./outcomes";
import { showHamburg } from "./journey";
import { Daily, Table, Art } from "./days";
export function Hero({ title, button, action, small = false }) {
  const { s, go } = useHub();
  return (
    <section
      className={cn(
        "hero",
        small && "smallhero",
        button && s.day && "journey" + s.day,
      )}
    >
      <div className="heroMeta">
        <b>
          <I n="star" />
          Mesh
        </b>
        <span>
          <I n="lock" size={14} /> Nur für dich
        </span>
      </div>
      <h2>
        {title || (
          <>
            Was beschäftigt dich
            <br /> gerade wirklich?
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
export function Stream() {
  const { s, edit, open, go } = useHub();
  const result = s.tab === "Was daraus wurde";
  const highlights = baseEvents(s).sort(
    (a, b) => +s.read.includes(a[0]) - Number(s.read.includes(b[0])),
  );
  const choose = (text) => {
    edit((d) => {
      d.tab = text;
      d.filter = "Alle";
    });
  };
  const list = stories.filter(
    (p) =>
      s.filter === "Alle" ||
      s.filter === p.topic ||
      (s.filter === "Folge ich" && s.follows.includes(p.id)),
  );
  const personalized = Array.from(
    new Set(
      [
        s.goal,
        ...s.follows,
        ...Object.keys(s.chats),
        s.session?.dismissed ? null : s.session?.person,
      ].filter(Boolean),
    ),
  );
  if (
    s.tab === "Für dich" &&
    s.day > 0 &&
    s.availability === "Bezahlte Projekte" &&
    !s.hidden.includes("work") &&
    !s.offer
  )
    personalized.push("michael");
  if (s.tab === "Für dich")
    list.sort((a, b) => {
      let ix = (id) =>
        personalized.indexOf(id) < 0 ? 20 : personalized.indexOf(id);
      return ix(a.person) - ix(b.person);
    });
  const simple = s.filter === "Alle" && !result;
  const start = () => go(s.session?.done ? "blick" : "reden");
  const pending = s.posts.find((p) => p.feedback && !p.result && !s.seen[p.id]);
  const note = s.requests.find(
    (x) => x.answered && !s.read.includes("note" + x.id),
  );
  const stage = s.pairs.find(
    (p) => p.performed && !s.read.includes("stage" + p.id),
  );
  const focus = stage
    ? "stage"
    : s.offer?.answer && !s.seen.work
      ? "work"
      : pending
        ? "feedback"
        : note
          ? "mirror"
          : s.incoming === "met" && !s.seen.jan
            ? "jan"
            : s.pairs.some(
                  (p) =>
                    p.news && !p.performed && !s.read.includes("pair" + p.id),
                )
              ? "pair"
              : s.day === 2
                ? "week"
                : "story";
  const title = {
    stage: (
      <>
        Die Frau in der
        <br />
        letzten Reihe.
      </>
    ),
    mirror: (
      <>
        {first(note?.who || "lea")} sieht
        <br />
        etwas in dir.
      </>
    ),
    work: (
      <>
        Juri hat einen
        <br />
        Termin für dich.
      </>
    ),
    feedback: (
      <>
        {first(pending?.feedback?.by || "lea")} hat
        <br />
        mitgedacht.
      </>
    ),
    jan: (
      <>
        Ihr habt beide
        <br />
        Ja gesagt.
      </>
    ),
    pair: (
      <>
        Zwei haben
        <br />
        sich getroffen.
      </>
    ),
    week: (
      <>
        Was hast du
        <br />
        angestoßen?
      </>
    ),
    story: (
      <>
        Was aus einer
        <br />
        Frage wurde.
      </>
    ),
  };
  const next = {
    stage: "Nach der Probe",
    mirror: "Fremdbild lesen",
    work: "Juris Antwort",
    feedback: "Antwort ansehen",
    jan: "Jan kennenlernen",
    pair: "Was daraus wurde",
    week: "Dein Rückblick",
    story: "Michael erzählt",
  };
  const act = () => {
    if (focus === "stage") open("together", stage.id);
    if (focus === "mirror") open("feedback", note.id);
    if (focus === "feedback") go("post", pending.id);
    if (focus === "work" || focus === "jan") {
      edit((d) => (d.seen[focus] = true));
      go("gespraeche", focus === "work" ? "juri" : "jan");
    }
    if (focus === "pair")
      open(
        "pair",
        s.pairs.find(
          (p) => p.news && !p.performed && !s.read.includes("pair" + p.id),
        ).id,
      );
    if (focus === "week") go("karte");
    if (focus === "story") open("result", "michael");
  };
  return (
    <>
      {!s.day ? (
        <Hero
          title={
            s.session?.done ? (
              <>
                Was sehen andere
                <br />
                in dir?
              </>
            ) : s.session ? (
              <>
                Wo waren wir
                <br />
                stehen geblieben?
              </>
            ) : null
          }
          button={
            s.session?.done
              ? "Dein Fremdbild"
              : s.session
                ? "Weiterreden"
                : "Gespräch beginnen"
          }
          action={start}
        />
      ) : (
        <Hero title={title[focus]} button={next[focus]} action={act} />
      )}
      <div className="tabs" aria-label="Ansicht">
        {["Für dich", "Im Kreis", "Was daraus wurde"].map((name) => (
          <button
            key={name}
            onClick={() => choose(name)}
            aria-pressed={name === s.tab}
          >
            {name}
          </button>
        ))}
        {!result && (
          <IB
            n="filter"
            fill={s.filter !== "Alle"}
            label="Stream filtern"
            onClick={() => open("filter")}
          />
        )}
      </div>
      {!result && s.filter !== "Alle" && (
        <B
          className="filterpill"
          variant="sub"
          end="x"
          onClick={() => edit((d) => (d.filter = "Alle"))}
        >
          {s.filter}
        </B>
      )}
      <div className="stack">
        {result ? (
          <>
            <Lea />
            {s.posts
              .filter((p) => p.result && p.audience !== "private")
              .map((p) => (
                <Own p={p} key={p.id} />
              ))}
            {s.pairs
              .filter((p) => p.news)
              .map((p) => (
                <article className="box padded" key={p.id}>
                  <Row
                    title="Aus deiner Vorstellung"
                    icon="nodes"
                    sub={
                      first(p.a) +
                      " und " +
                      first(p.b) +
                      " haben sich getroffen."
                    }
                    go={() => open("pair", p.id)}
                  />
                </article>
              ))}
            {s.day > 0 &&
              stories
                .filter(
                  (p) =>
                    s.day === 2 ||
                    p.id === "michael" ||
                    s.follows.includes(p.id) ||
                    s.chats[p.person],
                )
                .map((p) => <Post key={p.id} p={p} result />)}
            {!s.day && (
              <section className="end">
                <p>Morgen erzählt Michael, wie es bei ihm weiterging.</p>
                <DayJump />
              </section>
            )}
          </>
        ) : (
          <>
            {simple &&
              s.posts
                .filter(
                  (p) =>
                    p.day === s.day &&
                    (p.audience === "circle" || s.tab === "Für dich"),
                )
                .map((p) => <Own key={p.id} p={p} />)}
            {simple && s.tab === "Für dich" && s.day > 0 && (
              <section className="box padded">
                <h2>
                  {s.day === 1
                    ? "Seit deinem letzten Besuch"
                    : "Aus deiner Woche"}
                </h2>
                {highlights.slice(0, 3).map(([k, id, t, u, n, v]) => (
                  <Row
                    key={k}
                    id={id}
                    title={t}
                    sub={u}
                    go={() => {
                      edit((d) => {
                        if (!d.read.includes(k)) d.read.push(k);
                      });
                      if (n === "chat") go("gespraeche", v);
                      else if (n === "post") go("post", v);
                      else open(n, v);
                    }}
                  />
                ))}
              </section>
            )}
            {simple && s.tab === "Für dich" && <Invitations />}
            {simple && s.day > 0 && (
              <>
                <Daily />
                <Section>Aus den letzten Tagen</Section>
                {s.posts
                  .filter(
                    (p) =>
                      p.day < s.day &&
                      (p.audience === "circle" || s.tab === "Für dich"),
                  )
                  .map((p) => (
                    <Own key={p.id} p={p} />
                  ))}
              </>
            )}
            {list.map((p, i) => (
              <React.Fragment key={p.id}>
                {s.tab === "Für dich" && personalized.includes(p.person) && (
                  <div className="reason">
                    <I n="star" size={16} />{" "}
                    {s.follows.includes(p.id)
                      ? "Du folgst dieser Geschichte"
                      : s.chats[p.person]
                        ? "Ihr seid im Gespräch"
                        : s.availability === "Bezahlte Projekte" &&
                            p.id === "michael"
                          ? "Aus der Kreativarbeit"
                          : "Passt zu deinem Gespräch mit Mesh"}
                  </div>
                )}
                <Post p={p} />
                {i === 0 && simple && s.day === 0 && s.tab === "Für dich" && (
                  <>
                    {s.incoming === "new" && (
                      <section className="box padded cream">
                        <By id="katja" detail="Eine persönliche Vorstellung" />
                        <h2>„Da musste ich sofort an dich denken.“</h2>
                        <p>
                          Katja würde dich gern mit jemandem aus Utrecht in
                          Kontakt bringen.
                        </p>
                        <B end="arrow-right" onClick={() => open("intro")}>
                          Was schlägt sie vor?
                        </B>
                      </section>
                    )}
                    <Lea />
                  </>
                )}
                {i === 1 && simple && s.tab === "Für dich" && s.day === 0 && (
                  <>
                    {!s.hidden.includes("hanna") && <Opportunity />}
                    <Table />
                  </>
                )}
                {i === 2 &&
                  simple &&
                  s.tab === "Für dich" &&
                  !s.hidden.includes("work") &&
                  !s.offer &&
                  showHamburg(s) && <OfferCard />}
              </React.Fragment>
            ))}
            {!list.length && (
              <div className="box padded">
                <h2>Noch ganz ruhig.</h2>
                <p>
                  Unter Beiträgen kannst du einer Geschichte folgen. Dann
                  findest du sie hier wieder.
                </p>
                <B
                  variant="line"
                  onClick={() => edit((d) => (d.filter = "Alle"))}
                >
                  Alle Beiträge
                </B>
              </div>
            )}
          </>
        )}
        {!result && (
          <section className="end">
            <I n="leaf" size={26} />
            <h3>Das war’s für heute.</h3>
            <p>Ist dir beim Lesen jemand eingefallen?</p>
            <div className="actions">
              <B variant="line" onClick={() => open("compose")}>
                Etwas teilen
              </B>
              <DayJump variant="solid" />
            </div>
          </section>
        )}
      </div>
    </>
  );
}
function Opportunity() {
  const { open } = useHub();
  return (
    <section className="box padded sky">
      <div className="between">
        <By id="hanna" detail="Eine unerwartete Verbindung" />
        <Save id="vienna" />
      </div>
      <h2>Ein Theater in Wien und ein PDF. Was haben die gemeinsam?</h2>
      <B variant="line" end="arrow-right" onClick={() => open("vienna")}>
        Die Verbindung entdecken
      </B>
    </section>
  );
}
function OfferCard() {
  const { open } = useHub();
  return (
    <section className="box padded grass">
      <div className="between">
        <By id="juri" detail="Eine bezahlte Anfrage" />
        <Save id="work" />
      </div>
      <h2>Wofür bezahlen uns unsere Kunden in zwei Jahren?</h2>
      <p>3 Tage · 4.500 € · Hamburg oder remote</p>
      <B end="arrow-right" onClick={() => open("work")}>
        Warum ich?
      </B>
    </section>
  );
}
function Lea() {
  const { go } = useHub();
  return (
    <article className="box padded">
      <By id="lea" detail="Was daraus wurde · Nur für dich" />
      <h2>„Es war die erste Zeile.“</h2>
      <p>
        Vor neun Tagen hast du Lea gefragt, wo die Kinder aufhören zu lesen.
        Heute hat sie sich wieder gemeldet.
      </p>
      <Voice />
      <B
        variant="plain"
        icon="message-circle"
        onClick={() => go("gespraeche", "lea")}
      >
        Lea antworten
      </B>
    </article>
  );
}
export function Post({ p, result = false }) {
  const { s, go, edit, toast, open } = useHub();
  const id = p.id,
    yes = s.likes.includes(id),
    follow = s.follows.includes(id);
  const toggle = (key) => {
    let has = s[key].includes(id);
    edit(
      (d) => (d[key] = has ? d[key].filter((x) => x !== id) : [...d[key], id]),
    );
    toast(
      key === "likes"
        ? has
          ? "Reaktion entfernt"
          : "Nur " + first(id) + " sieht deine Reaktion."
        : has
          ? "Du folgst der Geschichte nicht mehr."
          : "Fortsetzungen erscheinen bei dir zuerst.",
    );
  };
  const canRead =
    s.day === 2 || (s.day === 1 && (id === "michael" || follow || s.chats[id]));
  return (
    <article className="box post">
      <div className="between">
        <By
          id={p.person}
          size="var(--postface)"
          detail={
            people[id][2] +
            " · " +
            (result
              ? "Was daraus wurde"
              : s.day === 0
                ? p.time
                : s.day === 1
                  ? "gestern"
                  : "vor einer Woche")
          }
        />
        <Save id={id} />
      </div>
      {result ? (
        <>
          <p className="quiet">{p.body}</p>
          <Section>Was daraus wurde</Section>
          <p>{p.note}</p>
        </>
      ) : (
        <>
          <p>{p.body}</p>
          {p.art && (
            <div
              className="art"
              role="img"
              aria-label="Auf Michaels Schreibtisch liegen Kampagnenentwürfe in Blau und Orange."
            />
          )}
          {s.day === 0 && id === "mina" && <Art id="mina" />}
          {canRead && (
            <button className="followup" onClick={() => open("result", p.id)}>
              <I n="sprout" />
              Was daraus wurde <I n="arrow-right" size={17} />
            </button>
          )}
        </>
      )}
      <div className="reactions">
        <button
          className={yes ? "marked" : ""}
          aria-pressed={yes}
          onClick={() => toggle("likes")}
        >
          <I n="heart" size={18} fill={yes} />
          Kenne ich
        </button>
        <button onClick={() => go("gespraeche", id)}>
          <I n="message-circle" size={18} />
          {s.chats[id] ? "Zum Gespräch" : "Mitdenken"}
        </button>
        <button onClick={() => open("connect", id)}>
          <I n="nodes" size={19} />
          Ich kenne jemanden
        </button>
        <IB
          n={follow ? "circle-check" : "plus"}
          label={follow ? "Nicht mehr folgen" : "Geschichte folgen"}
          aria-pressed={follow}
          onClick={() => toggle("follows")}
        />
      </div>
    </article>
  );
}
function audienceName(a) {
  return a === "circle"
    ? "Dein Kreis"
    : a === "private"
      ? "Nur für dich"
      : "Privat an " + first(a);
}
function Own({ p, detail = false }) {
  const { s, open, go, edit, toast } = useHub();
  const [write, show] = useState(false),
    [remove, ask] = useState(false);
  const canEdit = p.audience !== "private";
  return (
    <article className="box padded">
      <div className="between">
        <By
          id="david"
          detail={audienceName(p.audience) + " · " + dayWord[p.day]}
        />
        <IB
          n="trash-2"
          label="Beitrag entfernen"
          onClick={() => ask(!remove)}
        />
      </div>
      {remove && (
        <div className="actions">
          <B variant="line" onClick={() => ask(false)}>
            Abbrechen
          </B>
          <B
            onClick={() => {
              edit((d) => (d.posts = d.posts.filter((x) => x.id !== p.id)));
              go("heute");
              toast("Entfernt");
            }}
          >
            Endgültig entfernen
          </B>
        </div>
      )}
      <p className="written">{p.body}</p>
      {p.feedback && (
        <div className="reply">
          <By id={p.feedback.by} size={36} detail="An dich · privat" />
          <p>{p.feedback.body}</p>
          <div className="actions">
            <B variant="line" onClick={() => go("gespraeche", p.feedback.by)}>
              {first(p.feedback.by)} antworten
            </B>
            {p.feedback.by === "katja" &&
              p.kind === "forecast" &&
              s.incoming !== "no" && (
                <B variant="plain" onClick={() => open("intro")}>
                  Katjas Idee
                </B>
              )}
          </div>
        </div>
      )}
      {p.result && (
        <>
          <Section>Was daraus wurde</Section>
          <p className="written">{p.result}</p>
        </>
      )}
      {!detail ? (
        <B variant="plain" end="arrow-right" onClick={() => go("post", p.id)}>
          {p.feedback ? "Weiterdenken" : "Deinen Beitrag ansehen"}
        </B>
      ) : (
        canEdit && (
          <>
            {write ? (
              <TextForm
                label={"Rückblick · " + audienceName(p.audience)}
                placeholder="Was hat sich seitdem verändert?"
                initial={p.result || ""}
                button="Rückblick teilen"
                onSubmit={(val) => {
                  edit(
                    (d) => (d.posts.find((x) => x.id === p.id).result = val),
                  );
                  show(false);
                  toast("Dein Rückblick ist gespeichert.");
                }}
              />
            ) : (
              <B icon="sprout" variant="line" onClick={() => show(true)}>
                {p.result ? "Rückblick ändern" : "Was daraus wurde"}
              </B>
            )}
          </>
        )
      )}
      {detail && p.audience === "private" && (
        <B
          variant="line"
          onClick={() => open("compose", null, { body: p.body, kind: p.kind })}
        >
          Neue Fassung zum Teilen
        </B>
      )}
    </article>
  );
}
export function PostDetail({ id }) {
  const { s, go, open, edit } = useHub();
  const p = s.posts.find((x) => x.id === id);
  const ref = postBy(id);
  React.useEffect(() => {
    if (p?.feedback && !s.seen[id]) edit((d) => (d.seen[id] = true));
  }, [id]);
  if (ref) return <Post p={ref} result />;
  return (
    <div className="stack">
      <B variant="plain" icon="arrow-left" onClick={() => go("heute")}>
        Heute
      </B>
      {p ? (
        <>
          <Own p={p} detail />
          {p.audience !== "private" && !p.feedback && s.day < 2 ? (
            <section className="box padded grass">
              <h2>Gib der Frage eine Nacht.</h2>
              <p>Morgen siehst du, was jemand aus deinem Kreis dazu denkt.</p>
              <DayJump variant="solid" />
            </section>
          ) : p.audience !== "private" && s.day === 2 && !p.feedback ? (
            <Hint ico="info">
              Deine Frage ist im letzten Demotag angekommen. Hier endet die
              Zeitsimulation.
            </Hint>
          ) : null}
          <Row
            icon="user-round"
            title="Wie sehen dich andere?"
            sub="Privates Fremdbild ansehen"
            go={() => go("profil")}
          />
        </>
      ) : (
        <p>Dieser Beitrag wurde entfernt.</p>
      )}
    </div>
  );
}
export function Saved() {
  const { s, go } = useHub();
  return (
    <div className="stack">
      {!s.saved.length ? (
        <div className="box padded">
          <I n="bookmark" size={30} />
          <h2>Für einen ruhigen Moment.</h2>
          <p>
            Merke dir einen Beitrag oder eine Gelegenheit über das Lesezeichen.
            Nur du siehst deine Sammlung.
          </p>
          <B onClick={() => go("heute")}>Zum Stream</B>
        </div>
      ) : (
        s.saved.map((id) =>
          id === "work" ? (
            <OfferCard key={id} />
          ) : id === "vienna" ? (
            <Opportunity key={id} />
          ) : (
            <Post key={id} p={postBy(id)} />
          ),
        )
      )}
    </div>
  );
}
export function Compose({ meta }) {
  const { s, edit, go } = useHub();
  const [aud, set] = useState(meta ? "private" : "circle");
  const send = (body) => {
    let id = tid();
    edit((d) => {
      d.posts.unshift({
        id,
        body,
        kind: meta?.kind || "own",
        audience: aud,
        day: d.day,
      });
      d.filter = "Alle";
      d.tab = "Für dich";
      if (meta?.fromTalk && d.session) d.session.post = id;
    });
    go("post", id);
  };
  return (
    <>
      <h2>{meta ? "Was darf raus?" : "Was möchtest du teilen?"}</h2>
      <p>
        {meta
          ? "Dein Gespräch bleibt privat. Nur der folgende Text geht an die ausgewählten Menschen."
          : "Eine Frage reicht. Auch ein unfertiger Gedanke darf hier stehen."}
      </p>
      <TextForm
        cache={meta ? "draft-" + (meta.kind || "new") : "compose"}
        label="Dein Wortlaut"
        initial={meta?.body || ""}
        placeholder="Ich bin an einer Stelle hängen geblieben …"
        button={
          aud === "private"
            ? "Privat behalten"
            : aud === "circle"
              ? "Im Kreis teilen"
              : "An " + first(aud) + " senden"
        }
        onSubmit={send}
      >
        <label className="select">
          Wer darf das lesen?
          <select value={aud} onChange={(e) => set(e.target.value)}>
            <option value="private">Nur ich</option>
            <option value="circle">Mein Kreis</option>
            {Object.keys(people)
              .filter(
                (id) =>
                  id !== "david" && (id !== "jan" || s.incoming === "met"),
              )
              .map((id) => (
                <option key={id} value={id}>
                  Nur {people[id][1]}
                </option>
              ))}
          </select>
        </label>
        <Hint>
          {aud === "private"
            ? "Das bleibt deine persönliche Notiz."
            : aud === "circle"
              ? "Alle im Demokreis sehen deinen Namen und den Text. Antworten sind privat."
              : "Nur " +
                first(aud) +
                " sieht diese Frage in der Simulation."}{" "}
          Kein Versand an echte Personen.
        </Hint>
      </TextForm>
    </>
  );
}
export function Filter() {
  const { s, edit, close } = useHub();
  return (
    <>
      <h2>Was interessiert dich?</h2>
      <p>Die Auswahl gilt für deinen aktuellen Stream.</p>
      {["Alle", "Arbeit", "Gestaltung", "Neugier", "Folge ich"].map((x) => (
        <Row
          key={x}
          title={x}
          side={<I n={s.filter === x ? "circle-check" : "circle-dashed"} />}
          go={() => {
            edit((d) => (d.filter = x));
            close();
          }}
        />
      ))}
    </>
  );
}
