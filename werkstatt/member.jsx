import React, { useState } from "react";
import { RoundLink } from "./change";
import {
  P,
  B,
  I,
  cx,
  Head,
  Columns,
  Lock,
  SmallHelp,
  Field,
  Person,
  Purpose,
  Evidence,
  expiry,
} from "./ui";
import {
  bake,
  fieldsFor,
  labels,
  ready,
  selection,
  isExample,
  isStage,
  artWork,
} from "./exchange.mjs";

export function Compose({
  m,
  go,
  draft: input,
  patch: update,
  reflection,
  note,
  kind,
  setKind,
  preview,
  send,
  permission,
  resetText,
}) {
  const draft =
    kind === "idea"
      ? { idea: input.idea, question: input.ideaQuestion || "" }
      : input;
  const patch = (changes) => {
    if (kind === "idea" && Object.hasOwn(changes, "question")) {
      const { question, ...rest } = changes;
      update({ ...rest, ideaQuestion: question });
    } else update(changes);
  };
  const value = selection(kind, draft);
  const example = isExample(m) || isStage(m);
  const change = (k, v) => patch({ [k]: v });
  const sample = isStage(m)
    ? kind === "experience"
      ? artWork
      : {
          idea: "Ich würde die Spielerinnen je ein eigenes Motiv wählen lassen.",
          question: "Wer entscheidet bei euch über das Bild?",
        }
    : kind === "experience"
      ? bake
      : {
          idea: "Wer käme mit, wenn die Abfahrt erst nach der Vorstellung wäre?",
          question:
            "Wie viel Zeit bleibt dann noch für den Anschluss am Bahnhof?",
        };
  const has = fieldsFor(kind).some((k) => draft[k].trim());
  const useNote = (k) => change(k, (draft[k] ? draft[k] + "\n" : "") + note);
  if (preview && ready(value))
    return (
      <Columns
        aside={
          <>
            <div className="paper asidecard">
              <Purpose m={m} full={false} />
            </div>
            <div className="asidecard paper">
              <I n="eye-off" size={23} />
              <h3>Das bleibt bei dir</h3>
              <P>
                Dein Gespräch mit Mesh, private Notizen, Kontakte und die
                übrigen Beiträge erscheinen hier nicht. Dein Name steht erst
                nach einem zweiten Ja dabei.
              </P>
            </div>
          </>
        }
      >
        <Head back={["Text weiterbearbeiten", () => go("antwort")]}>
          So sieht {m.person} dich
        </Head>
        <div className="paper asidecard">
          <div className="caption flex">
            <I n="eye" size={17} /> Vorschau für {m.org} · {m.role}
          </div>
          <Evidence card={value} />
          <div className="scope">
            <strong>Genau dieser Text, für diese eine Stelle.</strong>
            <p>
              Die Freigabe endet nach sieben Tagen oder sobald du sie
              zurückziehst. Achte auf Namen und vertrauliche Details. Bereits
              gelesene oder kopierte Texte lassen sich nicht zurückholen.
            </p>
            <small>
              Lokale Probe · Die Freigabe gilt hier nur im offenen Fenster.
            </small>
          </div>
          <div className="actions">
            <B end="arrow-right" onClick={() => send(value)}>
              Für diese Stelle freigeben
            </B>
            <B variant="outline" onClick={() => go("antwort")}>
              Ändern
            </B>
            <B variant="plain" onClick={() => go("heute")}>
              Später
            </B>
          </div>
        </div>
      </Columns>
    );
  return (
    <Columns
      aside={
        <>
          <section className="paper asidecard">
            <Purpose m={m} full={false} />
            <h4>{m.title}</h4>
            <p>{m.scene}</p>
            <B variant="link" end="arrow-right" onClick={() => go("aufgabe")}>
              Die ganze Aufgabe
            </B>
          </section>
          {permission}
        </>
      }
    >
      <Head back={["Zur Frage", () => go("aufgabe")]}>
        Was möchtest du zeigen?
      </Head>
      <section className="paper asidecard">
        <Lock>Privater Entwurf</Lock>
        <div className="segments">
          {[
            ["experience", "Eine Erfahrung"],
            ["idea", "Ein Gedanke"],
          ].map(([v, s]) => (
            <button
              key={v}
              aria-pressed={kind === v}
              onClick={() => setKind(v)}
            >
              {s}
            </button>
          ))}
        </div>
        <P>
          {kind === "experience"
            ? "Erzähl von einer Situation, die dich an diese Frage erinnert. Sie darf aus einer ganz anderen Welt kommen."
            : "Eine Idee zum Fall reicht. Das Team sieht, dass du einen Vorschlag machst. Ob du damit schon Erfahrung hast, bleibt offen."}
        </P>
        {example && !has && (
          <button className="hint" onClick={() => patch(sample)}>
            <I n="pen-line" size={17} />
            {kind === "experience"
              ? isStage(m)
                ? "Beispiel aus dem Atelier einsetzen"
                : "Beispiel aus der Backstube einsetzen"
              : "Beispielgedanken einsetzen"}
          </button>
        )}
        {fieldsFor(kind).map((k) => (
          <div key={k}>
            <Field
              label={
                labels[k] +
                (["ai", "question"].includes(k) ? " (optional)" : "")
              }
              value={draft[k]}
              set={(v) => change(k, v)}
              rows={k === "question" ? 2 : 3}
              placeholder={
                k === "choice"
                  ? "Ich habe mich dafür entschieden, …"
                  : k === "question"
                    ? "Bevor wir uns treffen, würde ich gern wissen …"
                    : ""
              }
            />
            {note &&
              k === "experience" &&
              draft[k].length + note.length + (draft[k] ? 1 : 0) <= 500 &&
              !draft[k].includes(note) && (
                <SmallHelp title="Meinen privaten Satz verwenden">
                  <P className="writing">{note}</P>
                  <B variant="link" icon="plus" onClick={() => useNote(k)}>
                    Diesen Satz in den Entwurf einfügen
                  </B>
                </SmallHelp>
              )}
            {k === "idea" && reflection.thought && !draft[k] && (
              <SmallHelp title="Meinen ersten Gedanken verwenden">
                <P className="writing">{reflection.thought}</P>
                <B variant="link" onClick={() => change(k, reflection.thought)}>
                  In den Entwurf übernehmen
                </B>
              </SmallHelp>
            )}
          </div>
        ))}
        <div className="actions">
          <B icon="eye" disabled={!ready(value)} onClick={() => go("vorschau")}>
            Vorschau ansehen
          </B>
          {has && (
            <B variant="plain" onClick={resetText}>
              Entwurf verwerfen
            </B>
          )}
        </div>
        <small>
          Die Vorschau teilt noch nichts. Die Angaben sind eine eigene
          Schilderung, kein geprüfter Nachweis.
        </small>
      </section>
    </Columns>
  );
}
export function Chat({ m, s, side, dispatch, go }) {
  const [txt, setTxt] = useState("");
  const company = side === "team";
  return (
    <section className="paper asidecard">
      <div className="flex caption">
        <I n="handshake" size={20} />
        Beide haben Ja gesagt
      </div>
      <h2>{company ? s.contact : m.person} und du</h2>
      <P>Ihr könnt jetzt in dieser Probe direkt miteinander sprechen.</P>
      <RoundLink s={s} team={company} go={go} />
      <div aria-live="polite" className="direct">
        {s.messages.map((item, i) => (
          <div key={i} className={cx("bubble", item.by === side && "own")}>
            <b>{item.by === side ? "Du" : company ? s.contact : m.person}</b>
            <p className="writing">{item.text}</p>
          </div>
        ))}
      </div>
      <Field
        label={"Nachricht an " + (company ? s.contact : m.person)}
        rows={3}
        value={txt}
        set={setTxt}
      />
      <div className="actions">
        <B
          icon="send"
          disabled={!txt.trim()}
          onClick={() => {
            dispatch({ type: "say", by: side, text: txt });
            setTxt("");
          }}
        >
          Im Beispiel antworten
        </B>
      </div>
      <small>
        Kein Versand nach außen. Im Rollenwechsel kannst du die Antwort lesen.
      </small>
    </section>
  );
}
export function Connection({ m, go, share: s, dispatch, withdraw, decline }) {
  const [alias, setAlias] = useState("");
  if (!s)
    return (
      <Columns
        aside={
          <div className="paper asidecard">
            <Purpose m={m} />
          </div>
        }
      >
        <Head>Meine Freigabe</Head>
        <div className="paper asidecard">
          <h2>Aktuell ist nichts freigegeben.</h2>
          <p>Du kannst die Frage des Teams ansehen und in Ruhe entscheiden.</p>
          <B onClick={() => go("aufgabe")} end="arrow-right">
            Zur Frage
          </B>
        </div>
      </Columns>
    );
  const r = s.reply;
  const waiting = !r,
    open = !!s.contact;
  return (
    <Columns
      aside={
        <>
          <section className="paper asidecard">
            <I n="eye" size={22} />
            <h3>Freigabe für {m.org}</h3>
            <P>
              {m.role}
              <br />
              Bis {expiry(s.until)}
            </P>
            <B variant="link" end="arrow-up-right" onClick={() => go("firma")}>
              Als Team ansehen
            </B>
            <B variant="link" className="danger" onClick={withdraw}>
              Freigabe zurückziehen
            </B>
            <small>
              Mit dem Zurückziehen verschwindet auch ein gemeinsames Gespräch
              aus der Probe. Ein eigens behaltenes Fremdbild bleibt nur in
              deiner privaten Notiz.
            </small>
          </section>
          <section className="paper asidecard">
            <Purpose m={m} full={false} />
            <B variant="link" onClick={() => go("aufgabe")} end="arrow-right">
              Zur Aufgabe
            </B>
          </section>
        </>
      }
    >
      <Head>
        {open
          ? "Ihr seid verbunden"
          : waiting
            ? "Dein Text ist freigegeben"
            : "Eine Einladung"}
      </Head>
      {open && <Chat m={m} s={s} side="ich" dispatch={dispatch} go={go} />}
      {waiting ? (
        <div className="paper asidecard">
          <Person m={m} />
          <h2>Wie liest sich das von der anderen Seite?</h2>
          <p>
            {m.person} sieht nur den Text unten. Deinen Namen und deine Notizen
            kennt das Team nicht. Wechsle die Perspektive und entscheide, was du
            als Team fragen würdest.
          </p>
          <B end="arrow-right" onClick={() => go("firma")}>
            Als {m.org} ansehen
          </B>
        </div>
      ) : (
        <section className="paper asidecard">
          <Person m={m} />
          <h2>
            {open ? "So fing es an." : "Darüber möchte ich mit dir sprechen."}
          </h2>
          <small>Diese Stelle in deinem Text hat {m.person} ausgewählt</small>
          <blockquote className="writing">
            „{s.card.fields[r.basis]}“
          </blockquote>
          <p>
            <b>Für die Aufgabe ist uns wichtig</b>
            <br />
            {r.criterion}
          </p>
          <p className="writing">{r.text}</p>
          {!open && (
            <>
              <Field
                label="So soll das Team mich ansprechen"
                help="Ein Vorname oder ein Pseudonym reicht. Erst wenn du zustimmst, wird er sichtbar."
                placeholder="Zum Beispiel Alex"
                single
                limit={30}
                value={alias}
                set={setAlias}
              />
              <div className="actions">
                <B
                  icon="handshake"
                  disabled={!alias.trim()}
                  onClick={() => dispatch({ type: "accept", alias })}
                >
                  Ja, ich möchte sprechen
                </B>
                <B variant="plain" onClick={decline}>
                  Nein, danke
                </B>
              </div>
              <small>
                Bei einem Nein ziehst du die Freigabe gleich mit zurück. Es
                erscheint kein Name.
              </small>
            </>
          )}
        </section>
      )}
      <section className="paper asidecard">
        <div className="caption">Das sieht das Team</div>
        <Evidence card={s.card} contact={s.contact} basis={r?.basis} />
        <div className="actions">
          <B variant="outline" end="arrow-up-right" onClick={() => go("firma")}>
            Zur Unternehmensseite
          </B>
          <B className="danger" variant="plain" onClick={withdraw}>
            Zurückziehen
          </B>
        </div>
      </section>
    </Columns>
  );
}
