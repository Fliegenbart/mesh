import React, { useState } from "react";
import {
  P,
  B,
  I,
  Head,
  Columns,
  Field,
  Person,
  Purpose,
  Evidence,
  expiry,
  MissionArt,
} from "./ui";
import { Chat } from "./member";
import {
  isExample,
  isStage,
  validMission,
  bake,
  artWork,
  sampleReply,
} from "./exchange.mjs";

const fields = [
  ["org", "Unternehmen", 64],
  ["person", "Wer antwortet persönlich?", 32],
  ["role", "Welche Stelle ist offen?", 80],
  ["place", "Arbeitsort, Arbeitszeit und Präsenz", 110],
  ["salary", "Vergütung mit Bezugszeitraum", 112],
  ["title", "Welche konkrete Frage stellt ihr?", 108],
  ["scene", "Vor welcher Entscheidung standet ihr?"],
  ["decision", "Wie habt ihr entschieden und warum?"],
  ["follow", "Was bleibt offen? Was könnte euch umstimmen?"],
  ["goal", "Worüber soll diese Person in den ersten 90 Tagen entscheiden?"],
];
export function EditMission({ m, save, go, build, setBuild }) {
  const form = build || m;
  const empty = () =>
    setBuild({
      ...Object.fromEntries(fields.map(([k]) => [k, ""])),
      criteria: ["", "", ""],
    });
  const change = (k, v) => setBuild({ ...form, [k]: v });
  function publish() {
    if (!validMission(form)) return;
    save({
      ...Object.fromEntries(fields.map(([k]) => [k, form[k].trim()])),
      criteria: form.criteria.map((v) => v.trim()),
      id: "entwurf-" + Date.now(),
    });
  }
  return (
    <Columns
      aside={
        <>
          <div className="paper asidecard">
            <h3>Das Team macht den Anfang.</h3>
            <p>
              Nimm eine Entscheidung, die ihr schon getroffen habt. Zeige den
              Menschen, wer bei euch mitreden darf und wo ihr euch geirrt haben
              könntet.
            </p>
            <p>
              Der Fall sollte sich ohne vertrauliche Daten erzählen lassen.
              Niemand soll eine offene Aufgabe für euch gratis lösen.
            </p>
          </div>
          <div className="paper asidecard">
            <h3>In dieser Probe</h3>
            <P>
              Du ersetzt nur die Beispielaufgabe in diesem Fenster. Bereits
              geschriebene Antwortentwürfe zur alten Aufgabe werden verworfen.
              Ein Neuladen bringt die ursprüngliche Geschichte zurück.
            </P>
          </div>
        </>
      }
    >
      <Head back={["Zum Team", () => go("firma")]}>Eure Aufgabe</Head>
      <div className="paper asidecard">
        <div className="actions first">
          <B variant="outline" icon="plus" onClick={empty}>
            Leeres Formular
          </B>
          <B variant="plain" icon="rotate-ccw" onClick={() => setBuild(null)}>
            Änderungen verwerfen
          </B>
        </div>
        {fields.map(([k, label, n]) => (
          <Field
            key={k}
            label={label}
            single={!!n}
            limit={n || 500}
            value={form[k]}
            set={(v) => change(k, v)}
          />
        ))}
        <h3>Worüber wollt ihr sprechen?</h3>
        <P>
          Drei Dinge, die in dieser Rolle wichtig sind und die man an Beispielen
          besprechen kann.
        </P>
        {form.criteria.map((v, i) => (
          <Field
            key={i}
            label={"Kriterium " + (i + 1)}
            value={v}
            set={(x) =>
              change(
                "criteria",
                form.criteria.map((old, j) => (j === i ? x : old)),
              )
            }
            limit={115}
            single
          />
        ))}
        <small>
          Füll alle Felder aus und wähle drei unterschiedliche Kriterien. Nur
          für diese lokale Probe.
        </small>
        <div className="actions">
          <B
            disabled={!validMission(form) || !build}
            onClick={publish}
            end="arrow-right"
          >
            Im Beispielstream zeigen
          </B>
          <B variant="plain" onClick={() => go("firma")}>
            Zurück
          </B>
        </div>
      </div>
    </Columns>
  );
}
function Interview({ s, m, dispatch, decline }) {
  const [criterion, setCriterion] = useState(""),
    [basis, setBasis] = useState(""),
    [text, set] = useState("");
  const f = s.card.fields;

  const canned =
    (isExample(m) &&
      (f.choice === bake.choice ||
        f.idea ===
          "Wer käme mit, wenn die Abfahrt erst nach der Vorstellung wäre?")) ||
    (isStage(m) &&
      (f.choice === artWork.choice ||
        f.idea ===
          "Ich würde die Spielerinnen je ein eigenes Motiv wählen lassen."));
  const invite = () => dispatch({ type: "invite", criterion, basis, text });
  return (
    <section className="paper asidecard">
      <div className="caption flex">
        <I n="eye" size={18} />
        {m.role} · Freigabe bis {expiry(s.until)}
      </div>
      <h2>Woran möchtest du anknüpfen?</h2>
      <Evidence card={s.card} basis={basis} pick={setBasis} />
      <small className="evidencenote">
        {s.card.kind === "experience"
          ? "Eigene Schilderung · Die Angaben sind nicht unabhängig geprüft."
          : "Ein Gedanke zum Beispiel, keine bisherige Arbeitserfahrung."}
      </small>
      <fieldset>
        <legend>Worum soll es dabei in der Rolle gehen?</legend>
        <div className="options">
          {m.criteria.map((k, i) => (
            <button
              key={i}
              aria-pressed={k === criterion}
              onClick={() => setCriterion(k)}
            >
              {k}
            </button>
          ))}
        </div>
      </fieldset>
      {criterion && (
        <div className="scope">
          <strong>Damit noch nicht geklärt</strong>
          <ul>
            {m.criteria
              .filter((k) => k !== criterion)
              .map((k) => (
                <li key={k}>{k}</li>
              ))}
          </ul>
          <small>
            Was müsstet ihr darüber noch erfahren? Lass die Person auch eure
            Arbeitsweise prüfen.
          </small>
        </div>
      )}

      <Field
        label={
          f.question
            ? "Wie beantwortest du die Frage und was möchtest du selbst wissen?"
            : "Was kannst du anbieten und was möchtest du selbst wissen?"
        }
        value={text}
        set={set}
        rows={5}
        placeholder="Dein Beispiel erinnert mich an … Ich könnte dir zeigen, wie wir …"
      />
      {canned && !text && (
        <button
          className="hint"
          onClick={() =>
            set(
              isStage(m)
                ? "Bei uns können Ensemble und Intendanz den Druck stoppen. Wie würdest du Bedenken einholen, wenn es nur noch einen Tag bis zum Druck gibt? Ich zeige dir gern unsere Freigaberunde."
                : sampleReply,
            )
          }
        >
          <I n="pen-line" size={17} />
          Beispiel für eine Rückfrage
        </button>
      )}
      <div className="actions">
        <B
          disabled={!basis || !criterion || !text.trim()}
          end="arrow-right"
          onClick={invite}
        >
          Zum Gespräch einladen
        </B>
        <B variant="plain" onClick={decline}>
          Freigabe schließen
        </B>
      </div>
      <small>
        Das ist dein Ja als Team. Erst wenn die Person auch zustimmt, siehst du
        ihren gewählten Namen. Die Einladung bleibt in der Probe.
      </small>
    </section>
  );
}

export function Team({ m, s, go, dispatch, decline, edit, canEdit }) {
  const r = s?.reply;
  const person = s?.contact;
  return (
    <Columns
      cls="team"
      aside={
        <>
          <section className="paper asidecard">
            <Purpose m={m} />
            <h4>Gesprächskriterien</h4>
            <ol className="criteria">
              {m.criteria.map((k, i) => (
                <li key={i}>
                  <span>{i + 1}</span>
                  {k}
                </li>
              ))}
            </ol>
            {canEdit ? (
              <B variant="link" icon="pencil" onClick={edit}>
                Eigene Aufgabe formulieren
              </B>
            ) : (
              <small>
                Die Aufgabe bleibt während der Freigabe unverändert.
              </small>
            )}
          </section>
          <section className="paper asidecard">
            <I n="eye-off" size={24} />
            <h3>Was du hier nicht siehst</h3>
            <P>
              Wer die Frage gelesen hat, wer überlegt, was andere im Kreis
              schreiben und worüber sie mit Mesh sprechen.
            </P>
            <P>
              Wer etwas teilt, kann die Freigabe zurückziehen. Auch dann
              verschwindet der Text aus eurer Ansicht.
            </P>
          </section>
        </>
      }
    >
      <Head
        info={
          location.hash === "#stadtlinie" && s && !s.contact
            ? "Du spielst Nora. Jemand hat für eure Stelle eine Erfahrung freigegeben. Der Fall und alle Beteiligten sind erfunden."
            : "Du siehst die Probe aus Sicht des Teams."
        }
      >
        Bei {m.org}
      </Head>
      <div className="switchline">
        <Person m={m} />
        <B
          variant="outline"
          icon="user-round"
          onClick={() => go(s ? "kontakt" : "heute")}
        >
          Zur eigenen Sicht
        </B>
      </div>
      {!s ? (
        <>
          <div className="paper asidecard introempty">
            <div className="caption flex">
              <I n="inbox" size={19} />
              Freigegebene Antworten
            </div>
            <h2>Noch hat niemand etwas geteilt.</h2>
            <p>
              Du siehst hier nur, was ein Mensch ausdrücklich für diese Stelle
              ausgewählt hat. Du kannst im Kreis keine Personen suchen.
            </p>
            <B end="arrow-right" onClick={() => go("aufgabe")}>
              Die andere Seite ausprobieren
            </B>
            <a
              className="quicklink"
              href="#stadtlinie"
              target="_blank"
              rel="noopener noreferrer"
            >
              Mit einer Beispielantwort starten{" "}
              <I n="arrow-up-right" size={17} />
              <small>Öffnet eine eigene Probe in einem neuen Tab.</small>
            </a>
          </div>
          <section className="paper feeditem">
            <div className="caption">Eure Frage im Stream</div>
            <h2>{m.title}</h2>
            <p>{m.scene}</p>
            <MissionArt m={m} />
            <h3>So habt ihr entschieden</h3>
            <p className="writing">{m.decision}</p>
            <p className="writing">{m.follow}</p>
            <div className="jobmobile">
              <Purpose m={m} />
            </div>
            <div className="actions">
              <B variant="outline" icon="pencil" onClick={edit}>
                Aufgabe bearbeiten
              </B>
              <B variant="plain" onClick={() => go("heute")}>
                Im Stream ansehen
              </B>
            </div>
          </section>
        </>
      ) : (
        <>
          {person && (
            <Chat m={m} s={s} side="team" dispatch={dispatch} go={go} />
          )}
          {r && !person && (
            <div className="paper asidecard sage">
              <h2>Jetzt entscheidet die andere Seite.</h2>
              <p className="writing">{r.text}</p>
              <div className="actions">
                <B end="arrow-right" onClick={() => go("kontakt")}>
                  Einladung als Mitglied ansehen
                </B>
                <B
                  variant="plain"
                  onClick={() => dispatch({ type: "cancelInvite" })}
                >
                  Einladung zurückziehen
                </B>
              </div>
            </div>
          )}
          {r && (
            <section className="paper asidecard">
              <div className="caption flex">
                <I n="eye" size={18} />
                {m.role} · Freigabe bis {expiry(s.until)}
              </div>
              <Evidence card={s.card} contact={person} basis={r?.basis} />
              <small>
                {s.card.kind === "experience"
                  ? "Selbstauskunft · Die Angaben sind nicht unabhängig geprüft."
                  : "Ein Gedanke zum Beispiel, keine bisherige Arbeitserfahrung."}
              </small>
              {r && (
                <>
                  <h4>Dein Gesprächsanlass</h4>
                  <p>{r.criterion}</p>
                </>
              )}
            </section>
          )}
          {!r && (
            <Interview s={s} m={m} dispatch={dispatch} decline={decline} />
          )}
          {r && (
            <B variant="link" onClick={decline}>
              Freigabe schließen
            </B>
          )}
        </>
      )}
    </Columns>
  );
}
