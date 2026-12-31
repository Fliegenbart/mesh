import React, { useState } from "react";
import { people, first } from "./data";
import { tid, useHub, By, B, I, Hint, DayJump, Row, Section } from "./shared";
const q = [
  "Wann habe ich dir geholfen, ohne es selbst zu merken?",
  "Wofür würdest du mich jemandem empfehlen?",
  "Was würdest du mir zutrauen, das ich selbst noch nicht sehe?",
];
const voices = {
  lea: [
    "Du hast dich neben mich auf den viel zu kleinen Stuhl gesetzt und einen Vormittag lang beobachtet. Bis dahin kamen immer nur Leute mit fertigen Lösungen.",
    "Wenn jemand sein Angebot so lange erklärt hat, dass er nicht mehr weiß, ob ein Anfänger es versteht, würde ich ihn zu dir schicken.",
    "Ich würde dich gern einmal mit meiner achten Klasse arbeiten sehen. Du hältst es aus, wenn eine Antwort auf sich warten lässt.",
  ],
  katja: [
    "Als ich mich mit der Forscherin festgeredet hatte, hast du eine Serviette genommen und zwei Kästchen gemalt. Plötzlich konnten wir uns widersprechen, ohne uns zu streiten.",
    "Ich würde dich der Gründerin empfehlen, die seit Monaten an einer Idee feilt und sich nicht traut, sie einem Kunden zu zeigen. Du würdest mit ihr hingehen.",
    "Du könntest Menschen durch schwierige berufliche Übergänge begleiten. Ich glaube, du ahnst gar nicht, wie entlastend es ist, dass du selbst noch suchst.",
  ],
  michael: [
    "Ich habe dir damals die halbfertige Kampagne gezeigt. Du hast nach dem weggeworfenen Entwurf gefragt. Das war die einzige Idee, an die ich selbst noch geglaubt habe.",
    "Jemandem, der seine Arbeit durch KI bedroht sieht. Du fragst erst, was an der Arbeit ihm fehlt, bevor du den Laptop aufklappst.",
    "Ich würde dich mal einen ganzen Tag lang nur die Fragen in einem Kreativteam stellen lassen. Am Ende hätten wir wahrscheinlich die halbe Aufgabenstellung gestrichen.",
  ],
  hanna: [
    "Als du mir die Tür beschrieben hast, an der du vorbeigelaufen bist, hast du mir eine ganze Probe erspart. Mir wäre nie aufgefallen, dass sie wie ein Ausgang aussieht.",
    "Einem Architekten, der sehen will, wie sich sein Haus für jemanden anfühlt, der zum ersten Mal darin steht.",
    "Regie. Ernsthaft. Du bist überraschend gut darin, anderen eine Idee zu entlocken und dann aus dem Weg zu gehen.",
  ],
};
const options = [
  {
    title: "Du siehst die kleine Stelle, an der es hakt.",
    draft:
      "Ich beobachte mit Teams, wo Menschen im Alltag hängen bleiben, und entwickle mit ihnen einen kleinen Versuch.",
  },
  {
    title: "Vielleicht ist dein Blick von außen gefragt.",
    draft:
      "Ich begleite Menschen, die ihre Arbeit mit jemandem von außen auf die Probe stellen möchten.",
  },
  { title: "Da traut dir jemand etwas Neues zu.", draft: "" },
];
export function deliver(d, r) {
  const source = voices[r.who][r.q];
  r.answered = true;
  d.notes[r.id] = {
    ...options[r.q],
    detail:
      "Eine persönliche Einschätzung von " +
      first(r.who) +
      ". Prüfe selbst, was daran für dich stimmt.",
    person: r.who,
    external: true,
    ask: q[r.q],
    source,
  };
  d.evidence = [r.id, ...d.evidence.filter((i) => i !== r.id)];
}
export function Feedback({ id }) {
  const { s, edit, go, open, back, close } = useHub();
  const request = s.requests.find((x) => x.id === id);
  const [who, W] = useState(request?.who),
    [nr, N] = useState(request?.q ?? 0),
    [key, K] = useState(id);
  const item = s.requests.find((x) => x.id === key);
  if (item?.answered) {
    const n = s.notes[item.id];
    return (
      <>
        <By id={item.who} detail="Vertrauliche Demoantwort" />
        <h2>{q[item.q]}</h2>
        <blockquote>„{n.source}“</blockquote>
        <Hint>
          Diese Rückmeldung steht nur in deinem Fremdbild. Sie wird nie als
          Zitat an ein Unternehmen weitergegeben.
        </Hint>
        <div className="actions">
          <B
            end="arrow-right"
            onClick={() => {
              edit((d) => {
                d.read.push("note" + item.id);
                d.evidence = [
                  item.id,
                  ...d.evidence.filter((k) => k !== item.id),
                ];
                d.rejected = d.rejected.filter((k) => k !== item.id);
              });
              go("profil");
            }}
          >
            Im Fremdbild ansehen
          </B>
          <B variant="plain" onClick={close}>
            Für später
          </B>
        </div>
      </>
    );
  }
  if (item)
    return (
      <>
        <By id={item.who} detail="Deine private Frage" />
        <h2>Du hast {first(item.who)} gefragt.</h2>
        <blockquote>{q[item.q]}</blockquote>
        <p>
          {s.day < 2
            ? "Die Antwort findest du beim nächsten Besuch in deinem Fremdbild."
            : "Du kannst dir die Beispielantwort jetzt ansehen."}
        </p>
        <div className="actions">
          {s.day < 2 && <DayJump variant="solid" />}
          <B
            variant="line"
            onClick={() =>
              edit((d) =>
                deliver(
                  d,
                  d.requests.find((x) => x.id === key),
                ),
              )
            }
          >
            Antwort simulieren
          </B>
        </div>
        <Hint>
          Diese Anfrage bleibt in der Demo. Niemand erhält eine Nachricht.
        </Hint>
      </>
    );
  const ask = () => {
    let id = tid();
    edit((d) => d.requests.unshift({ id, who, q: nr, day: d.day }));
    K(id);
  };
  return (
    <>
      <h2>Wessen Blick fehlt dir?</h2>
      <p>
        Frag einen Menschen, der dich in einer konkreten Situation erlebt hat.
      </p>
      {!who ? (
        Object.keys(voices).map((k) => (
          <Row
            key={k}
            id={k}
            title={people[k][1]}
            sub={people[k][2]}
            go={() => W(k)}
          />
        ))
      ) : (
        <>
          <By id={who} asButton={false} />
          <Section>Was willst du wissen?</Section>
          {q.map((x, i) => (
            <Row
              key={i}
              title={x}
              side={<I n={nr === i ? "circle-check" : "circle-dashed"} />}
              go={() => N(i)}
            />
          ))}
          <Hint>
            Nur dein Name und die gewählte Frage gehen in dieser Simulation an{" "}
            {first(who)}. Kein tatsächlicher Versand.
          </Hint>
          <div className="actions">
            <B end="arrow-right" onClick={ask}>
              {first(who)} fragen
            </B>
            <B variant="plain" onClick={() => W(null)}>
              Andere Person
            </B>
          </div>
        </>
      )}
    </>
  );
}
export function Mirrors() {
  const { s, open } = useHub();
  return (
    <div className="mirrors">
      <Row
        icon="user-round-plus"
        title="Jemanden um ein Fremdbild bitten"
        sub="Eine Frage an einen Menschen, der dich kennt."
        go={() => open("feedback")}
      />
      {s.requests.map((r) => (
        <Row
          key={r.id}
          id={r.who}
          title={
            first(r.who) +
            (r.answered ? " hat geantwortet." : " hat deine Frage erhalten.")
          }
          sub={q[r.q]}
          go={() => open("feedback", r.id)}
        />
      ))}
    </div>
  );
}
