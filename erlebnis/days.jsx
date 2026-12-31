import React, { useState } from "react";
import { first, postBy } from "./data";
import { useHub, By, B, I, Hint, Avatar, TextForm } from "./shared";
const questions = [
  [
    "Wenn du morgen noch einmal 25 wärst, was würdest du auf keinen Fall wieder machen?",
    [
      [
        "hanna",
        "Mir einen Beruf aussuchen, den ich gut auf einer Familienfeier erklären kann.",
      ],
      [
        "michael",
        "Jedes Mal sagen, wie viel gerade los ist, damit alle denken, es läuft gut.",
      ],
      [
        "noah",
        "Drei Jahre warten, bis ich gutes Equipment habe. Mein Vater hatte die ganze Zeit ein Diktiergerät.",
      ],
    ],
  ],
  [
    "Wann hat dich jemand zuletzt völlig falsch eingeschätzt? Und hatte die Person vielleicht ein bisschen recht?",
    [
      [
        "mina",
        "Mein Vater meint, ich baue ihm das Radio nur, damit ich öfter bei ihm vorbeikommen kann. Er hat mich erwischt.",
      ],
      [
        "lea",
        "Mein Schüler behauptet, ich würde selbst nicht gern lesen. Bei Arbeitsblättern hat er recht.",
      ],
      [
        "katja",
        "Jemand hielt mich für eine gute Zuhörerin. In Wahrheit bin ich schrecklich neugierig.",
      ],
    ],
  ],
  [
    "Für welche kleine Sache, die du tust, hat sich noch nie jemand bedankt?",
    [
      [
        "katja",
        "Ich rufe nach einem gemeinsamen Abend noch mal den Menschen an, der am wenigsten gesagt hat.",
      ],
      [
        "hanna",
        "Ich setze mich bei jeder Generalprobe ganz hinten auf den schlechtesten Platz.",
      ],
      [
        "michael",
        "Ich hebe die verworfenen Entwürfe der Jungen auf. Und zeige sie ihnen ein Jahr später.",
      ],
    ],
  ],
];
export function Table() {
  const { s, edit, go } = useHub();
  const i = s.day,
    q = questions[i],
    mine = s.table?.[i];
  const [writing, W] = useState(false),
    [show, R] = useState(!!mine);
  return (
    <article className="box padded table">
      <div className="meshlabel">
        <I n="coffee" />
        Am langen Tisch
      </div>
      <h2>{q[0]}</h2>
      {mine && !writing && (
        <>
          <p className="written quote">{mine}</p>
          <Hint>Deine Antwort ist nur für dich.</Hint>
        </>
      )}
      {writing && (
        <TextForm
          label="Dein Gedanke"
          cache={"table" + i}
          initial={mine || ""}
          placeholder="Ich glaube …"
          button="Für mich behalten"
          onSubmit={(val) => {
            edit((d) => {
              d.table ??= {};
              d.table[i] = val;
            });
            R(true);
            W(false);
          }}
        />
      )}
      <div className="actions">
        {!writing && (
          <B variant={mine ? "plain" : "line"} onClick={() => W(true)}>
            {mine ? "Gedanken ändern" : "Antworten"}
          </B>
        )}
        <B
          variant="plain"
          end={show ? "chevron-down" : "arrow-right"}
          onClick={() => R(!show)}
        >
          {show ? "Weniger zeigen" : "Was andere denken"}
        </B>
      </div>
      {show && (
        <div>
          {q[1].map(([id, text]) => (
            <button
              key={id}
              className="cite"
              onClick={() => go("gespraeche", id)}
            >
              <Avatar id={id} size={45} />
              <span>
                „{text}“<small>{first(id)} · Privat schreiben ↗</small>
              </span>
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
const scenes = {
  hanna: [
    "stage",
    "Die beleuchtete Treppe und eine Bühnenprobe in einem Kaufhaus.",
  ],
  mina: ["radio", "Minas blaues Radio mit einem orangefarbenen Drehknopf."],
  noah: ["tape", "Ein Aufnahmegerät an der offenen Tür der alten Werkstatt."],
};
export function Art({ id }) {
  const art = scenes[id];
  return art ? (
    <div className={"art scene " + art[0]} role="img" aria-label={art[1]} />
  ) : null;
}
function Update({ id, lead, story }) {
  const { go, open } = useHub();
  return (
    <article className="box post">
      <By id={id} detail={lead} />
      <p>{story}</p>
      <Art id={id} />
      <div className="actions">
        <B
          variant="plain"
          icon="message-circle"
          onClick={() => go("gespraeche", id)}
        >
          {first(id)} schreiben
        </B>
        <B
          variant="plain"
          end="arrow-up-right"
          onClick={() => open("person", id)}
        >
          Über {first(id)}
        </B>
      </div>
    </article>
  );
}
export function Daily() {
  const { s, go, open } = useHub();
  return s.day === 1 ? (
    <>
      <Update
        id="hanna"
        lead="Aus der Probe · vor 9 Min."
        story="Das ist die Treppe von gestern. Jemand aus dem Publikum hat mir nach der Probe gesagt, der schönste Moment sei der gewesen, als er sich verlaufen hat. Jetzt überlege ich, ob wir das Stück schon beim Reinkommen anfangen lassen."
      />
      <section className="box padded cream">
        <By id="michael" detail="Was daraus wurde · heute früh" />
        <h2>„So redet mein Vater nicht.“</h2>
        <p>{postBy("michael").note}</p>
        <B
          end="arrow-right"
          variant="line"
          onClick={() => go("gespraeche", "michael")}
        >
          Michael schreiben
        </B>
      </section>
      <Table />
    </>
  ) : (
    <>
      <Update
        id="noah"
        lead="Am letzten Abend · vor 22 Min."
        story={postBy("noah").note}
      />
      <Table />
      <Update
        id="mina"
        lead="Ein kleiner Erfolg · vor 1 Std."
        story="Papa hat gestern gefragt, ob ich ihm noch ein zweites Radio bauen kann. Ich wollte wissen, was mit dem ersten nicht stimmt. Er sagt, sein Nachbar hört immer mit und würde auch gern mal den Sender aussuchen."
      />
    </>
  );
}
