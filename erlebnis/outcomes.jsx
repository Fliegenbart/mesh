import React from "react";
import { first } from "./data";
import {
  rehearsal,
  isRehearsal,
  deliverRehearsal,
  showProject,
} from "./journey";
import {
  useHub,
  B,
  I,
  Hint,
  Avatar,
  Row,
  Section,
  DayJump,
  By,
  TextForm,
} from "./shared";
const story = {
  "hanna/michael": [
    "Zwei Stunden auf einer leeren Bühne",
    "Hanna und Michael wollen die Kampagne vor Publikum spielen. Sie suchen jemanden, der danach mit drei Zuschauern spricht. Michael hat dich vorgeschlagen.",
    "Wien · Freitag · 2 Stunden",
    "Du hast die beiden einander vorgestellt. Sie würden gern mit dir gemeinsam herausfinden, was bei den Zuschauern hängen bleibt.",
  ],
  "hanna/mina": [
    "Ein Theaterstück für die Ohren",
    "Hanna und Mina wollen ausprobieren, ob man allein mit Tönen durch das Haus findet. Ihnen fehlt noch die erste Testperson.",
    "Wien · Sonntag · 45 Minuten",
    "Du kennst die ursprüngliche Frage. Du sollst den Weg noch nicht kennen. Genau deshalb denken die beiden an dich.",
  ],
  "mina/noah": [
    "Wie klingt ein guter Knopf?",
    "Noah hat eine Aufnahme geschickt. Minas Vater hat gelacht und eine eigene Idee eingesprochen. Jetzt möchten sie euch zu dritt zuhören lassen.",
    "Online · Mittwoch · 20 Minuten",
    "Der Kontakt kam durch dich zustande. Du kannst völlig unvorbereitet teilnehmen.",
  ],
  "lea/noah": [
    "Eine Stadt mit geschlossenen Augen",
    "Lea und Noah suchen jemanden, der als Erster die Tonkarte ihrer Klasse ausprobiert. Sie würden gern mit dir anfangen.",
    "Online · Dienstag · 30 Minuten",
    "Du hast die beiden verbunden. Für den ersten Versuch suchen sie jemanden, der sich in der Stadt nicht auskennt.",
  ],
  "katja/michael": [
    "Ein Spaziergang zu dritt",
    "Katja und Michael treffen sich nächste Woche wieder. Sie wollen darüber reden, warum es so schwer ist, das eigene Handwerk loszulassen. Du bist eingeladen.",
    "Berlin · Nächster Dienstag · 1 Stunde",
    "Deine Idee war der Anlass für ihren ersten Spaziergang.",
  ],
};
export function outcome(p) {
  return (
    story[[p.a, p.b].sort().join("/")] || [
      "Ein dritter Stuhl für dich",
      first(p.a) +
        " und " +
        first(p.b) +
        " haben weitergedacht. Beim nächsten Treffen möchten sie dich dabeihaben. Es geht um „" +
        p.topic +
        "“.",
      "Online · Donnerstag · 30 Minuten",
      "Du hast die beiden miteinander verbunden. Jetzt möchten sie dir zeigen, was daraus geworden ist.",
    ]
  );
}
export function Invitations({ compact = false }) {
  const { s, open } = useHub();
  return s.pairs
    .filter((p) => p.news && !p.passed)
    .map((p) => {
      const [title, desc, when] = outcome(p);
      if (p.performed)
        return (
          <section className={compact ? "" : "box padded grass"} key={p.id}>
            <Row
              id="michael"
              title="Nach der Probe in Wien"
              sub={
                p.interested
                  ? "Ihr wollt über einen gemeinsamen Tag sprechen."
                  : showProject(s, p)
                    ? "Michael möchte dich noch einmal dazuholen."
                    : "Was deine Frage verändert hat."
              }
              go={() => open("together", p.id)}
            />
          </section>
        );
      if (compact)
        return (
          <Row
            id={p.a}
            key={p.id}
            title={title}
            sub={p.join ? "Du bist dabei · " + when : "Aus deiner Vorstellung"}
            go={() => open("together", p.id)}
          />
        );
      return (
        <article key={p.id} className="box padded grass">
          <div className="faces">
            <Avatar id={p.a} />
            <Avatar id={p.b} />
            <b>
              {first(p.a)} und {first(p.b)}
            </b>
          </div>
          <h2>{title}</h2>
          <p>{desc}</p>
          <B end="arrow-up-right" onClick={() => open("together", p.id)}>
            {p.join ? "Du bist dabei" : "Warum gerade ich?"}
          </B>
        </article>
      );
    });
}
export function Together({ id }) {
  const { s, edit, go, close, toast } = useHub();
  const p = s.pairs.find((x) => x.id === id);
  if (!p?.news) return null;
  const [title, desc, when, reason] = outcome(p);
  const join = () =>
    edit((d) => {
      let v = d.pairs.find((v) => v.id === p.id);
      v.join = !v.join;
      if (!v.join) delete v.question;
      v.passed = false;
    });
  if (p.performed) return <After p={p} />;
  return (
    <>
      <div className="duo">
        <Avatar id={p.a} size={65} />
        <I n="nodes" />
        <Avatar id={p.b} size={65} />
        {p.join && (
          <>
            <I n="plus" />
            <Avatar id="david" size={65} />
          </>
        )}
      </div>
      <h2>{p.join ? "Du sitzt mit am Tisch." : title}</h2>
      <p className="terms">{when}</p>
      {p.join && isRehearsal(p) ? (
        <Rehearse p={p} />
      ) : (
        <>
          <p>{desc}</p>
          <Section>Warum gerade du?</Section>
          <p>{reason}</p>
          <Hint ico="nodes">
            Eine fiktive Einladung von {first(p.a)} und {first(p.b)}. Keine
            Nachricht, keine Kalenderbuchung.
          </Hint>
        </>
      )}
      <div className="actions">
        {p.join ? (
          <>
            <B onClick={() => go("karte")}>Im Rückblick ansehen</B>
            <B variant="plain" onClick={join}>
              Zusage zurückziehen
            </B>
          </>
        ) : (
          <>
            <B onClick={join}>Ich bin dabei</B>
            <B
              variant="line"
              onClick={() => {
                edit((d) => (d.pairs.find((x) => x.id === p.id).passed = true));
                close();
                toast("Einladung ausgeblendet.");
              }}
            >
              Diesmal nicht
            </B>
          </>
        )}
      </div>
    </>
  );
}
function Rehearse({ p }) {
  const { s, edit } = useHub();
  const pick = (i) =>
    edit((d) => {
      const v = d.pairs.find((x) => x.id === p.id);
      if (i === null) delete v.question;
      else v.question = i;
    });
  const part = rehearsal[p.question];
  return (
    <div className="rehearsal">
      <div
        className="art scene stage"
        role="img"
        aria-label="Die Treppe im alten Kaufhaus bei der Probe in Wien."
      />
      <p>
        Die Szene ist vorbei. Drei Leute aus der letzten Reihe bleiben noch
        kurz. Du hast Zeit für eine Frage.
      </p>
      {!part ? (
        <>
          <Section>Was möchtest du wissen?</Section>
          {rehearsal.map((x, i) => (
            <Row key={i} title={x.question} go={() => pick(i)} />
          ))}
        </>
      ) : (
        <>
          <blockquote>„{part.question}“</blockquote>
          <div className="actions">
            {s.day < 2 ? (
              <DayJump variant="solid" />
            ) : (
              <B
                onClick={() =>
                  edit((d) => {
                    deliverRehearsal(
                      d,
                      d.pairs.find((x) => x.id === p.id),
                    );
                    d.read.push("stage" + p.id);
                  })
                }
              >
                Nach der Probe
              </B>
            )}
            <B variant="plain" onClick={() => pick(null)}>
              Andere Frage
            </B>
          </div>
        </>
      )}
      <Hint>
        Du spielst die Probe in der Demo. Es geht keine Nachricht raus.
      </Hint>
    </div>
  );
}
function After({ p }) {
  const { s, edit, go, open } = useHub();
  const [write, W] = React.useState(false);
  const x = rehearsal[p.question];
  const reply = (body) =>
    edit((d) => {
      const v = d.pairs.find((y) => y.id === p.id);
      if (body) {
        v.interested = true;
        d.chats.michael ??= [];
        d.chats.michael.push({ by: "me", day: d.day, body });
      } else v.declined = true;
    });
  if (write && showProject(s, p))
    return (
      <>
        <By id="michael" asButton={false} />
        <h2>Was möchtest du klären?</h2>
        <p className="terms">Ein Tag in Köln · 950 €</p>
        <TextForm
          cache={"probe" + p.id}
          initial="Hallo Michael, die Probe wirkt noch nach. Bevor wir einen Termin suchen, würde ich gern wissen, wer diesmal in der letzten Reihe sitzt. Können wir dazu morgen kurz sprechen?"
          label="Nur an Michael"
          button="Gespräch vorschlagen"
          onSubmit={reply}
          after={
            <B variant="plain" onClick={() => W(false)}>
              Zurück
            </B>
          }
        >
          <Hint>
            In der Demo geht nur dein Text an Michael. Keine Profildaten und
            keine verbindliche Zusage.
          </Hint>
        </TextForm>
      </>
    );
  return (
    <>
      <By id="michael" detail="Nach der Probe · Nur für dich" />
      <h2>Die Frau in der letzten Reihe.</h2>
      <div
        className="art scene stage"
        role="img"
        aria-label="Aufgang zur Bühne in Wien."
      />
      <p className="quiet">Du hast gefragt</p>
      <p className="quote">„{x.question}“</p>
      <Section>Ihre Antwort</Section>
      <blockquote>„{x.reply}“</blockquote>
      <Section>Michael schreibt dir</Section>
      <p>„{x.change}“</p>
      {showProject(s, p) && (
        <section className="stageoffer">
          <h3>„Hast du noch so einen Tag für uns?“</h3>
          <p>
            „Wir testen zwei neue Szenen. Ich hätte dich gern wieder mit den
            Leuten in der letzten Reihe. Diesmal haben wir ein Honorar dafür.“
          </p>
          <p className="terms">Ein Tag in Köln · 950 €</p>
          <div className="actions">
            <B onClick={() => W(true)}>Erst mal reden</B>
            <B variant="plain" onClick={() => reply(null)}>
              Kein Interesse
            </B>
          </div>
        </section>
      )}
      {p.interested && (
        <Row
          id="michael"
          title="Dein Gespräch mit Michael"
          sub="Du hast um ein Gespräch gebeten."
          go={() => go("gespraeche", "michael")}
        />
      )}
      {p.declined && <p>Du hast die Anfrage abgelehnt.</p>}
      <Row
        icon="sprout"
        title="Was Michael in dir sieht"
        sub="Seine Beobachtung in deinem privaten Fremdbild."
        go={() => go("profil")}
      />
      <Hint ico="info">
        Diese Szene und die Reaktionen sind erfunden. Es wird nichts gebucht
        oder verschickt.
      </Hint>
    </>
  );
}
