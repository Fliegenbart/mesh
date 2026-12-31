import React, { useState } from "react";
import { useMesh, B, I, Hint, Write, Blank, Row, short, when } from "./base";
import { Case, Card, Back, Field, End, date, labels, status } from "./case";

function Invite({ t, g }) {
  const { busy, run } = useMesh();
  const [basis, select] = useState(""),
    [criterion, pick] = useState(""),
    [text, change] = useState("");
  return (
    <section className="box padded invite-card">
      <h2>Woran würdest du anknüpfen?</h2>
      <p>
        {g.card.kind === "idea"
          ? "Ein erster Gedanke sagt noch nichts darüber, was jemand bereits getan hat."
          : "Das ist eine persönliche Schilderung. Was lässt sich daran beobachten, was bleibt offen?"}{" "}
        Wähle eine konkrete Passage aus.
      </p>
      <Card card={g.card} basis={basis} select={select} />
      <h3>Welcher eurer drei Punkte passt dazu?</h3>
      <div className="criterion-list">
        {t.criteria.map((c) => (
          <button
            type="button"
            aria-pressed={criterion === c}
            key={c}
            onClick={() => pick(c)}
          >
            <I
              n={criterion === c ? "circle-check" : "circle-dashed"}
              size={20}
            />
            {c}
          </button>
        ))}
      </div>
      <Field
        label="Deine Einladung zum Gespräch"
        value={text}
        update={change}
        lines={4}
        placeholder="Du schreibst … Das ist bei uns wichtig, weil … Was ich dich gern fragen würde …"
      >
        {g.card.fields.question
          ? "Beantworte zuerst die Gegenfrage. Sag dann, welche Frage du noch hast."
          : "Erkläre die Verbindung und stell eine konkrete Rückfrage."}
      </Field>
      <Hint>
        Du teilst die markierte Passage, den gewählten Punkt und deine Einladung
        mit dieser Person. Erst wenn sie zustimmt, öffnet sich ein Gespräch.
      </Hint>
      <div className="actions">
        <B
          disabled={busy || !criterion || !basis || !text.trim()}
          onClick={() =>
            run(
              "teamInvite",
              { id: g.id, basis, criterion, text },
              () => window.scrollTo(0, 0),
              "Einladung gesendet.",
            )
          }
          end="arrow-right"
        >
          Gespräch anbieten
        </B>
      </div>
    </section>
  );
}
function Answer({ t, g, team }) {
  const { busy, run } = useMesh(),
    [alias, edit] = useState("");
  return (
    <section className="box padded grass work-response">
      <span className="meshlabel">
        <I n="handshake" />
        {team ? "Deine Einladung" : t.person + " von " + t.org}
      </span>
      <h2>
        {team
          ? "Hier habt ihr etwas gemeinsam."
          : t.org + " würde gern mit dir sprechen."}
      </h2>
      <small>{labels[g.reply.basis]}</small>
      <blockquote className="written">
        {g.card.fields[g.reply.basis]}
      </blockquote>
      <b>{g.reply.criterion}</b>
      <p className="written">{g.reply.text}</p>
      {team ? (
        <>
          <Hint>
            Die Person entscheidet selbst, ob sie antwortet. Du erfährst nichts
            über einen Besuch auf dieser Seite.
          </Hint>
          <B
            variant="line"
            disabled={busy}
            onClick={() =>
              run(
                "teamCancel",
                { id: g.id },
                null,
                "Die Einladung wurde zurückgezogen.",
              )
            }
          >
            Einladung zurückziehen
          </B>
        </>
      ) : (
        <>
          <Field
            label="So darf mich dieses Team nennen"
            value={alias}
            update={edit}
            lines={1}
            placeholder="Ein Kürzel reicht"
            limit={30}
          />
          <Hint>
            Mit deiner Zusage teilst du nur dieses Kürzel. Anschließend könnt
            ihr bis {date(g.until)} schreiben. Dein Profil und dein Kreis
            bleiben privat.
          </Hint>
          <div className="actions">
            <B
              disabled={busy || !alias.trim()}
              onClick={() =>
                run(
                  "workAccept",
                  { id: g.id, alias, revision: g.revision, confirmed: true },
                  () => window.scrollTo(0, 0),
                  "Ihr könnt jetzt miteinander schreiben.",
                )
              }
            >
              Ja, Gespräch öffnen
            </B>
          </div>
        </>
      )}
    </section>
  );
}
function Pair({ t, g, team }) {
  const { s, run } = useMesh();
  return (
    <section className="box padded pair-chat">
      <div className="meshlabel">
        <I n="lock" />
        Ihr beide · bis {date(g.until)}
      </div>
      <h2>
        {g.alias} und {t.person}
      </h2>
      <div className="chat-log" role="log" aria-label="Nachrichten">
        <div className={team ? "from-me" : ""}>
          <b>
            {t.person} · {t.org}
          </b>
          <p className="written">{g.reply.text}</p>
        </div>
        {g.messages.map((m, i) => (
          <div key={i} className={m.team === team ? "from-me" : ""}>
            <b>{m.team ? t.person : g.alias}</b> <small>{when(s, m.ts)}</small>
            <p className="written">{m.body}</p>
          </div>
        ))}
      </div>
      <Write
        label="Deine Nachricht"
        placeholder="Was möchtest du wissen?"
        cache={"work-msg-" + g.id}
        button="Nachricht senden"
        submit={(body) => run(team ? "teamSay" : "workSay", { id: g.id, body })}
      />
      <Hint>
        Wenn ihr nach Ablauf in Kontakt bleiben möchtet, vereinbart hier, wie
        ihr euch wiederfindet.
      </Hint>
    </section>
  );
}
function Offer({ g }) {
  const { run, busy } = useMesh();
  const [change, set] = useState(""),
    [own, mine] = useState("");
  return (
    <section className="box padded cream">
      <h2>Und wenn sich etwas ändert?</h2>
      <p>
        Dreh an einer Bedingung im Fall. Was würdest du jetzt selbst tun? Du
        hältst deine Antwort fest, bevor die andere Person sich entscheidet.
      </p>
      <details className="offer-detail">
        <summary>Eine neue Information anbieten</summary>
        <Field
          label="Was hat sich geändert?"
          value={change}
          update={set}
          placeholder="Auf einmal kommt ein Anruf …"
        />
        <Field
          label="Was würdet ihr jetzt tun?"
          value={own}
          update={mine}
          placeholder="Wir würden …, weil … Unklar bleibt …"
        />
        <Hint>
          Einmal geteilt ist eure Antwort fest. Die Person kann sie auch einfach
          lesen. Dafür gibt es keine Lesebestätigung.
        </Hint>
        <div className="actions">
          <B
            disabled={busy || !own.trim() || !change.trim()}
            onClick={() =>
              run(
                "teamOffer",
                { id: g.id, change, team: own },
                null,
                "Beide Texte sind festgehalten.",
              )
            }
          >
            Neue Runde anbieten
          </B>
        </div>
      </details>
    </section>
  );
}
function Mirror({ g }) {
  const { run, busy } = useMesh();
  const [seen, set] = useState(""),
    [open, question] = useState("");
  return (
    <div className="mirror-team">
      <h3>Gib etwas zurück</h3>
      <Field
        label="Was ist dir aufgefallen?"
        value={seen}
        update={set}
        placeholder="Wir hatten nur den Fahrplan vor uns. Du hast den Spielplan danebengelegt."
      >
        Benenne, was die Person konkret in Betracht gezogen hat.
      </Field>
      <Field
        label="Was bleibt für dich offen?"
        value={open}
        update={question}
        placeholder="Wie würdest du herausfinden, ob …?"
      />
      <Hint>
        Die Person darf beide Sätze mit dem Namen deines Teams privat speichern.
        Diese Kopie kann auch nach Ende des Gesprächs erhalten bleiben. Bitte
        lass persönliche Daten weg.
      </Hint>
      <div className="actions">
        <B
          disabled={busy || !seen.trim() || !open.trim()}
          onClick={() =>
            run(
              "teamMirror",
              { id: g.id, seen, open, confirmed: true },
              null,
              "Deine Rückmeldung wurde geteilt.",
            )
          }
        >
          Rückmeldung teilen
        </B>
      </div>
    </div>
  );
}
function Compare({ g, t, team }) {
  const { busy, run, s, confirm, close, go } = useMesh();
  const [answer, set] = useState("");
  const r = g.round;
  if (!r) return team ? <Offer g={g} /> : null;
  const kept = !team && s.work.notes.some((n) => n.source === g.id);
  return (
    <>
      <section className="box padded cream compare">
        <span className="meshlabel">
          <I n="compass" />
          Zweite Runde · freiwillig
        </span>
        <h2>Eine neue Information</h2>
        <p className="written">{r.change}</p>
        {!r.team ? (
          <>
            <p>
              Das Team hat seine Entscheidung schon festgehalten. Du kannst
              einen eigenen Gedanken teilen oder einfach nur lesen.
            </p>
            <Field
              label="Was würdest du jetzt tun?"
              value={answer}
              update={set}
              lines={4}
            />
            <Hint>
              Wenn du antwortest, sieht {t.org} deinen Text. Danach stehen beide
              Antworten fest.
            </Hint>
            <div className="actions">
              <B
                disabled={busy || !answer.trim()}
                onClick={() =>
                  run("workRespond", { id: g.id, answer, confirmed: true })
                }
              >
                Antwort teilen und vergleichen
              </B>
              <B
                variant="plain"
                disabled={busy}
                onClick={() =>
                  confirm(
                    "Nur lesen?",
                    "Du siehst gleich die Antwort des Teams. Es erfährt davon nichts. Du kannst in dieser Runde danach keine eigene Antwort mehr einreichen. Euer Gespräch bleibt offen.",
                    "Nur die Teamantwort lesen",
                    () => run("workPeek", { id: g.id }, close),
                  )
                }
              >
                Lieber nur lesen
              </B>
            </div>
          </>
        ) : (
          <>
            <div className="decisions">
              {r.answer && (
                <div>
                  <b>{team ? g.alias : "Deine Entscheidung"}</b>
                  <p className="written">{r.answer}</p>
                </div>
              )}
              <div>
                <b>{t.org}</b>
                <p className="written">{r.team}</p>
              </div>
            </div>
            {!r.answer && (
              <Hint>
                {team
                  ? "Die Teilnahme ist freiwillig. Du erfährst erst von einer geteilten Antwort."
                  : "Du hast nur gelesen. Diese Entscheidung bleibt für das Team unsichtbar."}
              </Hint>
            )}
            {r.answer &&
              !r.feedback &&
              (team ? (
                <Mirror g={g} />
              ) : (
                <Hint>
                  Ihr könnt jetzt über eure Entscheidungen sprechen. Das Team
                  kann dir eine persönliche Rückmeldung geben.
                </Hint>
              ))}
          </>
        )}
      </section>
      {r.feedback && (
        <section className="box padded grass work-mirror">
          <div className="meshlabel">
            <I n="quote" />
            {team ? "Deine Rückmeldung" : "Ein Fremdbild von " + t.org}
          </div>
          <blockquote className="written">{r.feedback.seen}</blockquote>
          <b>Eine offene Frage</b>
          <p className="written">{r.feedback.open}</p>
          {!team && (
            <>
              <Hint>
                Wenn du möchtest, bleiben beide Sätze mit Team und Rolle in
                deinem privaten Profil, auch nach diesem Austausch. Du kannst
                sie dort einzeln löschen.
              </Hint>
              <div className="actions">
                <B
                  icon={kept ? "check" : "bookmark"}
                  disabled={busy}
                  onClick={() =>
                    kept
                      ? go("profil")
                      : run(
                          "workKeep",
                          { id: g.id },
                          null,
                          "In deinem privaten Profil gespeichert.",
                        )
                  }
                >
                  {kept ? "Im Profil ansehen" : "Privat ins Profil übernehmen"}
                </B>
              </div>
            </>
          )}
        </section>
      )}
    </>
  );
}
export function WorkRoom({ id, team = false }) {
  const { s, go } = useMesh();
  const g = s.work.grants.find((g) => g.id === id),
    t = g && s.work.tasks.find((t) => t.id === g.task);
  if (!g || !t)
    return (
      <Blank
        title="Dieser Austausch ist beendet."
        button={
          <B variant="line" onClick={() => go("teams")}>
            Zur Übersicht
          </B>
        }
      >
        Eine Freigabe kann abgelaufen oder zurückgezogen sein.
      </Blank>
    );
  return (
    <div className="stack work-list">
      <Back>{team ? "Alle Antworten" : "Fragen von Teams"}</Back>
      <div className="work-context">
        <small>
          {t.org} · {t.role} · {status(g, team)}
        </small>
        <h2>{t.title}</h2>
        {t.inactive && (
          <p role="status">
            Das Team hat zurzeit keinen aktiven Zugang. Deine Freigabe kannst du
            weiterhin zurückziehen.
          </p>
        )}
      </div>
      {!g.alias && g.reply && (
        <Answer key={g.revision} t={t} g={g} team={team} />
      )}
      {!g.reply && team && <Invite t={t} g={g} />}
      {!g.reply && !team && (
        <section className="box padded grass">
          <div className="meshlabel">
            <I n="check" />
            Freigegeben für {t.org}
          </div>
          <h2>Jetzt ist {t.person} dran.</h2>
          <p>
            Bis {date(g.until)} kann das Team zu einem deiner Sätze nachfragen.
            Dann entscheidest du, ob ihr miteinander sprechen möchtet.
          </p>
          <Hint>
            Dein Kürzel, deine Beiträge und dein Profil bleiben verborgen.
          </Hint>
        </section>
      )}
      {g.alias && (
        <>
          <Pair t={t} g={g} team={team} />
          <Compare g={g} t={t} team={team} />
        </>
      )}
      {(!team || g.reply) && (
        <section className="box padded">
          <h3>
            {team ? "Die freigegebene Antwort" : "Das hast du freigegeben"}
          </h3>
          <Card card={g.card} basis={g.reply?.basis} />
          {g.reply && (
            <p>
              Bezug zur Aufgabe · <b>{g.reply.criterion}</b>
            </p>
          )}
        </section>
      )}
      <details className="box padded task-detail">
        <summary>Die ursprüngliche Frage ansehen</summary>
        <Case t={t} preview />
      </details>
      <End g={g} team={team} decline={!!g.reply && !g.alias && !team} />
    </div>
  );
}
