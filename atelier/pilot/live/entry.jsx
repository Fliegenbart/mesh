import React, { useState } from "react";
import { useMesh, Legal, ConsentText, B, I, Brand, Sun, Hint } from "./base";

export function Entry({ invite }) {
  const { s, busy, run, error, refresh } = useMesh();
  const [alias, A] = useState(""),
    [ok, O] = useState(false),
    [help, H] = useState(false),
    [url, U] = useState(""),
    [bad, E] = useState(""),
    [token, T] = useState(invite);
  function accept(e) {
    e.preventDefault();
    if (!alias.trim() || !ok || busy) return;
    run(
      "join",
      { alias: alias.trim(), token, accepted: true, circle: true },
      () => {
        T("");
        location.hash = "heute";
      },
    );
  }
  function readInvite(e) {
    e.preventDefault();
    try {
      const given = new URL(url.trim());
      const value = given.hash.match(/^#beitritt\/([a-zA-Z0-9_-]{43})$/)?.[1];
      if (!value || given.origin !== location.origin || given.pathname !== "/")
        throw Error();
      E("");
      T(value);
      U("");
    } catch {
      E("Bitte füge den vollständigen Link aus deiner Einladung ein.");
    }
  }
  const closed = s?.closed;
  return (
    <div className="entry">
      <header>
        <Brand />
        <span>
          <I n="lock" size={16} />
          Geschlossener Kreis
        </span>
      </header>
      <main id="main">
        <div className="arrival">
          <div className="arrivaltext">
            <h1>
              {token && !closed ? (
                <>
                  Schön, dass
                  <br />
                  du da bist.
                </>
              ) : (
                <>
                  Was fangen wir
                  <br />
                  miteinander an?
                </>
              )}
            </h1>
            <p>
              {token && !closed
                ? "Hier ist Platz für eine Frage, die du sonst für dich behältst."
                : "Ein kleiner Kreis für unfertige Ideen, ehrliche Fragen und Menschen, die mitdenken."}
            </p>
          </div>
        </div>
        <div className="door">
          {closed ? (
            <>
              <h2>Der Kreis ist beendet.</h2>
              <p>
                Danke fürs Mitmachen. Bei Fragen erreichst du uns über den
                Kontakt unten.
              </p>
            </>
          ) : !s ? (
            <>
              <h2>Dein Kreis</h2>
              <p>{error || "Einen Augenblick …"}</p>
              {error && <B onClick={() => refresh()}>Erneut versuchen</B>}
            </>
          ) : token ? (
            <form onSubmit={accept}>
              <div className="meshlabel">
                <I n="users" />
                Deine persönliche Einladung
              </div>
              <h2>Wie dürfen wir dich nennen?</h2>
              <label className="entryname">
                Vorname oder Kürzel
                <input
                  autoComplete="off"
                  type="text"
                  id="alias"
                  placeholder="Dein Name"
                  value={alias}
                  required
                  maxLength={30}
                  onChange={(e) => A(e.target.value)}
                />
              </label>
              <div className="smallprint">
                <p>
                  Du kannst erst einmal mitlesen. Die KI und der Austausch mit
                  Unternehmen sind freiwillig. Dein Kreis bleibt für Teams
                  geschlossen.
                </p>
                <details>
                  <summary>Wer kann was sehen?</summary>
                  <ConsentText />
                </details>
                <label className="check">
                  <input
                    type="checkbox"
                    id="ok"
                    checked={ok}
                    onChange={(e) => O(e.target.checked)}
                  />
                  <span>
                    Ich willige in die Teilnahme und die Auswertung des Piloten
                    gemäß den{" "}
                    <a
                      href="/datenschutz"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Datenschutzhinweisen
                    </a>{" "}
                    ein. Ich kann jederzeit aussteigen.
                  </span>
                </label>
              </div>
              {error && (
                <p role="alert" className="warn">
                  {error}
                </p>
              )}
              <B
                type="submit"
                end="arrow-right"
                disabled={!ok || !alias.trim() || busy}
              >
                {busy ? "Du trittst bei …" : "Dem Kreis beitreten"}
              </B>
              <Hint ico="info">
                Dein Link gilt einmal. Die Anmeldung bleibt bis zu 28 Tage in
                diesem Browser. Öffne den Link gleich im Browser, den du später
                wieder nutzt.
              </Hint>
            </form>
          ) : (
            <>
              <span className="meshlabel">
                <I n="users" />
                Mesh · Erster Kreis
              </span>
              <h2>
                {s?.left
                  ? "Du hast den Kreis verlassen."
                  : "Bist du eingeladen?"}
              </h2>
              <p>
                {s?.left
                  ? "Dein Zugang und deine Beiträge wurden aus der aktiven Datenbank entfernt."
                  : "Öffne den persönlichen Link aus deiner Einladung. Du kannst direkt mitlesen oder eine eigene Frage mitbringen."}
              </p>
              {!help ? (
                <B end="arrow-right" onClick={() => H(true)}>
                  Einladungslink einfügen
                </B>
              ) : (
                <form onSubmit={readInvite}>
                  <label className="entryname">
                    Dein persönlicher Link
                    <input
                      placeholder="Link aus deiner Nachricht"
                      type="password"
                      autoComplete="off"
                      value={url}
                      onChange={(e) => U(e.target.value)}
                    />
                  </label>
                  {bad && (
                    <p role="alert" className="warn">
                      {bad}
                    </p>
                  )}
                  <B type="submit" end="arrow-right" disabled={!url.trim()}>
                    Einladung öffnen
                  </B>
                </form>
              )}
              <div className="returninfo">
                <h3>Schon dabei?</h3>
                <p>
                  Öffne <b>{location.host}</b> in dem Browser, in dem du
                  beigetreten bist. Lege dort ein Lesezeichen an.
                </p>
                <details>
                  <summary>Ich komme nicht mehr rein</summary>
                  <p>
                    Hast du den Link in einer Messenger-App geöffnet? Versuche
                    es dort erneut. Wenn dein Zugang abgelaufen ist oder du das
                    Gerät gewechselt hast, bitte David persönlich um einen
                    Ersatzlink.
                  </p>
                  <a href="mailto:mail@davidwegener.de">David kontaktieren</a>
                </details>
              </div>
            </>
          )}
        </div>
      </main>
      <div className="entryfacts">
        <div>
          <I n="message-circle" />
          <h3>Lieber unter vier Augen</h3>
          <p>
            Auf einen Beitrag antwortest du direkt der Person, die ihn
            geschrieben hat.
          </p>
        </div>
        <div>
          <I n="nodes" />
          <h3>„Ich kenne jemanden.“</h3>
          <p>
            Du kannst zwei Menschen einander vorstellen. Erst mit zwei Zusagen
            stellt Mesh sie einander vor.
          </p>
        </div>
        <div>
          <I n="sprout" />
          <h3>Was daraus wurde</h3>
          <p>
            Manchmal erfährst du erst ein paar Tage später, was eine kleine
            Frage bewirkt hat.
          </p>
        </div>
      </div>
      {!token && !closed && (
        <p className="team-entry-link">
          <a href="/team">Mesh für Unternehmen</a>
        </p>
      )}
      <Legal full />
    </div>
  );
}
