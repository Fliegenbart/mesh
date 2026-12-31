import React from "react";
import { P, B, I, Head, Columns, Lock, Field, Purpose } from "./ui";
import { exercises } from "./change.mjs";

export function RoundLink({ s, team, go }) {
  const r = s.round;
  const next = team || !r ? "teamrunde" : "runde";
  return (
    <button className="notice roundLink" onClick={() => go(next)}>
      <I n="nodes" size={23} />
      <span>
        <b>
          {r?.mirror
            ? "Die Rückmeldung"
            : r?.answer
              ? "Zwei Antworten auf dieselbe Frage"
              : "Was wäre, wenn …"}
        </b>
        <small>
          {r
            ? team
              ? r.mirror
                ? "Beide Perspektiven ansehen"
                : r.answer
                  ? "Rückmeldung geben"
                  : "Zur zweiten Runde"
              : r.mirror
                ? "Rückmeldung lesen"
                : "Zur zweiten Runde"
            : team
              ? "Freiwillige zweite Runde anbieten"
              : "Zweite Runde als Team vorbereiten"}
        </small>
      </span>
      <I n="arrow-right" size={19} />
    </button>
  );
}
const Sample = ({ use, children = "Beispiel einsetzen" }) => (
  <button className="hint" onClick={use}>
    <I n="pen-line" size={17} />
    {children}
  </button>
);
const Word = ({ name, text }) => (
  <div className="roundWord">
    <strong>{name}</strong>
    <p className="writing">{text}</p>
  </div>
);

export function Round({
  go,
  mission: m,
  quick,
  team,
  alias,
  r,
  dispatch,
  draft,
  setDraft,
  kept,
  keep,
  criterion,
  reading,
  peek,
}) {
  const example = exercises[m.id];
  const set = (val) => setDraft({ ...draft, ...val });
  const field = (k, label, rows = 3) => (
    <Field
      rows={rows}
      label={label}
      value={draft[k] || ""}
      set={(v) => set({ [k]: v })}
    />
  );
  const fits = example && r?.change === example.change;
  const canAct = (k) => !!draft[k]?.trim();
  const back = () => go(team ? "firma" : "kontakt");
  const readOnly = !team && reading && !r?.answer;
  const start = !r && team;
  const privacy = team
    ? "Die Person selbst entscheidet, ob sie mitmacht. Du bekommst keine Lesebestätigung."
    : "Ob du die Frage gelesen hast, bleibt bei dir. Erst eine geteilte Antwort sieht das Team.";
  const title = r?.mirror
    ? "Was hängen bleibt"
    : r?.answer
      ? "Zwei Sichtweisen"
      : "Was wäre, wenn …";
  return (
    <Columns
      aside={
        <>
          <div className="asidecard paper">
            <Purpose m={m} full={false} />
            <h4>Darüber wollt ihr sprechen</h4>
            <p>{criterion}</p>
          </div>
          <div className="asidecard paper">
            <I n="coffee" size={23} />
            <h3>Freiwillig und zu zweit</h3>
            <P>{privacy}</P>
            <P>
              Nur ein Gedankenspiel. Eine Antwort zeigt, was jemand vorschlägt.
              Wie die Person im Alltag handelt, bleibt offen.
            </P>
          </div>
        </>
      }
    >
      <Head
        back={["Zum Gespräch", back]}
        info={
          quick && !r?.answer && !reading
            ? "Du spielst Elisa aus der Backstube. Nora von Stadtlinie will den letzten Bus nach der Theatervorstellung abfahren lassen. Ihr beide habt dem Gespräch im Beispiel zugestimmt."
            : undefined
        }
      >
        {title}
      </Head>
      {start ? (
        <section className="paper asidecard">
          <div className="caption flex">
            <I n="nodes" size={18} />
            {m.org} · Zweite Runde
          </div>
          <h2>Ändert eine Sache am Fall.</h2>
          <P>
            Was könnte euch ins Grübeln bringen? Haltet eure eigene Antwort
            zuerst fest. Ein paar Sätze genügen. Nehmt eine erfundene Wendung,
            die keine Arbeit für euch erledigt.
          </P>
          {example && !draft.change && !draft.team && (
            <Sample
              use={() => set({ change: example.change, team: example.team })}
            >
              Beispiel für die zweite Runde
            </Sample>
          )}
          {field("change", "Welche neue Information kommt dazu?")}
          {field("team", "Was würdet ihr jetzt tun und warum?")}
          <div className="actions">
            <B
              disabled={!canAct("change") || !canAct("team")}
              end="arrow-right"
              onClick={() =>
                dispatch({
                  type: "offer",
                  change: draft.change,
                  team: draft.team,
                })
              }
            >
              Zweite Runde anbieten
            </B>
            <B variant="plain" onClick={back}>
              Später
            </B>
          </div>
          <small>
            Damit steht eure Antwort fest. {alias} darf sie auch ohne eigene
            Antwort lesen.
          </small>
        </section>
      ) : null}
      {r?.mirror && (
        <section className="paper asidecard sage">
          <div className="caption flex">
            <I n="feather" size={18} />
            {team ? "Eure Rückmeldung" : "Von " + m.person + " für dich"} ·
            Beispiel
          </div>
          <blockquote className="writing">„{r.mirror.seen}“</blockquote>
          <h4>Was offenbleibt</h4>
          <p className="writing">{r.mirror.open}</p>
          {team ? (
            <B end="arrow-up-right" onClick={() => go("runde")}>
              Rückmeldung als Mitglied lesen
            </B>
          ) : (
            <>
              <P>
                Du kannst die beiden Sätze als persönliches Fremdbild in deiner
                Notiz behalten. Das bleibt für dich, auch wenn du die Freigabe
                zurückziehst. Beim Neuladen verschwindet es.
              </P>
              <div className="actions">
                <B icon="book-open" onClick={kept ? () => go("notiz") : keep}>
                  {kept ? "In meiner Notiz ansehen" : "Als Fremdbild behalten"}
                </B>
                <B variant="plain" onClick={back}>
                  Zum Gespräch zurück
                </B>
              </div>
            </>
          )}
        </section>
      )}
      {r && (
        <section className="paper asidecard">
          <div className="caption flex">
            <I n="nodes" size={18} />
            {m.org} · Zweite Runde
          </div>
          <h2>Etwas hat sich geändert.</h2>
          <p className="writing">{r.change}</p>
          {!team && !r.answer && !reading ? (
            <div>
              <P>
                {m.person} hat die Antwort des Teams schon festgehalten. Du
                kannst erst selbst nachdenken oder sie einfach lesen.
              </P>
              {field("answer", "Was würdest du jetzt tun und warum?", 4)}
              {fits && !draft.answer && (
                <Sample use={() => set({ answer: example.answer })}>
                  Eine mögliche Antwort einsetzen
                </Sample>
              )}
              <div className="actions">
                <B
                  disabled={!canAct("answer")}
                  end="arrow-right"
                  onClick={() =>
                    dispatch({ type: "respond", answer: draft.answer })
                  }
                >
                  Antwort teilen und vergleichen
                </B>
                <B variant="plain" onClick={peek}>
                  Nur die Teamantwort lesen
                </B>
              </div>
              <small>
                Wenn du nur liest, bleibt dein Entwurf bei dir und die Runde
                endet. Im Gespräch kannst du jederzeit weiterfragen.
              </small>
            </div>
          ) : (
            <>
              <div className="roundPair">
                {r.answer && (
                  <Word name={team ? alias : "Du"} text={r.answer} />
                )}
                <Word name={team ? "Eure Antwort" : m.org} text={r.team} />
              </div>
              {readOnly && (
                <>
                  <P>
                    Deine Antwort wurde nicht geteilt. Das Team erfährt auch
                    nicht, dass du diese Seite gelesen hast.
                  </P>
                  <B variant="outline" onClick={back}>
                    Zurück zum Gespräch
                  </B>
                </>
              )}
              {team && !r.answer && (
                <>
                  <P>Jetzt kann {alias} antworten oder einfach nur lesen.</P>
                  <B end="arrow-up-right" onClick={() => go("runde")}>
                    Als Mitglied ansehen
                  </B>
                </>
              )}
              {!team && r.answer && !r.mirror && (
                <B end="arrow-up-right" onClick={() => go("teamrunde")}>
                  Als Team Rückmeldung geben
                </B>
              )}
            </>
          )}
        </section>
      )}
      {team && r?.answer && !r.mirror && (
        <section className="paper asidecard">
          <div className="caption flex">
            <I n="feather" size={18} />
            Ein Fremdbild für {alias}
          </div>
          <h2>Was nimmst du aus der Antwort mit?</h2>
          <P>
            Bleib bei dem, was dir konkret aufgefallen ist. Was müsstest du noch
            über die Zusammenarbeit erfahren?
          </P>
          {fits &&
            r.team === example.team &&
            r.answer === example.answer &&
            !draft.seen &&
            !draft.open && (
              <Sample
                use={() => set({ seen: example.seen, open: example.open })}
              >
                Beispiel für eine Rückmeldung
              </Sample>
            )}
          {field("seen", "Was ist dir aufgefallen?")}
          {field("open", "Welche Frage bleibt euch?")}
          <div className="actions">
            <B
              disabled={!canAct("seen") || !canAct("open")}
              end="arrow-right"
              onClick={() =>
                dispatch({
                  type: "reflect",
                  seen: draft.seen,
                  open: draft.open,
                })
              }
            >
              Rückmeldung geben
            </B>
          </div>
          <small>
            Du gibst beide Sätze an {alias} weiter. Die Person darf sie in ihrer
            privaten Notiz bis zum Neuladen behalten, auch nach Ende des
            Kontakts.
          </small>
        </section>
      )}
    </Columns>
  );
}

export function Mirrors({ items, forget }) {
  return items.map((x) => (
    <section className="paper asidecard sage" key={x.id}>
      <Lock>Mein Fremdbild · nur für mich</Lock>
      <h2>Was {x.org} aufgefallen ist</h2>
      <small>{x.role} · Rückmeldung aus einem Gedankenspiel</small>
      <blockquote className="writing">„{x.seen}“</blockquote>
      <h4>Was noch offen ist</h4>
      <p className="writing">{x.open}</p>
      <P>
        Du entscheidest, was du aus dieser Beobachtung machst. Sie wird keiner
        anderen Stelle gezeigt.
      </P>
      <B variant="link" onClick={() => forget(x.id)}>
        Aus meiner Notiz entfernen
      </B>
    </section>
  ));
}
