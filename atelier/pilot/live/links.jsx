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
  modes,
  can,
} from "./base";
import { journeys, introName, introHint } from "./events";
export function Orbit({ large = false }) {
  const { s, open, go, topic } = useMesh();
  const paths = journeys(s).filter((x) =>
    x.ids.every((id) => !s.muted.includes(id)),
  );
  const [index, focus] = useState(0);
  const pick = paths.length ? index % paths.length : 0;
  const trace = paths[pick],
    active = trace?.ids || [];
  const suggestions = s.posts
    .filter((p) => p.topic === topic && topic !== "offen")
    .map((p) => p.person);
  const everyone = Array.from(
    new Set([s.uid, ...suggestions, ...s.members.map((m) => m.id)]),
  ).filter((x) => !s.muted.includes(x));
  const others = everyone.filter((x) => !active.includes(x));
  const ids = trace
    ? [active[0], others[0], active[1], others[1], active[2] || others[2]]
    : everyone.length === 1
      ? [null, null, s.uid]
      : everyone.length === 2
        ? [s.uid, null, others[1]]
        : everyone.length === 3
          ? [others[1], null, s.uid, null, others[2]]
          : [others[1], others[2], s.uid, others[3], others[4]];
  const right = () => focus((pick + 1) % paths.length),
    left = () => focus((pick + paths.length - 1) % paths.length);
  return (
    <>
      {large && (
        <div className="pathbar">
          <Hint>{trace ? "Deine Verbindungen" : "Dein Kreis"}</Hint>
          {paths.length > 1 && (
            <div>
              <IB
                label="Vorherige Verbindung"
                n="arrow-left"
                onClick={left}
                size={19}
              />
              <span>
                {pick + 1} von {paths.length}
              </span>
              <IB
                label="Nächste Verbindung"
                n="arrow-right"
                onClick={right}
                size={19}
              />
            </div>
          )}
        </div>
      )}
      <div
        className={cx(
          "map",
          large && "large",
          trace && "traced",
          everyone.length === 1 && "solo",
        )}
      >
        <svg viewBox="0 0 380 265" aria-hidden="true">
          <g
            fill="none"
            stroke="#528160"
            strokeWidth="1.35"
            opacity={trace ? 0.7 : 1}
          >
            <path d="M49 85C115 12 203 73 222 33Q234 1 207 22C175 45 235 122 313 47C416 118 253 139 224 171S134 254 62 226Q0 198 49 85Z" />
            <path d="M53 88C75 166 157 137 130 116C110 102 89 188 197 132Q270 99 321 215Q324 239 274 243" />
          </g>
          <circle cx="128" cy="43" r="6" fill="#dfa21f" />
          <circle cx="324" cy="128" r="5.6" fill="#ef7b56" />
          <circle cx="161" cy="222" r="6" fill="#dfa21f" />
          <circle cx="274" cy="243" r="6" fill="#adbb98" />
          {trace && (
            <path
              key={pick}
              d={
                "M53 88C75 166 157 137 130 116C110 102 89 188 197 132" +
                (active.length === 3 ? "Q270 99 325 215" : "")
              }
              className="thread"
              pathLength="1"
            />
          )}
        </svg>
        {ids.map((id, i) =>
          id ? (
            <button
              key={id}
              className={cx("node n" + i, active.includes(id) && "inpath")}
              aria-label={name(s, id)}
              onClick={() => (id === s.uid ? go("profil") : open("person", id))}
              title={name(s, id)}
            >
              <Avatar id={id} size="100%" />
              {large && (
                <span>{id === s.uid ? "Du" : short(first(s, id), 9)}</span>
              )}
            </button>
          ) : null,
        )}
      </div>
      {!large ? (
        <button className="subline" onClick={() => go("chancen")}>
          {trace
            ? short(trace.title, 31)
            : s.members.length === 1
              ? "Dein erster Schritt"
              : "Menschen entdecken"}{" "}
          <I n="arrow-right" size={17} />
        </button>
      ) : trace ? (
        <div className="mapstory" aria-live="polite">
          <h2>{trace.title}</h2>
          <p>{trace.story}</p>
          <B
            end="arrow-up-right"
            variant="line"
            onClick={() =>
              trace.route ? go(trace.route) : open(trace.modal, trace.obj)
            }
          >
            {trace.action}
          </B>
        </div>
      ) : (
        <div className="mapstory">
          <h2>
            {s.members.length === 1
              ? "Hier fängt dein Kreis an."
              : "Wer könnte mitdenken?"}
          </h2>
          <p>
            {s.members.length === 1
              ? "Wenn jemand dazukommt, siehst du die Person hier. Aus einer Antwort oder einem Kontakt entsteht die erste Verbindung."
              : "Die Gesichter zeigen einen Ausschnitt aus dem Kreis. Deine eigenen Verbindungen leuchten auf, wenn ihr euch helft oder jemanden vorstellt."}
          </p>
          <B
            variant="line"
            end="arrow-right"
            onClick={() =>
              s.members.length === 1 ? open("compose") : open("members")
            }
          >
            {s.members.length === 1 ? "Eine Frage stellen" : "Alle im Kreis"}
          </B>
        </div>
      )}
    </>
  );
}
export function PairRow({ pair: p }) {
  const { s, open, list } = useMesh();
  return (
    <Row
      id={p.middle ? p.candidate : p.peer || p.via}
      title={introName(s, p)}
      sub={topics[p.topic] + " · " + introHint(p)}
      unread={list.some(
        (e) => e.modal === "pair" && e.obj === p.id && e.unread,
      )}
      click={() => open("pair", p.id)}
    />
  );
}
import { WorkDoor } from "./work";
export function Connections() {
  const { s, go, open, topic, home } = useMesh();
  const own = who(s, s.uid),
    quiet = ["quiet", "think"].includes(own.available);
  const projects = s.posts.filter(
    (p) =>
      p.person !== s.uid &&
      !p.done &&
      !s.muted.includes(p.person) &&
      (p.kind === "opportunity" || (p.kind === "project" && !quiet)),
  );
  const myThemes = new Set(
    s.posts
      .filter((p) => p.person === s.uid && p.topic !== "offen")
      .map((p) => p.topic),
  );
  if (topic !== "offen") myThemes.add(topic);
  const matched = s.posts.filter(
    (p) =>
      !p.done &&
      myThemes.has(p.topic) &&
      p.person !== s.uid &&
      !s.muted.includes(p.person) &&
      !projects.includes(p) &&
      !(p.kind === "project" && quiet),
  );
  const meet = s.pairs.filter((p) => p.status !== "closed");
  return (
    <div className="stack">
      <section className="box padded atlas">
        <Orbit large />
      </section>
      <WorkDoor />
      {meet.length > 0 && (
        <section className="box padded">
          <h2>Deine Vorstellungen</h2>
          {meet.map((p) => (
            <PairRow key={p.id} pair={p} />
          ))}
        </section>
      )}
      <section className="box padded">
        <h2>Was entstehen könnte</h2>
        {projects.length ? (
          projects.map((p) => (
            <Row
              key={p.id}
              id={p.person}
              title={short(p.body, 98)}
              sub={[types[p.kind], p.budget, p.place]
                .filter(Boolean)
                .join(" · ")}
              click={() => go("frage", p.id)}
            />
          ))
        ) : (
          <p>
            {quiet
              ? "Du bekommst gerade keine Vorschläge für bezahlte Projekte."
              : "Wenn jemand im Kreis Mitstreiter sucht oder ein bezahltes Projekt anbietet, findest du es hier."}
          </p>
        )}
        <div className="actions">
          <B
            variant="line"
            icon="plus"
            onClick={() =>
              open(s.ready ? "compose" : "upgrade", null, {
                kind: "opportunity",
              })
            }
          >
            Etwas gemeinsam anfangen
          </B>
        </div>
        <Row
          icon="handshake"
          title="Wofür bist du offen?"
          sub={modes[own.available] || "Privat"}
          click={() => open("editProfile")}
        />
      </section>
      {matched.length > 0 && (
        <section className="box padded grass">
          <h2>Eine Frage für dich?</h2>
          <p>
            Diese Themen hast du selbst gewählt oder in einer Frage
            angesprochen.
          </p>
          {matched.slice(0, 4).map((p) => (
            <Row
              key={p.id}
              id={p.person}
              title={short(p.body, 100)}
              sub={topics[p.topic]}
              click={() => go("frage", p.id)}
            />
          ))}
        </section>
      )}
      <section className="box padded">
        <h2>Menschen aus dem Kreis</h2>
        {s.members
          .filter((m) => m.id !== s.uid && !s.muted.includes(m.id))
          .map((m) => (
            <Row
              key={m.id}
              id={m.id}
              title={m.alias}
              sub={
                m.bio
                  ? short(m.bio, 92)
                  : m.ready
                    ? modes[m.available]
                    : "Im Kreis"
              }
              click={() => open("person", m.id)}
            />
          ))}
        {s.members.length === 1 && (
          <p>
            Noch ist niemand sonst beigetreten. Du kannst im Stream den Anfang
            machen.
          </p>
        )}
        <Row
          icon="sprout"
          title="Dein persönlicher Rückblick"
          sub="Was ist eigentlich daraus geworden?"
          click={() => go("rueckblick")}
        />
      </section>
    </div>
  );
}
export function Person({ id }) {
  const { s, go, open, run, close, enable, confirm } = useMesh();
  const m = who(s, id);
  if (!m) return <p>Diese Person ist nicht mehr im Kreis.</p>;
  const off = s.muted.includes(id);
  const recent = s.posts.filter((p) => p.person === id);
  const connected =
    s.pairs.some((p) => p.peer === id && p.status === "open") ||
    s.messages.some((x) => x.sender === id && x.receiver === s.uid);
  return (
    <>
      <div className="portrait">
        <Avatar id={id} size={102} />
        <h2>{m.alias}</h2>
        {m.ready && <p className="quiet">{modes[m.available]}</p>}
        {m.bio && <p className="quote written">{m.bio}</p>}
        {id === s.uid ? (
          <B onClick={() => go("profil")}>Mein Profil</B>
        ) : (
          !off &&
          m.ready && (
            <div className="actions">
              {(m.available !== "quiet" || connected) && (
                <B
                  icon="message-circle"
                  onClick={() => enable(() => go("gespraeche", id))}
                >
                  Privat schreiben
                </B>
              )}
              {["together", "paid", "role"].includes(m.available) && (
                <B
                  variant="line"
                  icon="handshake"
                  onClick={() => enable(() => open("projectMessage", id))}
                >
                  {m.available === "together"
                    ? "Etwas vorschlagen"
                    : m.available === "role"
                      ? "Rolle anbieten"
                      : "Projekt anfragen"}
                </B>
              )}
              {m.available !== "quiet" && (
                <B
                  variant="line"
                  onClick={() => open("mirror", null, { who: id })}
                >
                  Um Fremdbild bitten
                </B>
              )}
            </div>
          )
        )}
      </div>
      {!off && recent.length > 0 && (
        <>
          <Section>Im Kreis geteilt</Section>
          {recent.map((p) => (
            <Row
              key={p.id}
              icon="feather"
              title={short(p.body, 94)}
              sub={topics[p.topic] + " · " + when(s, p.ts)}
              click={() => go("frage", p.id)}
            />
          ))}
        </>
      )}
      {id !== s.uid && (
        <details className="more">
          <summary>Kontakt und Grenzen</summary>
          <p>
            Wenn du den Kontakt pausierst, bleiben bestehende Beiträge und
            Nachrichten erhalten. Ihr könnt euch keine neuen privaten
            Nachrichten, Anfragen oder Antworten schicken. Im kleinen Kreis kann
            euch der Zusammenhang weiterhin erkennbar machen.
          </p>
          <B
            variant="line"
            onClick={() =>
              run(
                "mute",
                { other: id, on: !off },
                close,
                off ? "Kontakt wieder möglich." : "Kontakt pausiert.",
              )
            }
          >
            {off ? "Kontakt wieder zulassen" : "Kontakt pausieren"}
          </B>
          <p>
            Du möchtest etwas melden?{" "}
            <a href="mailto:mail@davidwegener.de">David kontaktieren</a>
          </p>
        </details>
      )}
    </>
  );
}
export function NewIntro({ id }) {
  const { s, run, go, open, close, busy } = useMesh();
  const [choice, pick] = useState(null);
  const p = s.posts.find((p) => p.id === id);
  if (!p || p.done) return <p>Diese Frage ist inzwischen geschlossen.</p>;
  const candidates = s.members.filter(
    (m) =>
      m.id !== p.person &&
      m.id !== s.uid &&
      !s.muted.includes(m.id) &&
      m.available !== "quiet",
  );
  const found = s.pairs.filter((x) => x.middle && x.post === id);
  const old = found.find((x) => x.candidate === choice);
  return (
    <>
      <h2>Wer fällt dir für {first(s, p.person)} ein?</h2>
      {choice && candidates.some((m) => m.id === choice) ? (
        <>
          <div className="duo">
            <Avatar id={p.person} size={76} />
            <I n="nodes" />
            <Avatar id={choice} size={76} />
          </div>
          <h3>
            {name(s, p.person)} und {name(s, choice)}
          </h3>
          <p>
            Nur dein Name und das Thema „{topics[p.topic]}“ stehen in der
            Anfrage. Beide entscheiden unabhängig. Die Frage und eure privaten
            Nachrichten werden nicht mitgeschickt.
          </p>
          <Hint>
            In einem kleinen Kreis können sich Menschen am Thema erkennen. Eine
            einzelne Entscheidung siehst du als vermittelnde Person nicht.
          </Hint>
          <div className="actions">
            <B
              disabled={busy}
              end="arrow-right"
              onClick={() =>
                old
                  ? open("pair", old.id)
                  : run(
                      "introduce",
                      { id, other: choice },
                      (r) => {
                        if (r.id) open("pair", r.id);
                        else go("chancen");
                      },
                      "Beide wurden im Kreis gefragt.",
                    )
              }
            >
              {old ? "Vorstellung ansehen" : "Beide getrennt fragen"}
            </B>
            <B variant="plain" onClick={() => pick(null)}>
              Andere Person
            </B>
          </div>
        </>
      ) : (
        <>
          <p>
            {candidates.length
              ? "Wähle jemanden aus dem Kreis. Den Kontakt stellen wir erst nach zwei Zusagen her."
              : "Dafür braucht es eine dritte Person im Kreis. Du kannst der Frage folgen, bis jemand dazukommt."}
          </p>
          {candidates.map((m) => (
            <Row
              key={m.id}
              id={m.id}
              title={m.alias}
              sub={
                found.some((x) => x.candidate === m.id)
                  ? "Schon vorgeschlagen"
                  : short(m.bio || modes[m.available], 100)
              }
              click={() => pick(m.id)}
            />
          ))}
          {!candidates.length && (
            <B
              onClick={() =>
                p.watching
                  ? close()
                  : run("follow", { id }, close, "Du folgst dieser Geschichte.")
              }
            >
              {p.watching ? "Zurück" : "Geschichte folgen"}
            </B>
          )}
        </>
      )}
    </>
  );
}
export function Intro({ id }) {
  const { s, run, go, open, close, enable, confirm, busy } = useMesh();
  const p = s.pairs.find((x) => x.id === id);
  if (!p) return <p>Diese Vorstellung ist nicht mehr verfügbar.</p>;
  const middle = p.middle,
    both = p.status === "open",
    closed = p.status === "closed";
  const triple = both && [p.via, p.author, p.candidate].every((x) => can(s, x));
  const no = () => run("no", { id }, close, "Die Vorstellung ist beendet.");
  return (
    <>
      {middle || both ? (
        <div className="duo">
          <Avatar id={p.author} size={76} />
          <I n="nodes" />
          <Avatar id={p.candidate} size={76} />
        </div>
      ) : (
        <By id={p.via} plain detail="Möchte dich vorstellen" />
      )}
      <h2>
        {closed
          ? "Diese Vorstellung ist beendet."
          : both
            ? middle
              ? "Aus deiner Idee wurde ein Kontakt."
              : "Ihr habt beide Ja gesagt."
            : middle
              ? "Zwei Menschen, zwei Entscheidungen."
              : p.status === "waiting"
                ? "Deine Zusage steht."
                : "Möchtest du die Person kennenlernen?"}
      </h2>
      <p className="terms">{topics[p.topic]}</p>
      {closed ? (
        <>
          <p>
            Wer sich wie entschieden hat, bleibt privat. Es wird kein Kontakt
            vermittelt.
          </p>
          <B onClick={close}>Zurück zum Kreis</B>
        </>
      ) : both ? (
        <>
          {middle ? (
            <p>
              Du hast {name(s, p.author)} und {name(s, p.candidate)} miteinander
              verbunden. Ihr direkter Austausch bleibt zwischen den beiden.
            </p>
          ) : (
            <>
              <By id={p.peer} detail={"Über " + name(s, p.via)} />
              {p.contact && (
                <p className="written">
                  Freigegebener Kontaktweg · {p.contact}
                </p>
              )}
              {can(s, p.peer) ? (
                <div className="actions">
                  <B
                    icon="message-circle"
                    onClick={() => enable(() => go("gespraeche", p.peer))}
                  >
                    Unter vier Augen schreiben
                  </B>
                </div>
              ) : (
                <p>
                  Das persönliche Gespräch wird möglich, sobald ihr beide die
                  neuen Funktionen aktiviert habt.
                </p>
              )}
            </>
          )}
          {triple && (
            <>
              <Section>Wenn ihr möchtet</Section>
              <p>
                Ihr könnt auch{" "}
                {middle
                  ? "zu dritt besprechen, was daraus wird."
                  : first(s, p.via) +
                    " erzählen, was daraus wird. Nur was ihr ausdrücklich zu dritt schreibt, sehen alle drei."}
              </p>
              <B variant="line" icon="users" onClick={() => go("gruppe", p.id)}>
                Zu dritt schreiben
              </B>
            </>
          )}
          {middle ? (
            <Row
              icon="sprout"
              title="Was du angestoßen hast"
              click={() => go("rueckblick")}
            />
          ) : (
            <details className="more">
              <summary>Kontaktfreigabe beenden</summary>
              <p>
                Die Vorstellung wird geschlossen. Der Austausch zu dritt wird
                gelöscht. Bestehende Direktnachrichten und kopierte Angaben
                bleiben erhalten. Privatnachrichten kannst du im Profil der
                Person pausieren.
              </p>
              <B
                variant="line"
                onClick={() =>
                  confirm(
                    "Vorstellung beenden?",
                    "Der gemeinsame Austausch zu dritt wird für alle drei gelöscht.",
                    "Freigabe beenden",
                    () =>
                      run("closeIntro", { id }, close, "Vorstellung beendet."),
                  )
                }
              >
                Freigabe beenden
              </B>
            </details>
          )}
        </>
      ) : middle ? (
        <>
          <p>
            Du hast {name(s, p.author)} und {name(s, p.candidate)} getrennt
            gefragt. Sobald beide zustimmen, erfährst du es hier. Einzelne
            Antworten bleiben vertraulich.
          </p>
          <B onClick={close}>Alles klar</B>
        </>
      ) : (
        <>
          <p>
            {name(s, p.via)} denkt, dass du und eine andere Person im Kreis
            etwas zum Thema „{topics[p.topic]}“ miteinander anfangen könntet.
          </p>
          <Hint>
            Erst nach beiden Zusagen seht ihr bei dieser Vorstellung eure Namen.
            Ihr könnt euch in Mesh schreiben. Keine E-Mail-Adresse wird
            weitergegeben. In einem kleinen Kreis lässt sich manchmal erraten,
            wer gemeint ist.
          </Hint>
          {p.status === "ask" ? (
            <div className="actions">
              <B
                disabled={busy}
                onClick={() => enable(() => run("yes", { id, inApp: true }))}
              >
                Ja, gerne
              </B>
              <B variant="line" disabled={busy} onClick={no}>
                Lieber nicht
              </B>
            </div>
          ) : (
            <>
              <p>
                Solange die andere Antwort aussteht, kannst du deine Zusage
                zurücknehmen.
              </p>
              <B variant="line" onClick={no}>
                Zusage zurückziehen
              </B>
            </>
          )}
        </>
      )}
    </>
  );
}

export function ProjectMessage({ id }) {
  const { s, drafts, run, go, busy, close } = useMesh();
  const peer = who(s, id);
  const cache = "project-invite-" + id;
  const [v, set] = useState(
      () => drafts.current[cache] || { why: "", plan: "", terms: "" },
    ),
    [review, R] = useState(false);
  if (!can(s, id) || !["paid", "role", "together"].includes(peer.available))
    return <p>Diese Person ist gerade nicht für ein Vorhaben offen.</p>;
  const team = peer.available === "together",
    role = peer.available === "role";
  const subject = team
    ? "Etwas gemeinsam anfangen"
    : role
      ? "Eine Rolle im Team"
      : "Anfrage für ein bezahltes Projekt";
  const update = (k, txt) => {
    const copy = { ...v, [k]: txt };
    set(copy);
    drafts.current[cache] = copy;
  };
  const body = [subject, v.why.trim(), v.plan.trim(), v.terms.trim()].join(
    "\n\n",
  );
  const ok = v.why.trim() && v.plan.trim() && v.terms.trim() && !busy;
  return (
    <>
      <By id={id} plain detail={modes[peer.available]} />
      {review ? (
        <>
          <h2>Deine Nachricht an {first(s, id)}</h2>
          <div className="preview">
            <p className="written">{body}</p>
          </div>
          <Hint>
            Das landet nur in eurem persönlichen Gespräch. Es wird nichts im
            Stream veröffentlicht.
          </Hint>
          <div className="actions">
            <B
              end="arrow-right"
              disabled={!ok}
              onClick={() =>
                run(
                  "message",
                  { other: id, body, proposal: peer.available },
                  () => {
                    delete drafts.current[cache];
                    go("gespraeche", id);
                  },
                )
              }
            >
              Privat senden
            </B>
            <B variant="plain" onClick={() => R(false)}>
              Ändern
            </B>
          </div>
        </>
      ) : (
        <>
          <h2>{subject}</h2>
          <label className="field">
            Warum gerade {first(s, id)}?
            <textarea
              rows={2}
              placeholder="Als du neulich …"
              value={v.why}
              maxLength={240}
              onChange={(e) => update("why", e.target.value)}
            />
          </label>
          <label className="field">
            Was möchtest du vorschlagen?
            <textarea
              rows={3}
              placeholder="Ich würde gern mit dir …"
              value={v.plan}
              maxLength={450}
              onChange={(e) => update("plan", e.target.value)}
            />
          </label>
          <label className="field">
            {team
              ? "Wann und wo?"
              : role
                ? "Umfang und Gehaltsrahmen"
                : "Zeitraum und Honorar"}
            <input
              value={v.terms}
              maxLength={120}
              onChange={(e) => update("terms", e.target.value)}
            />
          </label>
          <div className="actions">
            <B end="arrow-right" disabled={!ok} onClick={() => R(true)}>
              Nachricht prüfen
            </B>
            <B
              variant="plain"
              onClick={() => {
                delete drafts.current[cache];
                close();
              }}
            >
              Verwerfen
            </B>
          </div>
        </>
      )}
    </>
  );
}
