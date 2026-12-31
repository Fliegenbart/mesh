import React, { useState } from "react";
import { dayWord, first, evidence, postBy } from "./data";
import {
  useHub,
  By,
  B,
  I,
  Hint,
  DayJump,
  Avatar,
  Row,
  Section,
  TextForm,
  notePreview,
  Save,
  Map,
} from "./shared";
import { Invitations } from "./outcomes";
import { paths, showHamburg } from "./journey";
import { Mirrors } from "./mirror";
import { PairRow } from "./people";
function Mast({ outside = false }) {
  const { go } = useHub();
  return (
    <div className="profiletop">
      <Avatar id="david" size="var(--profileface)" />
      <div>
        <h2>{outside ? "David Kern" : "David"}</h2>
        <div className="switch">
          <button aria-pressed={!outside} onClick={() => go("profil")}>
            Nur für mich
          </button>
          <button aria-pressed={outside} onClick={() => go("aussen")}>
            Außenansicht
          </button>
        </div>
      </div>
    </div>
  );
}
function Evidence({ id }) {
  const { s, go, open } = useHub();
  const n = s.notes[id];
  if (n?.external)
    return (
      <div>
        <By id={n.person} detail="Private Rückmeldung" />
        <p className="quiet">{n.ask}</p>
        <blockquote>„{n.source}“</blockquote>
      </div>
    );
  if (n)
    return (
      <div>
        <Hint>
          Aus deinem privaten Gespräch. Du hast die Beobachtung bestätigt.
        </Hint>
        <blockquote>{n.source}</blockquote>
        {n.last && <blockquote>{n.last}</blockquote>}
      </div>
    );
  if (id === "bridge")
    return (
      <>
        {s.pairs
          .filter((p) => p.aYes && p.bYes)
          .map((p) => (
            <PairRow key={p.id} p={p} />
          ))}
      </>
    );
  if (id === "listen")
    return (
      <>
        {Object.entries(s.chats)
          .filter(([id]) => postBy(id))
          .map(([k, list]) => (
            <Row
              key={k}
              id={k}
              title={"Dein Austausch mit " + first(k)}
              sub="Der private Wortlaut bleibt bei euch."
              go={() => go("gespraeche", k)}
            />
          ))}
      </>
    );
  return (
    <>
      <button className="cite" onClick={() => go("gespraeche", "lea")}>
        <Avatar id="lea" size={47} />
        <span>
          „Du hast mich gefragt, an welcher Zeile sie aufhören zu lesen. Das hat
          alles verändert.“<small>Lea · Rückmeldung aus der Schule</small>
        </span>
      </button>
      <button className="cite" onClick={() => go("gespraeche", "katja")}>
        <Avatar id="katja" size={47} />
        <span>
          „Du baust etwas, lange bevor klar ist, ob es geht. Dann lädst du
          jemanden ein, es auseinanderzunehmen.“
          <small>Katja · nach eurem Gespräch über Prognosen</small>
        </span>
      </button>
    </>
  );
}
export function Profile() {
  const { s, edit, open, go, toast } = useHub();
  const ids = s.evidence.filter((i) => !s.rejected.includes(i));
  return (
    <div className="stack">
      <article className="box profile">
        <Mast />
        <div className="padded">
          <div className="between">
            <div className="meshlabel">
              <I n="star" />
              Dein Fremdbild
            </div>
            <Hint>Privat</Hint>
          </div>
          <Mirrors />
          {ids.map((id) => {
            let it = s.notes[id] || evidence[id];
            let pub = s.public[id];
            return (
              <div className="reading" key={id}>
                <h2>{it.title}</h2>
                <p>{it.detail}</p>
                <Section>Worauf das basiert</Section>
                <Evidence id={id} />
                {s.approved[id] && (
                  <>
                    <Section>
                      {pub ? "In deiner Außenansicht" : "Deine private Fassung"}
                    </Section>
                    <p className="written">{s.approved[id]}</p>
                  </>
                )}
                <div className="actions">
                  <B end="arrow-right" onClick={() => open("review", id)}>
                    {s.approved[id] ? "Fassung bearbeiten" : "Vorschlag prüfen"}
                  </B>
                  {pub ? (
                    <B
                      variant="line"
                      onClick={() => {
                        edit((d) => delete d.public[id]);
                        toast("Aus der Außenansicht entfernt.");
                      }}
                    >
                      Freigabe zurückziehen
                    </B>
                  ) : (
                    <B
                      variant="plain"
                      onClick={() => {
                        edit((d) => d.rejected.unshift(id));
                        toast("Vorschlag ausgeblendet.");
                      }}
                    >
                      Passt nicht
                    </B>
                  )}
                </div>
              </div>
            );
          })}
          {!ids.length && (
            <p>
              Noch kein Satz, der zu dir passt? Du kannst in Ruhe weiterdenken.
            </p>
          )}
          <Hint>
            Das sind Deutungen, keine Bewertungen. Private Gespräche, Zitate und
            die Namen anderer werden nie automatisch in deine Außenansicht
            kopiert.
          </Hint>
          {s.rejected.length > 0 && (
            <B
              variant="plain"
              icon="rotate-ccw"
              onClick={() => edit((d) => (d.rejected = []))}
            >
              Ausgeblendete Vorschläge wieder zeigen
            </B>
          )}
        </div>
      </article>
      <section className="box padded">
        <h2>Wofür darf man dich fragen?</h2>
        <Row
          icon="handshake"
          title={s.availability}
          sub="Deine Bereitschaft für Anfragen ändern"
          go={() => open("availability")}
        />
        <Row
          icon="eye"
          title="So sehen dich andere"
          sub="Freigaben überprüfen"
          go={() => go("aussen")}
        />
        <Row
          icon="star"
          title="Ein Gedanke nur für dich"
          sub="Dein Gespräch mit Mesh"
          go={() => go("reden")}
        />
        <Row
          icon="bookmark"
          title={"Gespeichert (" + s.saved.length + ")"}
          go={() => go("gespeichert")}
        />
      </section>
      <section className="box padded grass">
        <h2>Wen hat dein Beitrag erreicht?</h2>
        <p>
          Lea hat dir eine Nachricht hinterlassen. Was danach passiert ist,
          siehst du im Rückblick.
        </p>
        <B end="arrow-right" onClick={() => go("karte")}>
          Was du angestoßen hast
        </B>
      </section>
      <button className="box demo" onClick={() => open("demo")}>
        <I n="play" size={17} />
        Prototyp · {dayWord[s.day]}
        <I n="ellipsis" />
      </button>
    </div>
  );
}
export function Review({ id }) {
  const { s, go, edit, close, toast } = useHub();
  const it = s.notes[id] || evidence[id];
  const [text, T] = useState(s.approved[id] ?? it.draft);
  const [review, R] = useState(false);
  const save = (pub) => {
    edit((d) => {
      d.approved[id] = text.trim();
      if (pub) d.public[id] = text.trim();
      else delete d.public[id];
    });
    if (pub) go("aussen");
    else close();
    toast(
      pub ? "In deiner Außenansicht freigegeben." : "Nur für dich gespeichert.",
    );
  };
  return (
    <>
      <h2>{review ? "Darf genau das raus?" : "Wie würdest du es sagen?"}</h2>
      {review ? (
        <>
          <p>So erscheint der Satz in der simulierten Außenansicht.</p>
          <div className="preview">
            <By asButton={false} id="david" detail={s.availability} />
            <p className="written">{text}</p>
          </div>
          <Hint>
            Nur dieser Wortlaut wird ergänzt. Prüfe, ob er ohne vertrauliche
            Namen oder Details auskommt. Du kannst ihn später zurückziehen.
          </Hint>
          <div className="actions">
            <B icon="eye" onClick={() => save(true)}>
              Für andere freigeben
            </B>
            <B variant="line" onClick={() => R(false)}>
              Noch ändern
            </B>
          </div>
        </>
      ) : (
        <>
          <p>Beschreibe in einem Satz, wann man an dich denken darf.</p>
          <label className="block">
            Mein Satz
            <textarea
              rows="5"
              maxLength="400"
              value={text}
              placeholder="Man darf mich fragen, wenn …"
              onChange={(e) => T(e.target.value)}
            />
          </label>
          <Hint>
            Niemand sieht deine Quellen. Wenn du eine sichtbare Fassung privat
            speicherst, ziehst du ihre Freigabe zurück.
          </Hint>
          <div className="actions">
            <B
              disabled={!text.trim()}
              onClick={() => R(true)}
              end="arrow-right"
            >
              Freigabe prüfen
            </B>
            <B
              disabled={!text.trim()}
              variant="line"
              onClick={() => save(false)}
            >
              Nur privat speichern
            </B>
          </div>
        </>
      )}
    </>
  );
}
export function NewOffer() {
  const { s, close, edit } = useHub();
  return (
    <>
      <h2>Wofür bist du offen?</h2>
      <p>
        Diese Angabe steht in deiner Außenansicht. Sie steuert, welche
        Gelegenheiten du zuerst siehst.
      </p>
      {[
        "Auf Anfrage",
        "Einfach mitdenken",
        "Gemeinsam etwas anfangen",
        "Bezahlte Projekte",
        "Eine feste Rolle",
        "Gerade keine Anfragen",
      ].map((x) => (
        <Row
          title={x}
          side={
            <I n={s.availability === x ? "circle-check" : "circle-dashed"} />
          }
          key={x}
          go={() => {
            edit((d) => (d.availability = x));
            close();
          }}
        />
      ))}
    </>
  );
}
export function Outside() {
  const { s, go, toast, open } = useHub();
  const visible = Object.values(s.public);
  const download = () => {
    const blob = new Blob(
      [
        "David Kern\n" +
          s.availability +
          "\n\n" +
          visible.join("\n\n") +
          "\n",
      ],
      { type: "text/plain;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "David-Kern-Profil.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast("Deine freigegebenen Sätze sind in der Textdatei.");
  };
  return (
    <div className="stack">
      <article className="box profile">
        <Mast outside />
        <div className="padded">
          <div className="meshlabel">
            <I n="eye" />
            So sehen dich andere
          </div>
          <h2>{s.availability}</h2>
          {visible.length ? (
            visible.map((x, i) => (
              <p key={i} className="quote written">
                {x}
              </p>
            ))
          ) : (
            <p>Du hast noch keine Beschreibung freigegeben.</p>
          )}
          <Hint>Vorschau im Prototyp. Diese Seite ist nicht öffentlich.</Hint>
          <div className="actions">
            <B variant="line" onClick={() => go("profil")}>
              Freigaben verwalten
            </B>
            {visible.length > 0 && (
              <B icon="download" variant="plain" onClick={download}>
                Als Text mitnehmen
              </B>
            )}
          </div>
        </div>
      </article>
      {showHamburg(s) && (
        <section className="box padded">
          <Row
            icon="wave"
            title="Die Anfrage aus Hamburg"
            sub="Was Juri von dir erfahren würde"
            go={() => open("work")}
          />
        </section>
      )}
    </div>
  );
}
export function MapPage() {
  const { s, go, open, edit } = useHub();
  const paid = ["Bezahlte Projekte", "Eine feste Rolle"].includes(
    s.availability,
  );
  const notNow = s.availability === "Gerade keine Anfragen";
  const hasPaths = paths(s).length > 0;
  const vienna = !s.hidden.includes("hanna") ? (
    <Row
      icon="sprout"
      title="Eine Idee aus Wien"
      sub="Was ein Theater mit einem barrierefreien PDF verbindet."
      go={() => open("vienna")}
    />
  ) : null;
  const work = showHamburg(s) ? (
    <Row
      icon="wave"
      title="Drei Tage in Hamburg"
      sub={
        s.offer?.answer
          ? "Juri hat dir geantwortet."
          : s.offer
            ? "Du hast Interesse gezeigt."
            : "4.500 € · Ein Team zwischen Handwerk und KI"
      }
      go={() => open("work")}
    />
  ) : null;
  return (
    <div className="stack">
      <section className="box padded atlas">
        {!hasPaths && (
          <p>Menschen, Ideen und Gelegenheiten, die jetzt zu dir passen.</p>
        )}
        <Map large />
        {!hasPaths && (
          <Hint ico="nodes">
            Wähle ein Gesicht und entdecke, was euch verbindet.
          </Hint>
        )}
      </section>
      <section className="box padded opportunity">
        <h2>{notNow ? "Deine bisherigen Anfragen" : "Was entstehen könnte"}</h2>
        {s.incoming !== "no" && (
          <Row
            icon="nodes"
            title={
              s.incoming === "met"
                ? "Jan aus Utrecht"
                : s.incoming === "pending"
                  ? "Deine Zusage steht"
                  : "Katja hat an dich gedacht"
            }
            sub="Zwei Blicke auf eine Vorhersage"
            go={() => open("intro")}
          />
        )}
        <Invitations compact />
        {paid ? work : vienna}
        {paid ? vienna : work}
        {s.hidden.length > 0 && (
          <B variant="plain" onClick={() => edit((d) => (d.hidden = []))}>
            Ausgeblendete Ideen wieder zeigen
          </B>
        )}
        <Row
          icon="handshake"
          title="Wofür bist du offen?"
          sub={s.availability}
          go={() => open("availability")}
        />
      </section>
      <section className="box padded">
        <h2>Was du angestoßen hast</h2>
        {s.pairs.map((p) => (
          <PairRow key={p.id} p={p} />
        ))}
        {Object.keys(s.updates).map((id) => (
          <Row
            key={id}
            id={id}
            title={s.updates[id]}
            go={() => go("gespraeche", id)}
          />
        ))}
        <Row
          id="lea"
          title="Lea hat es ausprobiert."
          sub="Eine Sprachnachricht aus der Schule"
          go={() => go("gespraeche", "lea")}
        />
        <Row
          icon="sprout"
          title="Dein persönlicher Rückblick"
          sub="Was ist eigentlich daraus geworden?"
          go={() => go("karte")}
        />
      </section>
      <div className="actions">
        <DayJump variant="solid" />
        <B variant="line" onClick={() => go("heute")}>
          Zurück zum Stream
        </B>
      </div>
    </div>
  );
}
export function Vienna() {
  const { s, go, close, edit, toast } = useHub();
  return (
    <>
      <div className="between">
        <By id="hanna" />
        <Save id="vienna" />
      </div>
      <h2>Was hat ein Theater mit einem PDF gemeinsam?</h2>
      <p>
        Du hast dich damit beschäftigt, wie Menschen mit Screenreader durch
        einen langen Text finden. Hanna überlegt, wie ihr Publikum in einem
        alten Kaufhaus den Weg zur Bühne findet.
      </p>
      <blockquote>
        „Wie früh muss ich merken, dass ich falsch abgebogen bin?“
      </blockquote>
      <p>
        Ihr könntet für 20 Minuten tauschen. Hanna zeigt dir den Weg zum Saal,
        du zeigst ihr den Weg durch ein Dokument. Wo geht ihr verloren?
      </p>
      <Hint ico="star">
        Eine Vermutung aus eurer Demogeschichte. Hanna kennt deine privaten
        Gedanken nicht.
      </Hint>
      <div className="actions">
        <B onClick={() => go("gespraeche", "hanna")}>Hanna schreiben</B>
        <B
          variant="plain"
          onClick={() => {
            edit((d) => d.hidden.push("hanna"));
            close();
            toast("Aus dem Möglichkeitsraum ausgeblendet.");
          }}
        >
          Passt nicht
        </B>
      </div>
    </>
  );
}
export function Work() {
  const { s, edit, go, open, close, toast } = useHub();
  const [step, S] = useState(0);
  const [attach, A] = useState(false);
  const shown = Object.values(s.public);
  const submit = (text) => {
    edit((d) => {
      d.offer = {
        body: text,
        profile: attach ? shown : [],
        day: d.day,
        answer: d.day === 2,
      };
      d.chats.juri ??= [];
      d.chats.juri.push({
        day: d.day,
        by: "me",
        body: text,
        shared: attach ? shown : [],
      });
      if (d.day === 2)
        d.chats.juri.push({
          by: "juri",
          day: 2,
          body: "Danke für die Nachricht. Hättest du am Freitag zwanzig Minuten für unser Team?",
        });
    });
    S(2);
  };
  if (s.offer)
    return (
      <>
        <By id="juri" />
        <h2>
          {s.offer.answer
            ? "Juri hat geantwortet."
            : "Du hast ein Gespräch angeboten."}
        </h2>
        <p>
          Das ist eine unverbindliche Anfrage im Prototyp. Es wurde kein Auftrag
          erteilt.
        </p>
        <blockquote>{s.offer.body}</blockquote>
        <details>
          <summary>Was Juri erhalten hat</summary>
          {s.offer.profile.length ? (
            s.offer.profile.map((x, i) => <p key={i}>{x}</p>)
          ) : (
            <p>Deinen Namen und die Nachricht. Kein Profilanhang.</p>
          )}
        </details>
        <div className="actions">
          {s.offer.answer ? (
            <B onClick={() => go("gespraeche", "juri")}>Juris Antwort lesen</B>
          ) : (
            <DayJump variant="solid" />
          )}
          <B variant="line" onClick={() => go("gespraeche", "juri")}>
            Zum Gespräch
          </B>
        </div>
      </>
    );
  if (step === 1)
    return (
      <>
        <h2>Was darf Juri sehen?</h2>
        <TextForm
          initial="Hallo Juri, bevor wir über einen Workshop sprechen, würde ich gern verstehen, wofür eure Kunden heute noch einmal bei euch anrufen. Hast du zwanzig Minuten?"
          label="Deine Nachricht"
          cache="work"
          button="Gespräch anfragen"
          onSubmit={submit}
          after={
            <B variant="plain" onClick={() => S(0)}>
              Zurück
            </B>
          }
        >
          {shown.length ? (
            <>
              <label className="check">
                <input
                  type="checkbox"
                  checked={attach}
                  onChange={(e) => A(e.target.checked)}
                />
                Freigegebene Sätze anhängen
              </label>
              {attach &&
                shown.map((x, i) => <blockquote key={i}>{x}</blockquote>)}
            </>
          ) : (
            <p>
              Du hast noch keinen Profiltext freigegeben. Du kannst trotzdem
              schreiben.
            </p>
          )}
          <Hint>
            Juri erhält im Beispiel deinen Namen, die Nachricht
            {attach ? " und eine Kopie der angezeigten Sätze" : ""}. Private
            Beiträge und Quellen bleiben bei dir. Es erfolgt kein echter
            Versand.
          </Hint>
        </TextForm>
      </>
    );
  return (
    <>
      <div className="between">
        <By id="juri" />
        <Save id="work" />
      </div>
      <h2>Wofür bezahlen uns unsere Kunden in zwei Jahren?</h2>
      <p className="terms">3 Tage · 4.500 € · Hamburg oder remote</p>
      <p>
        „Wir bauen Angebote, Texte und Konzepte inzwischen in einem Bruchteil
        der Zeit. Ich hätte gern jemanden, der sich mit uns an drei echte
        Kundenfälle setzt. Was davon sollten wir weiter selbst machen?“
      </p>
      <Section>Warum gerade du?</Section>
      <p>
        Katja kennt deine Versuche mit Prognosen. Lea hat erlebt, wie eine
        einzige Frage den Unterricht ändern kann. Beide würden dich für einen
        ersten gemeinsamen Versuch empfehlen.
      </p>
      <div className="faces">
        <Avatar id="katja" size={38} />
        <Avatar id="lea" size={38} />
        <small>Zwei Empfehlungen in deiner Demogeschichte</small>
      </div>
      <Hint>
        Juri sieht keinen privaten Austausch. Angebot, Honorar und Empfehlungen
        sind fiktiv.
      </Hint>
      <div className="actions">
        <B onClick={() => S(1)} end="arrow-right">
          Unverbindlich sprechen
        </B>
        <B
          variant="plain"
          onClick={() => {
            edit((d) => d.hidden.push("work"));
            close();
            toast("Aus dem Möglichkeitsraum ausgeblendet.");
          }}
        >
          Nicht jetzt
        </B>
      </div>
    </>
  );
}
export function Recap() {
  const { s, go, open, edit } = useHub();
  const p = s.pairs.filter((x) => x.aYes && x.bYes),
    notes = s.posts.filter((x) => x.audience !== "private");
  return (
    <div className="stack">
      <section className="box padded reading">
        <div className="meshlabel">
          <I n="sprout" />
          {dayWord[s.day]} · Nur für dich
        </div>
        <h2>Was ist durch dich anders geworden?</h2>
        <p>
          Lea hat sich neben die Kinder gesetzt, statt das ganze Arbeitsblatt
          neu zu schreiben. Die erste Zeile hat gereicht.
        </p>
        <Row
          id="lea"
          title="Leas Geschichte anhören"
          go={() => go("gespraeche", "lea")}
        />
        <Invitations compact />
        {p.map((x) => (
          <Row
            key={x.id}
            icon="nodes"
            title={
              "Du hast " + first(x.a) + " und " + first(x.b) + " verbunden."
            }
            sub={
              x.performed
                ? "Eure Probe in Wien."
                : x.news
                  ? "Sie haben dir etwas hinterlassen."
                  : "Ihr Gespräch gehört ihnen."
            }
            go={() => open("pair", x.id)}
          />
        ))}
        {s.incoming === "met" && (
          <Row
            id="jan"
            title="Katja hat dich mit Jan zusammengebracht."
            go={() => go("gespraeche", "jan")}
          />
        )}
        {s.offer && (
          <Row
            id="juri"
            title="Aus einer Empfehlung wurde eine Anfrage."
            sub="Hamburg · unverbindliches Gespräch"
            go={() => open("work")}
          />
        )}
        {notes.map((n) => (
          <Row
            key={n.id}
            icon="message-circle"
            title={notePreview(n.body, 65)}
            sub={n.result || n.feedback?.body || "Deine offene Frage"}
            go={() => go("post", n.id)}
          />
        ))}
        {Object.keys(s.updates).map((id) => (
          <Row
            key={id}
            id={id}
            title={s.updates[id]}
            go={() => go("gespraeche", id)}
          />
        ))}
        {Object.keys(s.table || {}).length > 0 && (
          <>
            <Section>Am langen Tisch</Section>
            {Object.entries(s.table).map(([k, val]) => (
              <blockquote key={k}>
                {val}
                <small>Dein Gedanke · {dayWord[k]}</small>
              </blockquote>
            ))}
          </>
        )}
        <Section>Für dich selbst</Section>
        {s.thoughts.map((t, i) => (
          <blockquote key={i}>{t}</blockquote>
        ))}
        <TextForm
          mini
          button="Gedanken speichern"
          placeholder="Was möchtest du davon mitnehmen?"
          onSubmit={(val) => edit((d) => d.thoughts.push(val))}
        />
        <Hint>Diese Notiz bleibt hier in deinem Browser.</Hint>
      </section>
      <div className="actions">
        <B onClick={() => go("heute")}>Zurück zu Heute</B>
        <B variant="line" onClick={() => open("demo")}>
          Die Demo erkunden
        </B>
      </div>
    </div>
  );
}
