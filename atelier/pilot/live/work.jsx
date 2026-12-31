import React, { useState } from "react";
import {
  useMesh,
  B,
  I,
  Hint,
  Blank,
  Row,
  Choose,
  local,
  setLocal,
  short,
  topics,
} from "./base";
import {
  Case,
  Teaser,
  Card,
  Back,
  Field,
  fieldNames,
  labels,
  lenses,
  useDraft,
  status,
} from "./case";
export { WorkRoom } from "./room";
function useQuestions() {
  const { s, say } = useMesh();
  const key = "kreis-beruf-" + s.uid;
  const [which, set] = useState(() => local(key, ""));
  return [
    which,
    (value) => {
      if (setLocal(key, value || null)) {
        set(value);
        say(
          value
            ? "Für deinen Stream in diesem Browser gemerkt."
            : "Dein Stream gehört wieder nur dem Kreis.",
        );
      } else say("Dein Browser lässt das Speichern gerade nicht zu.");
    },
  ];
}
export function Interests({ small = false }) {
  const [which, save] = useQuestions();
  return (
    <div className="work-interest">
      <Choose
        label={
          small
            ? "Worüber würdest du mit einem Team nachdenken?"
            : "Welche Teamfragen möchtest du unter „Heute“ sehen?"
        }
        options={{
          "": "Keine im Stream",
          all: "Alle Fragen von Teams",
          ...lenses,
        }}
        value={which}
        change={save}
      />
      <Hint>
        Deine Wahl bleibt in diesem Browser. Teams erfahren nichts davon.
      </Hint>
    </div>
  );
}
function TeamLink() {
  return (
    <a
      className="team-link"
      target="_blank"
      rel="noopener noreferrer"
      href="/team"
    >
      Für Unternehmen <I n="arrow-up-right" size={16} />
    </a>
  );
}
export function WorkDoor() {
  const { s, go } = useMesh();
  const { tasks, grants } = s.work || { tasks: [], grants: [] };
  return (
    <section className="box padded work-door">
      <div className="meshlabel">
        <I n="briefcase-business" size={18} />
        Fragen von Teams
      </div>
      <h2>Würdest du das genauso entscheiden?</h2>
      <p>
        Schau einem Team bei einer schwierigen Entscheidung über die Schulter.
        Vielleicht kannst du etwas beitragen, das dir bisher selbstverständlich
        vorkam.
      </p>
      {grants.length > 0 && (
        <Row
          icon="handshake"
          title="Dein Austausch mit Teams"
          sub={
            grants.length + " aktive Freigabe" + (grants.length > 1 ? "n" : "")
          }
          click={() => go("teams")}
        />
      )}
      <div className="actions">
        <B variant="line" end="arrow-right" onClick={() => go("teams")}>
          {tasks.length ? "Fragen ansehen" : "Themen wählen"}
        </B>
        <TeamLink />
      </div>
    </section>
  );
}
export function WorkToday() {
  const { s, go } = useMesh();
  const [which] = useQuestions();
  if (!which || !s.work) return null;
  const { tasks, grants } = s.work;
  const t = tasks.find(
    (t) =>
      !t.inactive &&
      (which === "all" || t.lens === which) &&
      !grants.some((g) => g.task === t.id),
  );
  if (!t) return null;
  return (
    <div className="work-today">
      <Teaser
        t={t}
        side={
          <B variant="plain" onClick={() => go("teams")}>
            Deine Themen
          </B>
        }
      />
    </div>
  );
}
export function Tasks() {
  const { s, go, unread } = useMesh();
  const { grants, tasks } = s.work;
  const open = tasks.filter(
    (t) => !t.inactive && !grants.some((g) => g.task === t.id),
  );
  return (
    <div className="stack work-list">
      <Back route="chancen">Möglichkeiten</Back>
      {!!grants.length && (
        <section className="box padded">
          <h2>Dein Austausch</h2>
          {grants.map((g) => {
            const t = tasks.find((t) => t.id === g.task);
            return (
              t && (
                <Row
                  key={g.id}
                  icon={g.reply ? "message-circle" : "file-text"}
                  title={t.title}
                  sub={t.org + " · " + status(g)}
                  unread={unread.some((e) => e.route === "kontakt/" + g.id)}
                  click={() => go("kontakt", g.id)}
                />
              )
            );
          })}
        </section>
      )}
      <section className="box padded grass">
        <h2>
          {tasks.length
            ? "Eine Frage zuerst."
            : "Noch keine Frage von einem Team."}
        </h2>
        <p>
          {tasks.length
            ? "Du kannst erst selbst nachdenken und dann die Entscheidung des Teams lesen."
            : "Sobald ein eingeladenes Team eine Entscheidung teilt, findest du sie hier."}{" "}
          Beim Lesen und Überlegen bleibst du für das Team unsichtbar.
        </p>
        <Interests />
      </section>
      {open.map((t) => (
        <Teaser key={t.id} t={t} />
      ))}
      {!tasks.length && (
        <section className="box padded example-case">
          <span className="meshlabel">
            <I n="book-open" />
            Ein erfundenes Beispiel
          </span>
          <h2>Würdest du den letzten Bus streichen?</h2>
          <p>
            Im Bus um 22:04 Uhr sitzen meistens nur zwei Leute. Die Haltestelle
            liegt vor dem Theater. Was würdest du vor einer Entscheidung wissen
            wollen?
          </p>
          <details>
            <summary>Was hier leicht untergeht</summary>
            <p>
              Der Vorhang fällt um 22:10 Uhr. Die Menschen, die sechs Minuten zu
              spät kommen, fehlen in jeder Fahrgastzählung. Ist dir in deiner
              Arbeit schon einmal etwas Ähnliches aufgefallen?
            </p>
          </details>
        </section>
      )}
      <section className="box padded">
        <h3>Arbeitest du in einem Team?</h3>
        <p>
          Teile eine Entscheidung, die euch wirklich beschäftigt. Für
          Unternehmen gibt es einen eigenen Zugang.
        </p>
        <TeamLink />
      </section>
    </div>
  );
}
export function Gone({ team = false }) {
  const { go } = useMesh();
  return (
    <Blank
      title="Hier ist nichts mehr offen."
      button={
        <B variant="line" onClick={() => go("teams")}>
          Zur Übersicht
        </B>
      }
    >
      {team
        ? "Eine Antwort kann abgelaufen oder zurückgezogen sein."
        : "Diese Frage oder Freigabe ist abgelaufen oder wurde zurückgezogen."}
    </Blank>
  );
}
function Refer({ t }) {
  const { say } = useMesh(),
    [visible, show] = useState(false);
  const url = location.origin + "/#aufgabe/" + t.id;
  return (
    <details className="work-refer">
      <summary>Ich kenne jemanden</summary>
      <p>
        Gib den internen Link an jemanden aus dem Kreis weiter. Nur wer schon
        dazugehört, kann die Frage öffnen. Du verrätst dem Team keinen Namen.
      </p>
      <B
        variant="line"
        icon="copy"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            say("Link für den Kreis kopiert.");
          } catch {
            show(true);
          }
        }}
      >
        Internen Link kopieren
      </B>
      {visible && (
        <input
          aria-label="Interner Link"
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
      )}
    </details>
  );
}
export function TaskPage({ id }) {
  const { s, go } = useMesh();
  const t = s.work.tasks.find((t) => t.id === id),
    g = s.work.grants.find((g) => g.task === id);
  const [v, set] = useDraft("work-card-" + id, { kind: "idea" });
  const [writing, write] = useState(!!v.idea);
  if (!t) return <Gone />;
  return (
    <div className="stack work-list">
      <Back />
      <Case t={t}>
        {!g && (
          <div className="own-first">
            {writing ? (
              <>
                <Field
                  label="Was fällt dir als Erstes ein?"
                  value={v.idea}
                  update={(idea) => set({ idea })}
                  placeholder="Bevor ich mich entscheide, würde ich …"
                />
                <Hint>
                  Nur in diesem Fenster. Bis zur Freigabe sieht das Team nichts.
                </Hint>
              </>
            ) : (
              <B variant="line" icon="pen-line" onClick={() => write(true)}>
                Erst selbst überlegen
              </B>
            )}
          </div>
        )}
      </Case>
      <section className="box padded">
        {g ? (
          <Row
            title={status(g)}
            sub={t.org}
            icon="message-circle"
            click={() => go("kontakt", g.id)}
          />
        ) : (
          <>
            <h2>Was kennst du aus deiner Welt?</h2>
            <p>
              Ein Gedanke genügt. Oder erzähl von einer ähnlichen Entscheidung,
              die du selbst getroffen hast. Das kann aus einer ganz anderen
              Arbeit kommen.
            </p>
            <B end="arrow-right" onClick={() => go("antwort", id)}>
              Antwort vorbereiten
            </B>
            <Hint>
              Du bestimmst nach der Vorschau, ob du etwas teilst. Auch bei einer
              offenen Stelle ist das noch keine Bewerbung.
            </Hint>
          </>
        )}
        <Refer t={t} />
      </section>
    </div>
  );
}
export function ShowCard({ id }) {
  const { s, go, busy, run } = useMesh();
  const t = s.work.tasks.find((t) => t.id === id),
    g = s.work.grants.find((g) => g.task === id);
  const [v, set, forget] = useDraft("work-card-" + id, { kind: "idea" });
  const [preview, show] = useState(false);
  if (!t || t.inactive) return <Gone />;
  if (g)
    return (
      <div className="box padded">
        <Row
          icon="check"
          title="Zur freigegebenen Antwort"
          click={() => go("kontakt", g.id)}
        />
      </div>
    );
  const kind = v.kind,
    keys = fieldNames[kind],
    fields = Object.fromEntries(
      keys.filter((k) => v[k]?.trim()).map((k) => [k, v[k].trim()]),
    );
  const ok = kind === "idea" ? fields.idea : fields.experience && fields.choice;
  const help = {
    experience:
      "Was war damals los? Erzähl ohne echte Namen oder vertrauliche Zahlen.",
    choice:
      "Was hast du entschieden, was ist passiert und was weißt du bis heute nicht?",
    ai: "Welchen Vorschlag hast du übernommen oder verworfen? Warum?",
    question:
      "Was möchtest du über die Entscheidung oder die Arbeit im Team wissen?",
    idea: "Wie würdest du an die Frage herangehen?",
  };
  return (
    <div className="stack work-list">
      <Back route={"aufgabe/" + id}>Zur Aufgabe</Back>
      <section className="box padded" key={String(preview)}>
        <span className="meshlabel">
          <I n={preview ? "eye" : "pen-line"} />
          {preview ? "So sieht es das Team" : "Nur für dich"}
        </span>
        <h2>{t.title}</h2>
        <p>
          {t.org} · {t.role}
        </p>
        {preview ? (
          <>
            <Card card={{ kind, fields }} />
            <p>
              Mesh gibt ausschließlich diese Antwort an {t.person} bei {t.org}{" "}
              frei. Sie gilt für diese eine Frage, höchstens sieben Tage. Bis zu
              deiner Zusage bleibt dein Name verborgen. Dein Text kann dich
              erkennbar machen.
            </p>
            <Hint>
              Du kannst jederzeit zurückziehen. Gelesenes lässt sich nicht
              zurückholen.{" "}
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="/datenschutz#teams"
              >
                Details zum Datenschutz
              </a>
            </Hint>
            <div className="actions">
              <B
                disabled={busy}
                onClick={() =>
                  run(
                    "workShare",
                    { task: id, kind, fields, confirmed: true },
                    (r) => {
                      forget();
                      go("kontakt", r.id);
                    },
                    "Nur für dieses Team freigegeben.",
                  )
                }
              >
                Für dieses Team freigeben
              </B>
              <B variant="plain" disabled={busy} onClick={() => show(false)}>
                Überarbeiten
              </B>
            </div>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (ok) {
                show(true);
                window.scrollTo(0, 0);
              }
            }}
          >
            <div className="work-options">
              {[
                ["idea", "Ein Gedanke"],
                ["experience", "Eigene Erfahrung"],
              ].map(([k, label]) => (
                <button
                  type="button"
                  aria-pressed={kind === k}
                  key={k}
                  onClick={() => set({ kind: k })}
                >
                  {label}
                </button>
              ))}
            </div>
            {keys.map((k) => (
              <Field
                key={k}
                label={labels[k]}
                optional={["ai", "question"].includes(k)}
                value={v[k]}
                update={(v) => set({ [k]: v })}
                placeholder={help[k]}
              />
            ))}
            <Hint>
              Bitte lass Namen, Kontaktdaten und sensible Informationen weg. Du
              kannst dein Pseudonym später für ein Gespräch freigeben.
            </Hint>
            <div className="actions">
              <B type="submit" end="arrow-right" disabled={!ok}>
                Vorschau ansehen
              </B>
              <B
                variant="plain"
                onClick={() => {
                  forget();
                  go("aufgabe", id);
                }}
              >
                Entwurf verwerfen
              </B>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
export function Kept() {
  const { s, run, confirm, close } = useMesh();
  if (!s.work?.notes?.length) return null;
  return (
    <section className="box padded">
      <div className="meshlabel">
        <I n="lock" />
        Nur für dich
      </div>
      <h2>Das ist einem Team aufgefallen</h2>
      {s.work.notes.map((n) => (
        <div key={n.id} className="kept-note">
          <b>
            {n.org} · {n.role}
          </b>
          <blockquote className="written">{n.seen}</blockquote>
          <p className="written">{n.question}</p>
          <B
            variant="plain"
            onClick={() =>
              confirm(
                "Rückmeldung entfernen?",
                "Deine private Kopie wird gelöscht. Ein laufender Austausch bleibt bestehen.",
                "Kopie löschen",
                () =>
                  run(
                    "workForget",
                    { id: n.id },
                    close,
                    "Private Kopie entfernt.",
                  ),
              )
            }
          >
            Private Kopie entfernen
          </B>
        </div>
      ))}
      <Hint>
        Auf deinen Wunsch gespeichert. In deiner Außenansicht ist hiervon nichts
        zu sehen.
      </Hint>
    </section>
  );
}
