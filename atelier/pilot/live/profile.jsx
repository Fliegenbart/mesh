import React, { useState } from "react";
import {
  useMesh,
  cx,
  B,
  IB,
  I,
  By,
  Head,
  Hint,
  Avatar,
  Section,
  Row,
  Choose,
  Blank,
  Write,
  name,
  first,
  who,
  topics,
  types,
  short,
  when,
  can,
  prompts,
  modes,
  Legal,
} from "./base";
import { MirrorRow } from "./mail";
import { PairRow } from "./links";
import { thumbnail } from "./portrait";
function Mast({ outside = false }) {
  const { s, go, open } = useMesh();
  const m = who(s, s.uid);
  return (
    <div className="profiletop">
      {outside ? (
        <Avatar id={s.uid} size="var(--profileface)" />
      ) : (
        <button
          className="avatarEdit"
          onClick={() => open("photo")}
          aria-label="Profilbild bearbeiten"
        >
          <Avatar id={s.uid} size="var(--profileface)" />
          <I n="pen-line" size={18} />
        </button>
      )}
      <div className="grow">
        <h2>{m.alias}</h2>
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
function Evidence() {
  const { s, open, go } = useMesh();
  const matches = s.pairs.filter((p) => p.middle && p.status === "open");
  const good = s.replies.filter((r) => r.person === s.uid && r.helpful);
  const received = s.mirrors.filter((x) => x.answer && x.asker === s.uid);
  return (
    <>
      {received.map((r) => (
        <div className="reading" key={r.id}>
          <Section>{prompts[r.question - 1]}</Section>
          <button className="cite" onClick={() => open("mirror", r.id)}>
            <Avatar id={r.witness} />
            <span className="written">
              „{r.answer}“
              <small>{name(s, r.witness)} · Persönliche Rückmeldung</small>
            </span>
          </button>
          <B
            variant="line"
            end="arrow-right"
            onClick={() => open("editProfile")}
          >
            In eigene Worte fassen
          </B>
        </div>
      ))}
      {matches.length > 0 && (
        <div className="reading">
          <h2>Du hast Menschen zusammengebracht.</h2>
          <p>
            Du hast gesehen, wer sich in einer konkreten Situation weiterhelfen
            könnte. Möchtest du dafür in Zukunft gefragt werden?
          </p>
          <Section>Worauf das basiert</Section>
          {matches.map((p) => (
            <PairRow key={p.id} pair={p} />
          ))}
          <B
            variant="line"
            end="arrow-right"
            onClick={() =>
              open("editProfile", null, {
                suggest:
                  "Ich bringe Menschen aus unterschiedlichen Bereichen zusammen, wenn sie sich bei einer konkreten Frage weiterhelfen können.",
              })
            }
          >
            Vorschlag prüfen
          </B>
        </div>
      )}
      {good.length > 0 && (
        <div className="reading">
          <h2>Dein Blick hat geholfen.</h2>
          <p>
            Diese Antworten haben andere als hilfreich markiert. Erkennst du
            darin etwas, das du öfter tun möchtest?
          </p>
          {good.map((r) => {
            const p = s.posts.find((p) => p.id === r.post);
            if (!p) return null;
            return (
              <button
                key={r.id}
                className="cite"
                onClick={() => go("frage", r.post)}
              >
                <Avatar id={p.person} />
                <span>
                  „{short(r.body, 166)}“
                  <small>
                    Deine Antwort an {name(s, p.person)} · {topics[p.topic]}
                  </small>
                </span>
              </button>
            );
          })}
          <B
            variant="line"
            end="arrow-right"
            onClick={() => open("editProfile")}
          >
            In eigene Worte fassen
          </B>
        </div>
      )}
      {!matches.length && !good.length && !received.length && (
        <div className="reading">
          <h2>Was sehen andere in dir?</h2>
          <p>
            Hier sammeln sich persönliche Rückmeldungen, hilfreiche Antworten
            und Menschen, die du zusammengebracht hast.
          </p>
          <p>Du musst heute noch keine Beschreibung von dir haben.</p>
        </div>
      )}
      <Hint>
        Das siehst nur du. Eine Rückmeldung oder ein Zitat wird nie automatisch
        zum Profiltext.
      </Hint>
    </>
  );
}
import { Kept } from "./work";
export function Profile() {
  const { s, go, open, notes, note } = useMesh();
  const m = who(s, s.uid);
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
          <Row
            icon="user-round-plus"
            title="Jemanden um ein Fremdbild bitten"
            sub="Eine Frage an einen Menschen, der dich kennt."
            click={() => open("mirror")}
          />
          {s.mirrors
            .filter((r) => !r.answer || r.witness === s.uid)
            .map((r) => (
              <MirrorRow key={r.id} item={r} />
            ))}
          <Evidence />
        </div>
      </article>
      <Kept />
      {!!notes.length && (
        <section className="box padded cream">
          <h2>Nur in diesem Fenster</h2>
          {notes.map((n, i) => (
            <div key={i}>
              <blockquote>{n}</blockquote>
              <div className="actions">
                <B
                  variant="line"
                  icon="pen-line"
                  onClick={() => open("editProfile")}
                >
                  Eigenen Profilsatz schreiben
                </B>
                <B
                  variant="plain"
                  onClick={() => note(notes.filter((_, k) => k !== i))}
                >
                  Notiz entfernen
                </B>
              </div>
            </div>
          ))}
          <Hint>Diese Gedanken werden beim Neuladen verworfen.</Hint>
        </section>
      )}
      <section className="box padded">
        <h2>Wofür darf man dich fragen?</h2>
        {m.bio && <p className="quote written">{m.bio}</p>}
        <Row
          icon="handshake"
          title={m.ready ? modes[m.available] : "Profil aktivieren"}
          sub="Deine Bereitschaft für Anfragen ändern"
          click={() => open("editProfile")}
        />
        <Row
          icon="eye"
          title="So sehen dich andere"
          sub="Freigaben überprüfen"
          click={() => go("aussen")}
        />
        <Row
          icon="circle-user-round"
          title="Dein Profilbild"
          sub={
            m.image
              ? "Ändern oder entfernen"
              : "Foto hinzufügen oder Kürzel behalten"
          }
          click={() => open("photo")}
        />
        <Row
          icon="bookmark"
          title="Gespeichert"
          sub="Nur für dich"
          click={() => go("gespeichert")}
        />
        <Row
          icon="sprout"
          title="Dein Rückblick"
          click={() => go("rueckblick")}
        />
        <Row
          icon="settings-2"
          title="Kreis und Einstellungen"
          sub="Kontakt, Datenschutz und Austritt"
          click={() => open("settings")}
        />
      </section>
    </div>
  );
}
export function Preview() {
  const { s, go, open, run, confirm, say } = useMesh();
  const m = who(s, s.uid);
  function save() {
    const url = URL.createObjectURL(
      new Blob(
        [
          [m.alias, modes[m.available], m.bio].filter(Boolean).join("\n\n") +
            "\n",
        ],
        { type: "text/plain;charset=utf-8" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "Mesh-Profil.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  return (
    <div className="stack">
      <article className="box profile">
        <Mast outside />
        <div className="padded">
          <div className="meshlabel">
            <I n="eye" />
            So sieht dich dein Kreis
          </div>
          {m.ready && <h2>{modes[m.available]}</h2>}
          {m.bio ? (
            <p className="quote written">{m.bio}</p>
          ) : (
            <p>Du hast noch keine Beschreibung freigegeben.</p>
          )}
          <Hint>
            Das ist die Ansicht für eingeladene Mitglieder. Deine Rückmeldungen,
            privaten Gespräche und Notizen erscheinen hier nicht.
          </Hint>
          <div className="actions">
            <B onClick={() => open("editProfile")}>
              {m.ready ? "Profil bearbeiten" : "Profil aktivieren"}
            </B>
            {m.bio && (
              <>
                <B variant="line" icon="download" onClick={save}>
                  Als Text mitnehmen
                </B>
                <B
                  variant="plain"
                  onClick={() =>
                    confirm(
                      "Profiltext zurückziehen?",
                      "Die Beschreibung verschwindet aus dem Kreis. Deine gewählte Erreichbarkeit bleibt erhalten.",
                      "Freigabe zurückziehen",
                      () =>
                        run(
                          "profile",
                          { bio: "", available: m.available, confirm: true },
                          () => go("aussen"),
                          "Dein Text wurde zurückgezogen.",
                        ),
                    )
                  }
                >
                  Freigabe zurückziehen
                </B>
              </>
            )}
          </div>
          {s.posts.some((p) => p.person === s.uid) && (
            <>
              <Section>Im Kreis geteilt</Section>
              {s.posts
                .filter((p) => p.person === s.uid)
                .map((p) => (
                  <Row
                    key={p.id}
                    icon="feather"
                    title={short(p.body, 94)}
                    sub={topics[p.topic] + " · " + when(s, p.ts)}
                    click={() => go("frage", p.id)}
                  />
                ))}
            </>
          )}
        </div>
      </article>
      <B variant="plain" icon="arrow-left" onClick={() => go("profil")}>
        Zum privaten Fremdbild
      </B>
    </div>
  );
}
export function EditProfile({ meta }) {
  const { s, go, run, busy } = useMesh();
  const m = who(s, s.uid);
  const [bio, T] = useState(m.bio || meta?.suggest || ""),
    [mode, A] = useState(m.available || "open"),
    [review, R] = useState(false);
  if (review)
    return (
      <>
        <h2>Nur das sieht dein Kreis.</h2>
        <div className="preview">
          <By plain id={m.id} detail={modes[mode]} />
          {bio.trim() ? (
            <p className="quote written">{bio.trim()}</p>
          ) : (
            <p>Ohne Beschreibung</p>
          )}
        </div>
        <Hint>
          Auch später Eingeladene sehen deine Freigabe. Du kannst sie in der
          Außenansicht ändern oder zurückziehen. Bereits gelesene oder kopierte
          Texte können bei anderen bleiben.
        </Hint>
        <div className="actions">
          <B
            disabled={busy}
            onClick={() =>
              run(
                "profile",
                { available: mode, bio: bio.trim(), confirm: true },
                () => go("aussen"),
                "Im Kreis aktualisiert.",
              )
            }
          >
            Für den Kreis freigeben
          </B>
          <B variant="plain" onClick={() => R(false)}>
            Ändern
          </B>
        </div>
      </>
    );
  return (
    <>
      <h2>In deinen Worten.</h2>
      <p>
        Vervollständige den Satz „Man darf mich fragen, wenn …“ oder lass die
        Beschreibung offen.
      </p>
      <label className="field">
        Ein Satz für dein Profil
        <textarea
          rows={4}
          maxLength={420}
          value={bio}
          onChange={(e) => T(e.target.value)}
          placeholder="Man darf mich fragen, wenn …"
        />
      </label>
      {m.bio && meta?.suggest && (
        <details>
          <summary>Vorschlag ansehen</summary>
          <p>{meta.suggest}</p>
          <small>
            Du kannst den Vorschlag kopieren und deinen Text selbst ändern.
          </small>
        </details>
      )}
      <Choose
        label="Wofür bist du offen?"
        value={mode}
        options={modes}
        change={A}
      />
      <Hint ico="info">
        {mode === "quiet"
          ? "Wir blenden neue bezahlte Anfragen für dich aus. Niemand kann dir neue Vorstellungen oder Bitten um ein Fremdbild senden. Deine Fragen, bestehende Kontakte und Antworten bleiben erhalten."
          : mode === "think"
            ? "Wir schlagen dir keine bezahlten Projekte vor. Dieser Wunsch ist im Kreis sichtbar."
            : "Diese Angabe steht in deinem Profil und beeinflusst die Vorschläge unter „Für dich“."}
      </Hint>
      <B end="arrow-right" onClick={() => R(true)}>
        Freigabe prüfen
      </B>
    </>
  );
}
export function Photo() {
  const { s, close, run, busy } = useMesh();
  const m = who(s, s.uid);
  const [image, P] = useState(null),
    [error, E] = useState(""),
    [wait, W] = useState(false);
  async function pick(file) {
    if (!file) return;
    E("");
    W(true);
    P(null);
    try {
      P(await thumbnail(file));
    } catch (e) {
      E(e.message);
    } finally {
      W(false);
    }
  }
  return (
    <>
      <h2>Ein Gesicht zum Namen</h2>
      <div className="duo">
        {image ? (
          <img
            className="thumb"
            alt="Vorschau des gewählten Fotos"
            src={image.preview}
          />
        ) : (
          <Avatar id={s.uid} size={104} />
        )}
      </div>
      <p>
        Deine Initialen reichen aus. Wenn du möchtest, zeig den anderen
        Mitgliedern ein Foto von dir.
      </p>
      <label className="field">
        Eigenes Foto auswählen
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
          disabled={wait}
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </label>
      {error && (
        <p role="alert" className="warn">
          {error}
        </p>
      )}
      <Hint>
        Nur der kleine quadratische Ausschnitt wird nach deiner Freigabe
        gespeichert. Das Original bleibt auf deinem Gerät. Das Bild ist dann für
        den ganzen Kreis sichtbar.
      </Hint>
      <div className="actions">
        {image && (
          <B
            disabled={busy || wait}
            onClick={() =>
              run(
                "photo",
                { image: image.image, confirm: true },
                close,
                "Dein Foto ist im Kreis sichtbar.",
              )
            }
          >
            Bild im Kreis zeigen
          </B>
        )}
        {m.image && (
          <B
            variant="line"
            onClick={() =>
              run("forgetPhoto", {}, close, "Dein Foto wurde entfernt.")
            }
          >
            Bild entfernen
          </B>
        )}
        <B variant="plain" onClick={close}>
          Abbrechen
        </B>
      </div>
    </>
  );
}
export function Book() {
  const { s, go, open, notes, note, home } = useMesh();
  const own = s.posts.filter((p) => p.person === s.uid),
    helped = s.posts.filter(
      (p) => p.person !== s.uid && s.replies.some((r) => r.post === p.id),
    );
  const matches = s.pairs.filter((p) => p.status === "open"),
    feedback = s.mirrors.filter((r) => r.answer);
  return (
    <div className="stack">
      <Head
        title={
          <>
            Was ist durch dich
            <br />
            anders geworden?
          </>
        }
        button="Zum Fremdbild"
        action={() => go("profil")}
        moment={2}
      />
      <section className="box padded reading">
        {!matches.length &&
          !own.length &&
          !helped.length &&
          !feedback.length && (
            <>
              <h2>Hier ist noch Platz für eine Geschichte.</h2>
              <p>
                Wenn du eine Frage stellst, jemandem antwortest oder zwei
                Menschen bekannt machst, findest du hier den weiteren Weg.
              </p>
              <B variant="line" onClick={() => home()}>
                Zum Stream
              </B>
            </>
          )}
        {matches.length > 0 && (
          <>
            <Section>Wer sich gefunden hat</Section>
            {matches.map((p) => (
              <PairRow key={p.id} pair={p} />
            ))}
          </>
        )}
        {own.length > 0 && (
          <>
            <Section>Deine Fragen und Ideen</Section>
            {own.map((p) => (
              <Row
                key={p.id}
                icon={p.result ? "sprout" : "feather"}
                title={short(p.body, 98)}
                sub={
                  p.result
                    ? short(p.result, 96)
                    : s.replies.some((r) => r.post === p.id)
                      ? "Du hast eine Antwort erhalten. Wie ging es weiter?"
                      : "Im Kreis · " + when(s, p.ts)
                }
                click={() => go("frage", p.id)}
              />
            ))}
          </>
        )}
        {helped.length > 0 && (
          <>
            <Section>Wo du mitgedacht hast</Section>
            {helped.map((p) => (
              <Row
                key={p.id}
                id={p.person}
                title={short(p.body, 98)}
                sub={
                  p.result
                    ? short(p.result, 100)
                    : s.replies.some((r) => r.post === p.id && r.helpful)
                      ? "Deine Antwort hat geholfen."
                      : "Du hast geantwortet."
                }
                click={() => go("frage", p.id)}
              />
            ))}
          </>
        )}
        {feedback.length > 0 && (
          <>
            <Section>Persönliche Rückmeldungen</Section>
            {feedback.map((r) => (
              <MirrorRow item={r} key={r.id} />
            ))}
          </>
        )}
        <Section>Für dich selbst</Section>
        {notes.map((n, i) => (
          <blockquote key={i}>{n}</blockquote>
        ))}
        <Write
          placeholder="Was möchtest du mitnehmen?"
          button="Notiz merken"
          mini
          cache="note"
          submit={(val) => note((old) => [...old, val])}
        />
        <Hint>
          Diese Notizen bleiben in diesem Fenster und verschwinden beim
          Neuladen.
        </Hint>
      </section>
    </div>
  );
}
export function Settings() {
  const { s, go, open, close, run, confirm } = useMesh();
  const until = new Date(s.sessionUntil * 1000).toLocaleDateString("de-DE", {
    timeZone: "Europe/Berlin",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    <>
      <h2>Dein Kreis</h2>
      <By plain id={s.uid} detail="Geschlossener Pilot" />
      <p>
        Speichere diese Seite als Lesezeichen. Dein einmaliger Link ist
        verbraucht. Die Anmeldung gilt in diesem Browser bis zum {until},
        solange der Pilot läuft.
      </p>
      <Row icon="user-round" title="Mein Profil" click={() => go("profil")} />
      <Row
        icon="settings-2"
        title="Mein Thema"
        sub="Was im Stream zuerst kommt"
        click={() => open("tune")}
      />
      <Row icon="users" title="Alle im Kreis" click={() => open("members")} />
      <Row
        icon="bookmark"
        title="Gespeichert"
        click={() => go("gespeichert")}
      />
      {s.muted.length > 0 && (
        <>
          <Section>Pausierte Kontakte</Section>
          {s.muted.map(
            (id) =>
              who(s, id) && (
                <Row
                  key={id}
                  id={id}
                  title={name(s, id)}
                  sub="Kontakt wieder zulassen"
                  click={() =>
                    run(
                      "mute",
                      { other: id, on: false },
                      close,
                      "Kontakt wiederhergestellt.",
                    )
                  }
                />
              ),
          )}
        </>
      )}
      <Section>Kontakt und Datenschutz</Section>
      <p>
        Etwas fühlt sich falsch an oder du brauchst einen neuen Zugang? Schreib
        an <a href="mailto:mail@davidwegener.de">mail@davidwegener.de</a>.
      </p>
      <Legal full />
      <details className="more">
        <summary>Kreis verlassen und Daten löschen</summary>
        <p>
          Du kannst deine Einwilligung widerrufen. Wir löschen deine Daten in
          der aktiven Datenbank einschließlich deiner Beiträge und Gespräche.
          Unabhängig davon endet die Speicherung 30 Tage nach Abschluss des
          Piloten.
        </p>
        <B
          variant="line"
          onClick={() =>
            confirm(
              "Diesen Kreis wirklich verlassen?",
              "Dein Zugang, deine Beiträge und verknüpfte Inhalte werden aus der aktiven Datenbank gelöscht. Andere können Inhalte bereits gelesen oder kopiert haben. Das lässt sich nicht rückgängig machen.",
              "Endgültig verlassen",
              () => run("leave"),
            )
          }
        >
          Kreis verlassen
        </B>
      </details>
    </>
  );
}
