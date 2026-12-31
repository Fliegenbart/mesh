import React, { useState, useEffect, useRef } from "react";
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
  can,
  prompts,
} from "./base";
import { PairRow } from "./links";
import { threadId } from "./events";
export function MirrorRow({ item: r }) {
  const { s, open, unread } = useMesh();
  const own = r.asker === s.uid,
    other = own ? r.witness : r.asker;
  const title = r.closed
    ? "Abgeschlossene Anfrage"
    : r.answer
      ? own
        ? first(s, other) + " hat dir geantwortet."
        : "Deine Antwort an " + first(s, other)
      : own
        ? "Du hast " + first(s, other) + " gefragt."
        : first(s, other) + " bittet dich um ein Fremdbild.";
  return (
    <Row
      id={other}
      unread={unread.some((e) => e.modal === "mirror" && e.obj === r.id)}
      title={title}
      sub={prompts[r.question - 1]}
      click={() => open("mirror", r.id)}
    />
  );
}
import { status } from "./case";
export function Inbox() {
  const { s, go, open, unread, enable, thought } = useMesh();
  const active = s.pairs.filter((p) => p.status !== "closed");
  const list = new Map();
  for (const m of s.messages) list.set(threadId(s, m), m);
  const convs = [...list]
    .reverse()
    .filter(([k, m]) => m.room || !s.muted.includes(Number(k.split("/")[1])));
  const replies = s.posts.filter((p) =>
    s.replies.some((r) => r.post === p.id && !s.muted.includes(r.person)),
  );
  const requests = s.mirrors.filter(
    (x) => !x.closed && !x.updated && x.witness === s.uid,
  );
  return (
    <div className="stack">
      <section className="box padded grass">
        <div className="between">
          <div className="meshlabel">
            <I n="star" />
            Mesh
          </div>
          <Hint>Nur für dich</Hint>
        </div>
        <h2>
          {thought
            ? "Wo waren wir stehen geblieben?"
            : "Was beschäftigt dich gerade?"}
        </h2>
        <B end="arrow-up-right" onClick={() => go("reden")}>
          {thought ? "Weiterreden" : "Gespräch beginnen"}
        </B>
      </section>
      {s.work?.grants?.some((g) => g.reply) && (
        <section className="box padded">
          <h2>Mit Teams im Austausch</h2>
          {s.work.grants
            .filter((g) => g.reply)
            .map((g) => {
              const t = s.work.tasks.find((t) => t.id === g.task);
              return (
                t && (
                  <Row
                    key={g.id}
                    icon="briefcase-business"
                    title={t.org + " · " + status(g)}
                    sub={short(t.title, 98)}
                    unread={unread.some((e) => e.route === "kontakt/" + g.id)}
                    click={() => go("kontakt", g.id)}
                  />
                )
              );
            })}
        </section>
      )}
      {(requests.length > 0 || active.length > 0) && (
        <section className="box padded">
          <h2>Jemand hat an dich gedacht.</h2>
          {active.map((p) => (
            <PairRow key={p.id} pair={p} />
          ))}
          {requests.map((r) => (
            <MirrorRow key={r.id} item={r} />
          ))}
        </section>
      )}
      <section className="box padded">
        <h2>Deine Gespräche</h2>
        {!convs.length && (
          <p>Du kannst jemandem aus deinem Kreis persönlich schreiben.</p>
        )}
        {convs.map(([k, m]) => {
          const id = Number(k.split("/")[1]);
          const intro = m.room ? s.pairs.find((x) => x.id === m.room) : null;
          const others = intro
            ? [intro.author, intro.via, intro.candidate].filter(
                (i) => i !== s.uid,
              )
            : [id];
          return (
            <Row
              key={k}
              id={others[0]}
              title={
                others.map((i) => name(s, i)).join(" und ") +
                (m.room ? " · zu dritt" : "")
              }
              unread={unread.some((e) => e.route === k)}
              sub={(m.sender === s.uid ? "Du · " : "") + short(m.body, 86)}
              click={() => go(k)}
            />
          );
        })}
        <B
          variant="line"
          icon="message-circle"
          onClick={() => enable(() => open("members"))}
        >
          Jemandem schreiben
        </B>
      </section>
      {replies.length > 0 && (
        <section className="box padded">
          <h2>Antworten auf Fragen</h2>
          {replies.map((p) => (
            <Row
              key={p.id}
              id={
                p.person === s.uid
                  ? s.replies.find((r) => r.post === p.id).person
                  : p.person
              }
              title={short(p.body, 98)}
              sub={
                p.person === s.uid
                  ? "Antworten nur für dich"
                  : "Deine Antwort an " + first(s, p.person)
              }
              unread={unread.some((e) => e.route === "frage/" + p.id)}
              click={() => go("frage", p.id)}
            />
          ))}
        </section>
      )}
      {s.pairs.some((x) => x.status === "closed") && (
        <details className="box padded">
          <summary>Beendete Vorstellungen</summary>
          {s.pairs
            .filter((x) => x.status === "closed")
            .map((p) => (
              <PairRow key={p.id} pair={p} />
            ))}
        </details>
      )}
    </div>
  );
}
export function Chat({ id, room }) {
  const { s, go, run, confirm, close, open, refresh, enable } = useMesh();
  const p = room
      ? s.pairs.find((p) => p.id === id && p.status === "open")
      : null,
    member = !room ? who(s, id) : null;
  const ids = p
    ? [p.author, p.via, p.candidate].filter((v) => v !== s.uid)
    : member
      ? [id]
      : [];
  const tail = useRef(),
    mine = useRef(0);
  const letters = s.messages.filter((m) =>
    room ? m.room === id : !m.room && (m.sender === id || m.receiver === id),
  );
  useEffect(() => {
    const last = letters.at(-1);
    if (
      last &&
      (!mine.current ||
        last.sender === s.uid ||
        tail.current?.getBoundingClientRect()?.top < window.innerHeight + 130)
    )
      tail.current?.scrollIntoView({ block: "end" });
    mine.current = last?.id || 0;
  }, [letters.at(-1)?.id]);
  if (!ids.length || (!room && id === s.uid))
    return (
      <Blank
        title="Kein Gespräch verfügbar."
        button={<B onClick={() => go("gespraeche")}>Zu deinen Gesprächen</B>}
      >
        Diese Person oder Vorstellung ist hier nicht mehr verfügbar.
      </Blank>
    );
  const active = ids.every((i) => can(s, i));
  const prev = s.pairs.find((x) => x.peer === id && x.status === "open");
  const isQuiet =
    member?.available === "quiet" &&
    !prev &&
    !letters.some((m) => m.sender === id);
  return (
    <div className="stack">
      <section className="box padded talkbody">
        <div className="trail">
          <IB
            n="arrow-left"
            label="Alle Gespräche"
            onClick={() => go("gespraeche")}
          />
          {room ? (
            <button className="faces" onClick={() => open("pair", id)}>
              {ids.map((i) => (
                <Avatar key={i} id={i} size={44} />
              ))}
              <b>{ids.map((i) => first(s, i)).join(" und ")}</b>
            </button>
          ) : (
            <By id={id} detail="Unter vier Augen" />
          )}
        </div>
        <Hint ico={room ? "users" : "lock"}>
          {room
            ? "Hier lesen nur du, " +
              ids.map((i) => name(s, i)).join(" und ") +
              " mit. Eure privaten Gespräche bleiben getrennt."
            : "Nur du und " + name(s, id) + " lesen dieses Gespräch im Kreis."}
        </Hint>
        {room && <Section>{topics[p.topic]}</Section>}
        {!letters.length && (
          <p className="quiet">
            {room
              ? "Was ist aus der Vorstellung geworden? Oder wer sollte beim nächsten Mal dabei sein?"
              : prev
                ? "Ihr habt beide zugestimmt. Vielleicht fangt ihr mit der Frage an, die euch zusammengebracht hat."
                : "Ein paar eigene Worte reichen für den Anfang."}
          </p>
        )}
        <div aria-label="Nachrichten" aria-live="polite">
          {letters.map((m) => (
            <div
              key={m.id}
              className={cx("message", m.sender === s.uid && "me")}
            >
              <small>
                {m.sender === s.uid ? "Du" : name(s, m.sender)} ·{" "}
                {when(s, m.ts)}
              </small>
              <p className="written">{m.body}</p>
              {m.sender === s.uid && (
                <button
                  className="delmsg"
                  onClick={() =>
                    confirm(
                      "Nachricht löschen?",
                      "Die Nachricht wird für alle Beteiligten entfernt. Andere können sie schon gelesen oder kopiert haben.",
                      "Nachricht löschen",
                      () =>
                        run(
                          "erase",
                          { id: m.id },
                          close,
                          "Nachricht entfernt.",
                        ),
                    )
                  }
                >
                  Entfernen
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="talkentry" ref={tail}>
          {active && !isQuiet && s.ready ? (
            <Write
              mini
              cache={room ? "room" + id : "chat" + id}
              limit={1000}
              button={room ? "An beide senden" : "Nachricht senden"}
              placeholder={
                room
                  ? "An beide schreiben …"
                  : "An " + first(s, id) + " schreiben …"
              }
              submit={(body) =>
                run("message", room ? { room: id, body } : { other: id, body })
              }
            />
          ) : !s.ready ? (
            <B onClick={() => open("upgrade")}>
              Persönliche Gespräche aktivieren
            </B>
          ) : (
            <p>
              Dieses Gespräch ist gerade pausiert oder noch nicht für alle
              aktiviert.
            </p>
          )}
        </div>
        <div className="actions">
          <B variant="plain" icon="rotate-ccw" onClick={() => refresh(true)}>
            Aktualisieren
          </B>
          {room ? (
            <B variant="plain" onClick={() => open("pair", p.id)}>
              Zur Vorstellung
            </B>
          ) : (
            <B variant="plain" onClick={() => open("person", id)}>
              Zur Person
            </B>
          )}
        </div>
      </section>
      {!room && prev && (
        <section className="box padded">
          <Row
            icon="users"
            title="Eure Vorstellung"
            sub={"Vermittelt von " + name(s, prev.via)}
            click={() => open("pair", prev.id)}
          />
        </section>
      )}
    </div>
  );
}
export function Mirror({ id, meta }) {
  const { s, run, go, open, close, confirm, busy } = useMesh();
  const [chosen, C] = useState(meta?.who || null),
    [question, Q] = useState(1);
  const r = s.mirrors.find((x) => x.id === id);
  if (id && !r) return <p>Diese Rückmeldung ist nicht mehr verfügbar.</p>;
  if (r) {
    const own = r.asker === s.uid,
      peer = own ? r.witness : r.asker;
    const withdraw = () =>
      confirm(
        "Rückmeldung entfernen?",
        "Die Bitte und ihre Antwort werden bei euch beiden gelöscht. Ein selbst formulierter Profiltext bleibt davon unberührt.",
        "Entfernen",
        () =>
          run(
            "withdraw",
            { id: r.id },
            close,
            "Die Rückmeldung wurde entfernt.",
          ),
      );
    return (
      <>
        <By
          id={peer}
          detail={own ? "Deine Bitte" : "Persönliche Frage an dich"}
        />
        <h2>{prompts[r.question - 1]}</h2>
        {r.closed ? (
          <p>
            Diese Bitte ist abgeschlossen. Es wurde keine Rückmeldung geteilt.
          </p>
        ) : r.answer ? (
          <>
            <blockquote>„{r.answer}“</blockquote>
            <Hint>
              Das bleibt zwischen euch beiden. Mesh übernimmt keine Zitate in
              ein sichtbares Profil.
            </Hint>
            {own && (
              <B end="arrow-right" onClick={() => go("profil")}>
                Im Fremdbild ansehen
              </B>
            )}
          </>
        ) : own ? (
          <p>
            Wenn {first(s, peer)} antwortet, liest du es hier und in deinem
            privaten Fremdbild.
          </p>
        ) : (
          <>
            <p>
              Erinnerst du dich an einen Moment, in dem dir etwas aufgefallen
              ist? Eine konkrete Situation reicht.
            </p>
            <Write
              cache={"feedback" + r.id}
              label={"Nur für " + name(s, peer)}
              limit={800}
              button="Privat antworten"
              placeholder="Ich erinnere mich an …"
              submit={(body) =>
                run(
                  "reflect",
                  { id: r.id, body },
                  close,
                  "Deine Rückmeldung ist angekommen.",
                )
              }
              after={
                <B
                  variant="plain"
                  disabled={busy}
                  onClick={() =>
                    run(
                      "reflect",
                      { id: r.id, skip: true },
                      close,
                      "Anfrage beendet.",
                    )
                  }
                >
                  Lieber nicht
                </B>
              }
            >
              <Hint>
                Nur ihr beide seht die Rückmeldung. Du kannst sie später
                entfernen.
              </Hint>
            </Write>
          </>
        )}
        {(own || !!r.updated) && (
          <div className="actions">
            <B variant="plain" onClick={withdraw}>
              {!r.updated ? "Bitte zurückziehen" : "Rückmeldung entfernen"}
            </B>
          </div>
        )}
      </>
    );
  }
  const peers = s.members.filter(
    (m) => m.id !== s.uid && can(s, m.id) && m.available !== "quiet",
  );
  const target = peers.find((m) => m.id === chosen);
  const pending =
    target &&
    s.mirrors.find(
      (x) => x.asker === s.uid && x.witness === target.id && !x.updated,
    );
  return (
    <>
      <h2>Wessen Blick fehlt dir?</h2>
      {!target ? (
        <>
          <p>
            Frag einen Menschen, der dich bei etwas Konkretem erlebt hat. Du
            entscheidest später, was du aus seiner Antwort machst.
          </p>
          {peers.length ? (
            peers.map((m) => (
              <Row
                key={m.id}
                id={m.id}
                title={m.alias}
                sub={short(m.bio, 70)}
                click={() => C(m.id)}
              />
            ))
          ) : (
            <Hint ico="users">
              Sobald jemand aus dem Kreis persönliche Rückmeldungen aktiviert
              hat, kannst du diese Person hier fragen.
            </Hint>
          )}
        </>
      ) : (
        <>
          <By id={target.id} plain />
          {pending ? (
            <Row
              icon="clock-3"
              title="Deine Frage ist schon unterwegs."
              click={() => open("mirror", pending.id)}
            />
          ) : (
            <>
              <Section>Was willst du wissen?</Section>
              {prompts.map((q, i) => (
                <Row
                  key={q}
                  title={q}
                  side={
                    <I
                      n={question === i + 1 ? "circle-check" : "circle-dashed"}
                    />
                  }
                  click={() => Q(i + 1)}
                />
              ))}
              <Hint>
                Nur {target.alias} sieht die Bitte und deinen Namen. Es wird
                keine Nachricht außerhalb von Mesh verschickt.
              </Hint>
              <B
                disabled={busy}
                end="arrow-right"
                onClick={() =>
                  run(
                    "mirror",
                    { other: target.id, question },
                    close,
                    "Die Bitte liegt in " + first(s, target.id) + "s Postfach.",
                  )
                }
              >
                {first(s, target.id)} fragen
              </B>
            </>
          )}
          <div className="actions">
            <B variant="plain" onClick={() => C(null)}>
              Andere Person
            </B>
          </div>
        </>
      )}
    </>
  );
}
