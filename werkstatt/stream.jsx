import React, { useState } from "react";
import {
  P,
  B,
  I,
  Head,
  Columns,
  Lock,
  SmallHelp,
  Field,
  Person,
  Purpose,
  Topics,
  MissionArt,
} from "./ui";
import { isExample, isStage } from "./exchange.mjs";

export function Scenario({ m, art = true }) {
  return (
    <>
      <Person m={m} />
      <h2>{m.title}</h2>
      <p className="writing">{m.scene}</p>
      {art && <MissionArt m={m} />}
    </>
  );
}
export function Stream({
  m,
  bridge,
  talk,
  go,
  permission,
  share,
  tipp,
  small,
  setSmall,
  topics,
  showWork,
}) {
  const [reply, setReply] = useState(false);
  const [filter, F] = useState(false);
  const [more, setMore] = useState(false);
  return (
    <Columns
      aside={
        <>
          {talk.stored && (
            <section className="asidecard noteaside paper">
              <Lock>Nur für dich</Lock>
              <h3>Dein Satz von eben</h3>
              <p className="writing">„{talk.note}“</p>
              <B variant="link" end="arrow-right" onClick={() => go("notiz")}>
                Notiz ansehen
              </B>
            </section>
          )}
          {(share || showWork) && permission}
          {showWork ? (
            <section className="asidecard paper">
              <h3>Warum diese Frage?</h3>
              <P>
                {bridge
                  ? isStage(m)
                    ? "Die KI malt in Sekunden. Aber wer merkt, dass ein Bild jemanden verletzt, und wer kann den Druck stoppen?"
                    : "In der Backstube fehlen die Menschen, die kein Brot mehr bekommen. Bei der letzten Fahrt könnten die entscheidenden Leute auch in keiner Statistik stehen."
                  : "Die Frage gehört zu deinem gewählten Thema. Du kannst diese Auswahl jederzeit ändern."}
              </P>
              <SmallHelp title="Wie kam sie hierher?">
                <P>
                  Du wählst das Thema. Die Verbindungen zu den beiden
                  Beispielfällen haben wir redaktionell angelegt. Private Texte
                  werden nicht für die Auswahl ausgewertet.
                </P>
              </SmallHelp>
            </section>
          ) : (
            <div className="paper asidecard">
              <I n="coffee" />
              <h3>Heute nur dein Kreis.</h3>
              <P>
                Wenn dich eine Frage aus einem Team interessiert, kannst du sie
                jederzeit dazunehmen.
              </P>
              <B
                variant="link"
                end="arrow-right"
                onClick={() => {
                  F(true);
                  window.scrollTo(0, 0);
                }}
              >
                Thema auswählen
              </B>
            </div>
          )}
        </>
      }
    >
      <Head
        icon
        action={
          <B
            variant="outline"
            aria-expanded={filter}
            icon="settings-2"
            onClick={() => F(!filter)}
          >
            Mein Stream
          </B>
        }
      >
        Heute
      </Head>
      {filter && (
        <section className="paper asidecard">
          <Topics {...topics} />
          <B variant="outline" onClick={() => F(false)}>
            Fertig
          </B>
        </section>
      )}
      {share && (
        <button className="notice" onClick={() => go("kontakt")}>
          <I n={share.reply ? "mail" : "eye"} size={22} />
          <span>
            {share.contact
              ? "Euer Gespräch"
              : share.reply
                ? m.person + " möchte dich kennenlernen."
                : m.org + " kann jetzt deinen Text sehen."}
          </span>
          <I n="arrow-right" size={19} />
        </button>
      )}
      {bridge && (
        <div className="promise">
          <I n="nodes" size={24} />
          <div>
            <strong>Eine Ecke weitergedacht</strong>
            <p>
              {isStage(m)
                ? "Wer trägt die Verantwortung für ein Bild, das die KI gemacht hat?"
                : "Was hat deine Backstube mit dem letzten Bus zu tun?"}
            </p>
          </div>
        </div>
      )}
      {showWork && (
        <article className="paper feeditem">
          <Scenario m={m} />
          <div className="actions rowactions">
            <B end="arrow-right" onClick={() => go("aufgabe")}>
              Mitdenken
            </B>
            <B variant="plain" icon="nodes" onClick={tipp}>
              Ich kenne jemanden
            </B>
          </div>
          <button className="joblink" onClick={() => go("aufgabe")}>
            <I n="briefcase-business" size={19} />
            <span>
              Das Team sucht <b>{m.role}</b>
            </span>
            <I n="chevron-right" size={17} />
          </button>
        </article>
      )}
      <article className="paper feeditem table">
        <div className="flex">
          <I n="coffee" size={22} />
          <strong>Am langen Tisch</strong>
          <small>Heute</small>
        </div>
        <h2>Welche kleine Beobachtung hat zuletzt deine Meinung verändert?</h2>
        <button
          className="friendnote"
          onClick={() => setMore(!more)}
          aria-expanded={more}
        >
          <Person friend />
          <p>
            „Ich dachte, die Kinder lesen nicht gern. Dann habe ich mich einfach
            mal danebengesetzt.“
          </p>
          <b>
            {more ? "Weniger lesen" : "Wie es weiterging"}{" "}
            <I n="chevron-down" size={15} />
          </b>
        </button>
        {more && (
          <p>
            „Sie dachten alle, die Überschrift wäre schon die Aufgabe. Ich habe
            einen Satz geändert. Danach war es auf einmal ganz still im Raum.“
          </p>
        )}
        {!reply ? (
          <div className="actions">
            <B variant="outline" icon="pen-line" onClick={() => setReply(true)}>
              {small ? "Meine Antwort bearbeiten" : "Für mich antworten"}
            </B>
          </div>
        ) : (
          <>
            <Field
              label="Meine Antwort · nur in diesem Fenster"
              value={small}
              set={setSmall}
              rows={3}
            />
            <B onClick={() => setReply(false)}>
              {small ? "Fertig" : "Schließen"}
            </B>
          </>
        )}
        {!reply && small && (
          <p className="writing">
            <Lock /> {small}
          </p>
        )}
      </article>
      <div className="end">
        <I n="leaf" size={18} />
        <span>Das war’s für den Moment.</span>
      </div>
    </Columns>
  );
}
export function Mission({
  m,
  bridge,
  go,
  permission,
  share,
  tipp,
  reflection,
  patch,
  followed,
  setFollowed,
  topics,
}) {
  const [thinking, setThinking] = useState(!!reflection.thought);
  const show = reflection.seen;
  const example = isExample(m);
  const answer = reflection.thought;
  function reveal() {
    patch({ seen: true });
  }
  return (
    <Columns
      aside={
        <>
          <section className="paper asidecard">
            <Purpose m={m} />
            {share ? (
              <B end="arrow-right" onClick={() => go("kontakt")}>
                Zur Freigabe
              </B>
            ) : (
              <B
                variant="outline"
                end="arrow-right"
                onClick={() => go("antwort")}
              >
                Eigenes Beispiel zeigen
              </B>
            )}
          </section>
          {permission}
          <section className="paper asidecard">
            <Topics {...topics} title="Für den Stream vormerken" />
          </section>
        </>
      }
    >
      <Head back={["Zum Stream", () => go("heute")]}>Eine offene Frage</Head>
      <article className="paper feeditem">
        <Scenario m={m} art={false} />
        {!show && (
          <div className="prompt">
            {!thinking ? (
              <div className="actions">
                <B onClick={() => setThinking(true)} icon="pen-line">
                  Erst selbst nachdenken
                </B>
                <B variant="link" end="arrow-right" onClick={reveal}>
                  Was das Team getan hat
                </B>
              </div>
            ) : (
              <>
                <Lock>Dein erster Gedanke bleibt privat</Lock>
                <Field
                  label="Was würdest du wissen wollen?"
                  value={answer}
                  set={(thought) => patch({ thought })}
                  rows={3}
                  placeholder={
                    example
                      ? "Bevor ich auf die Fahrgastzahlen schaue …"
                      : "Ich würde gern wissen …"
                  }
                />
                {example && !answer && (
                  <button
                    className="hint"
                    onClick={() =>
                      patch({
                        thought:
                          "Wer würde gern einsteigen, schafft es aber nicht rechtzeitig zur Haltestelle?",
                      })
                    }
                  >
                    Beispiel einsetzen
                  </button>
                )}
                <div className="actions">
                  <B end="arrow-right" onClick={reveal}>
                    Was das Team getan hat
                  </B>
                </div>
              </>
            )}
          </div>
        )}
        {show && (
          <>
            {answer && (
              <div className="privateblock">
                <Lock>Dein Gedanke · nur für dich</Lock>
                <p className="writing">{answer}</p>
              </div>
            )}
            <div className="result" role="status">
              <MissionArt m={m} />
              <h3>So haben wir entschieden</h3>
              <p className="writing">{m.decision}</p>
              <h3>Was noch offen ist</h3>
              <p className="writing">{m.follow}</p>
            </div>
            {bridge && (
              <div className="privateblock">
                <Lock>Aus der Beispielgeschichte</Lock>
                <p>
                  {isStage(m)
                    ? "Die Entwürfe konnte die KI liefern. Die Entscheidung, der Kundin zuzuhören und die Bilder zu verwerfen, blieb bei einem Menschen."
                    : "Das leere Regal und der leere Bus. In beiden Fällen fehlt jemand in der Rechnung. Ob diese Erfahrung dem Team hilft, könnt ihr miteinander herausfinden."}
                </p>
              </div>
            )}
          </>
        )}
        <div className="actions">
          <B
            icon={followed ? "bookmark-check" : "bookmark"}
            variant="link"
            onClick={() => setFollowed(!followed)}
          >
            {followed ? "Für später gemerkt" : "Für später merken"}
          </B>
          <B icon="nodes" variant="plain" onClick={tipp}>
            Ich kenne jemanden
          </B>
        </div>
      </article>
      <section className="paper asidecard">
        <div className="jobmobile">
          <Purpose m={m} />
        </div>
        <h2>Was das Team verstehen möchte</h2>
        <ol className="criteria">
          {m.criteria.map((s, i) => (
            <li key={i}>
              <span>{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        <P>
          Eine kurze eigene Erfahrung genügt. Du kannst auch nur die Frage
          beantworten. Du musst für das Team keine Arbeit erledigen.
        </P>
        <div className="actions">
          {share ? (
            <B end="arrow-right" onClick={() => go("kontakt")}>
              Meine Freigabe
            </B>
          ) : (
            <B end="arrow-right" onClick={() => go("antwort")}>
              Meine Erfahrung zeigen
            </B>
          )}
          <B variant="plain" onClick={() => go("heute")}>
            Zurück zum Stream
          </B>
        </div>
      </section>
    </Columns>
  );
}
