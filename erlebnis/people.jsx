import React, { useState } from "react";
import { showHamburg } from "./journey";
import { people, dayWord, first, postBy, stories, introTopics } from "./data";
import {
  cn,
  tid,
  useHub,
  By,
  IB,
  B,
  I,
  Hint,
  DayJump,
  Avatar,
  Row,
  Section,
  TextForm,
  notePreview,
  Voice,
  Mark,
} from "./shared";
export function Inbox() {
  const { s, go, open } = useHub();
  const contacts = [
    ...new Set([
      ...Object.keys(s.chats).reverse(),
      ...(s.incoming === "met" ? ["jan"] : []),
      "lea",
      "katja",
      "michael",
      "hanna",
      ...(showHamburg(s) ? ["juri"] : []),
      "noah",
      "mina",
    ]),
  ];
  return (
    <div className="stack">
      <section className="box padded grass">
        <div className="between">
          <div className="meshlabel">
            <I n="star" /> Mesh
          </div>
          <Hint>Nur für dich</Hint>
        </div>
        <h2>
          {s.session?.done
            ? "Was ist dir geblieben?"
            : "Was beschäftigt dich gerade?"}
        </h2>
        <div className="actions">
          <B end="arrow-up-right" onClick={() => go("reden")}>
            {s.session ? "Gespräch ansehen" : "Gespräch beginnen"}
          </B>
          {location.protocol === "http:" && (
            <B variant="plain" onClick={() => go("frei")}>
              Lokale KI
            </B>
          )}
        </div>
      </section>
      {s.incoming !== "no" && (
        <section className="box padded">
          <Row
            icon="nodes"
            title={
              s.incoming === "met"
                ? "Ihr habt beide zugesagt"
                : s.incoming === "pending"
                  ? "Deine Zusage steht"
                  : "Katja möchte dich vorstellen"
            }
            sub="Eine Begegnung in Utrecht"
            go={() => open("intro")}
          />
        </section>
      )}
      <section className="box padded">
        <h2>Unter vier Augen</h2>
        {contacts.map((id) => {
          const last = s.chats[id]?.at(-1);
          return (
            <Row
              key={id}
              id={id}
              title={people[id][1]}
              sub={
                last
                  ? (last.by === "me" ? "Du · " : "") +
                    notePreview(last.body, 65)
                  : {
                      jan: "Katja hat euch miteinander bekannt gemacht.",
                      lea: "Sprachnachricht · 0:24",
                      juri: "Eine bezahlte Anfrage aus Hamburg.",
                    }[id] || people[id][2]
              }
              go={() => go("gespraeche", id)}
            />
          );
        })}
      </section>
      {s.pairs.length > 0 && (
        <section className="box padded">
          <h2>Deine Vorstellungen</h2>
          {s.pairs.map((p) => (
            <PairRow p={p} key={p.id} />
          ))}
        </section>
      )}
    </div>
  );
}
export function Message({ id }) {
  const { s, edit, go, open, toast } = useHub();
  const list = s.chats[id] || [],
    p = postBy(id),
    mine = s.posts.find((p) => p.feedback?.by === id);
  const ref = React.useRef();
  React.useEffect(() => {
    if (!s.read.includes(id)) edit((d) => d.read.push(id));
    if (list.length > 0 || id === "jan" || id === "juri")
      edit((d) => {
        if (id === "jan") d.seen.jan = true;
        if (id === "juri") d.seen.work = true;
        d.read.push("msg" + id + d.day);
        if (id === "jan") d.read.push("met");
      });
    if (
      list.length &&
      ref.current.getBoundingClientRect().bottom > innerHeight - 90
    )
      ref.current.scrollIntoView({ block: "end" });
  }, [id, list.length]);
  const send = (body) => {
    edit((d) => {
      d.chats[id] ??= [];
      d.chats[id].push({ day: d.day, by: "me", body });
      if (p && !d.follows.includes(id)) d.follows.unshift(id);
    });
    toast("Im Demogespräch gespeichert.");
  };
  const suggestions = {
    michael:
      "Woran hast du früher gemerkt, dass eine Idee wirklich gut war? Würdest du mir eine der verworfenen Varianten zeigen?",
    hanna:
      "Was passiert, wenn ihr eine Treppe zwei Sekunden früher beleuchtet? Ich würde gern mal den Plan sehen.",
    jan: "Magst du mit mir einen Blindvergleich machen? Ich zeige dir zwei Kurven und verrate erst danach, welche meine ist.",
    lea: "Die erste Zeile! Damit hätte ich nicht gerechnet. Was hast du stattdessen geschrieben?",
    mina: "Ich würde deinen Drehknopf gern ohne Anleitung ausprobieren.",
    noah: "Das Schlüsselbund meiner Mutter, kurz bevor sie die Wohnungstür geöffnet hat.",
    katja: "Wen würdest du gern beim nächsten Mal an den Tisch holen?",
    juri: "Ich würde gern wissen, wer bei euch den engsten Kontakt zu euren Kunden hat.",
  };
  return (
    <div className="stack">
      <section className="box padded">
        <div className="trail">
          <IB
            label="Alle Gespräche"
            n="arrow-left"
            onClick={() => go("gespraeche")}
          />
          <By id={id} detail={people[id][2]} />
        </div>
        <Hint>Privates Demogespräch · Es wird nichts verschickt.</Hint>
        {id === "lea" && (
          <>
            <h2>„Es war die erste Zeile.“</h2>
            <p>
              Du hast Lea gefragt, wo die Kinder beim Lesen hängen bleiben. Sie
              hat sich heute daneben gesetzt.
            </p>
            <Voice />
          </>
        )}
        {id === "katja" && s.incoming !== "no" && (
          <Row
            icon="nodes"
            title="Eine Idee aus Utrecht"
            go={() => open("intro")}
          />
        )}
        {id === "jan" && (
          <p className="quote">
            „Katja meinte, wir sollten mal zwei Kurven übereinanderlegen. Ich
            bin neugierig.“
          </p>
        )}
        {id === "michael" &&
          s.pairs
            .filter((p) => p.performed)
            .map((p) => (
              <Row
                key={p.id}
                icon="coffee"
                title="Nach der Probe in Wien"
                sub="Eure Geschichte im Kaufhaus."
                go={() => open("together", p.id)}
              />
            ))}
        {id === "juri" && showHamburg(s) && (
          <Row
            icon="briefcase-business"
            title="Drei Tage in Hamburg"
            sub="4.500 € · Anfrage prüfen"
            go={() => open("work")}
          />
        )}
        {p && (
          <details open={!list.length && !mine}>
            <summary>{first(id)}s Frage im Kreis</summary>
            <p>{p.body}</p>
          </details>
        )}
        {mine && (
          <div className="reply">
            <small>Zu deiner Frage</small>
            <p>„{notePreview(mine.body)}“</p>
            <p>{mine.feedback.body}</p>
          </div>
        )}
        {list.map((m, i) => (
          <div className={cn("message", m.by === "me" && "me")} key={i}>
            <small>
              {m.by === "me" ? "Du" : first(id)} · {dayWord[m.day]}
            </small>
            <p className="written">{m.body}</p>
            {m.shared?.length > 0 && (
              <details>
                <summary>Profilanhang</summary>
                {m.shared.map((v, j) => (
                  <p key={j}>{v}</p>
                ))}
              </details>
            )}
          </div>
        ))}
        <div ref={ref} className="talkentry">
          <TextForm
            key={id + "-" + (s.writing["suggestion" + id] || "")}
            cache={"chat" + id}
            mini
            placeholder={"An " + first(id) + " schreiben …"}
            button="Nachricht senden"
            onSubmit={send}
          />
          {!list.length && (
            <B
              variant="plain"
              icon="pen-line"
              onClick={() =>
                edit((d) => {
                  if (!d.writing["chat" + id]?.trim()) {
                    d.writing["chat" + id] = suggestions[id];
                    d.writing["suggestion" + id] = tid();
                  } else toast("Dein eigener Entwurf bleibt erhalten.");
                })
              }
            >
              Formulierung vorschlagen
            </B>
          )}
        </div>
        {list.at(-1)?.by === "me" && s.day < 2 && !s.replied[id] && (
          <div className="actions">
            <DayJump variant="solid" />
            <B variant="plain" onClick={() => go("profil")}>
              Mein Fremdbild
            </B>
          </div>
        )}
        {list.at(-1)?.by === id && !s.updates[id] && (
          <B
            variant="line"
            icon="coffee"
            onClick={() => {
              edit(
                (d) =>
                  (d.updates[id] =
                    "Ein Gespräch mit " + first(id) + " verabredet"),
              );
              toast("Im Möglichkeitsraum vorgemerkt.");
            }}
          >
            Gespräch vormerken
          </B>
        )}
        {s.updates[id] && (
          <Row
            icon="check"
            title="Gespräch vorgemerkt"
            sub="Im Möglichkeitsraum ansehen"
            go={() => go("chancen")}
          />
        )}
      </section>
      {p && (
        <section className="box padded">
          <Row
            icon="nodes"
            title="Ich kenne jemanden"
            sub={"Jemanden mit " + first(id) + " zusammenbringen."}
            go={() => open("connect", id)}
          />
        </section>
      )}
    </div>
  );
}
export function Person({ id }) {
  const { go, open, s } = useHub();
  if (id === "jan" && s.incoming !== "met") return null;
  const p = people[id];
  return (
    <div className="portrait">
      <Avatar id={id} size={104} />
      <h2>{p[1]}</h2>
      <p className="quiet">
        {p[2]} · {p[3]}
      </p>
      {id === "david" ? (
        <>
          <p>
            Du entscheidest, welche Beobachtungen aus deinem privaten Profil
            andere lesen können.
          </p>
          <B end="arrow-right" onClick={() => go("profil")}>
            Mein Profil
          </B>
        </>
      ) : (
        <>
          <p className="quote">„{p[4]}“</p>
          <Section>Was euch verbindet</Section>
          <p>{p[5]}</p>
          <div className="actions">
            <B icon="message-circle" onClick={() => go("gespraeche", id)}>
              Schreiben
            </B>
            {id === "hanna" && (
              <B variant="line" onClick={() => open("vienna")}>
                Die Idee aus Wien
              </B>
            )}
            {id === "juri" && showHamburg(s) && (
              <B variant="line" onClick={() => open("work")}>
                Zur Anfrage
              </B>
            )}
            {id === "katja" && s.incoming !== "no" && (
              <B variant="line" onClick={() => open("intro")}>
                Katjas Idee
              </B>
            )}
            {postBy(id) && (
              <B variant="plain" onClick={() => open("connect", id)}>
                Ich kenne jemanden
              </B>
            )}
          </div>
        </>
      )}
    </div>
  );
}
export function Intro() {
  const { s, edit, go, close, toast } = useHub();
  const state = s.incoming;
  const answer = (val) => {
    edit((d) => {
      d.incoming = val;
      d.read.push("katja");
    });
    toast(
      val === "no"
        ? "Die Vorstellung wurde diskret beendet."
        : val === "pending"
          ? "Deine Zusage ist vermerkt."
          : "Ihr habt beide zugesagt.",
    );
  };
  return (
    <div className="portrait">
      <h2>
        {state === "new"
          ? "Katja hat an dich gedacht."
          : state === "pending"
            ? "Deine Zusage steht."
            : state === "met"
              ? "Ihr habt beide Ja gesagt."
              : "Die Sache bleibt unter uns."}
      </h2>
      {state === "met" ? (
        <>
          <By id="jan" size={76} detail="Epidemiologe · Utrecht" />
          <p className="quote">
            „Ich habe auch mal ein Jahr an einem Modell gesessen, das die
            Vorwoche nicht schlagen konnte. Wollen wir uns unsere Fehler
            zeigen?“
          </p>
          <Hint ico="nodes">
            Katja weiß nur, dass ihr euch gefunden habt. Was ihr besprecht,
            bleibt bei euch.
          </Hint>
          <B end="arrow-right" onClick={() => go("gespraeche", "jan")}>
            Jan schreiben
          </B>
        </>
      ) : state === "no" ? (
        <>
          <p>
            Niemand erfährt den Grund. Die Vorstellung ist geschlossen. Ihr
            könnt euch später immer noch auf anderem Weg begegnen.
          </p>
          <B onClick={close}>Zurück zu Mesh</B>
        </>
      ) : (
        <>
          <div className="stringpic">
            <Avatar id="katja" size={105} />
          </div>
          <blockquote>
            „Ich habe gestern mit jemandem aus der Forschung in Utrecht
            gesprochen. Die Frage war, ob eine simple Faustregel manchmal besser
            ist als ein ganzes Modell. Da musste ich sofort an dich und deinen
            Forecast denken.“
            <small>Katja Aydin · aus eurem früheren Gespräch</small>
          </blockquote>
          {state === "new" ? (
            <>
              <Hint ico="users">
                Eine Person aus der Forschung sieht vorab nur das Thema
                „Prognosen prüfen“ und Katjas Namen. Erst nach zwei Zusagen seht
                ihr die Namen und könnt euch in Mesh schreiben.
              </Hint>
              <div className="actions">
                <B onClick={() => answer("pending")}>Ja, gerne</B>
                <B variant="line" onClick={() => answer("no")}>
                  Lieber nicht
                </B>
              </div>
            </>
          ) : (
            <>
              <p>
                Die andere Person hat noch nicht geantwortet. Bis dahin kannst
                du deine Zusage zurücknehmen.
              </p>
              <div className="actions">
                {s.day < 2 ? (
                  <DayJump variant="solid" />
                ) : (
                  <B onClick={() => answer("met")}>
                    Antwort in der Demo ansehen
                  </B>
                )}
                <B variant="plain" onClick={() => answer("no")}>
                  Zusage zurückziehen
                </B>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
export function NewPair({ id }) {
  const { s, edit, open } = useHub();
  const p = postBy(id);
  const [who, pick] = useState(null);
  const [topic, setTopic] = useState(
    introTopics[stories.indexOf(p)] || introTopics.at(-1),
  );
  const all = Object.keys(people).filter(
    (k) => k !== id && k !== "david" && (k !== "jan" || s.incoming === "met"),
  );
  const recommended = {
    michael: "hanna",
    hanna: "mina",
    mina: "noah",
    noah: "lea",
    katja: "michael",
  }[id];
  const old = s.pairs.find(
    (x) =>
      !x.closed && ((x.a === id && x.b === who) || (x.a === who && x.b === id)),
  );
  return (
    <>
      <h2>Wer fällt dir für {first(id)} ein?</h2>
      <p className="quiet">
        Die beiden erfahren vorab nur das gemeinsame Thema und deinen Namen.
      </p>
      {!who ? (
        <div>
          {[recommended, ...all.filter((k) => k !== recommended)].map((k) => (
            <Row
              key={k}
              id={k}
              title={people[k][1]}
              sub={
                k === recommended
                  ? {
                      michael:
                        "Sie entscheidet im Theater, welche Entwürfe auf die Bühne kommen.",
                      hanna: "Sie prüft Orientierung ohne Anleitung.",
                      mina: "Er arbeitet mit Klängen als Wegweiser.",
                      noah: "Sie sammelt Geschichten mit Kindern.",
                      katja: "Er denkt gerade über seine Rolle nach.",
                    }[id]
                  : people[k][2]
              }
              go={() => pick(k)}
            />
          ))}
        </div>
      ) : (
        <>
          <div className="duo">
            <Avatar id={id} size={74} />
            <I n="nodes" />
            <Avatar id={who} size={74} />
          </div>
          <h3>
            {first(id)} und {first(who)}
          </h3>
          <label className="select">
            Anlass für beide
            <select value={topic} onChange={(e) => setTopic(e.target.value)}>
              {introTopics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <Hint>
            Weder der Beitrag noch private Nachrichten werden mitgeschickt.
            Beide entscheiden unabhängig. Eine Absage bleibt vertraulich.
          </Hint>
          <div className="actions">
            <B
              end="arrow-right"
              onClick={() => {
                if (old) return open("pair", old.id);
                const k = tid();
                edit((d) => {
                  d.pairs.unshift({
                    id: k,
                    a: id,
                    b: who,
                    topic,
                    aYes: false,
                    bYes: false,
                    closed: false,
                  });
                });
                open("pair", k);
              }}
            >
              {old ? "Vorstellung ansehen" : "Beide getrennt fragen"}
            </B>
            <B variant="plain" onClick={() => pick(null)}>
              Andere Person
            </B>
          </div>
        </>
      )}
    </>
  );
}
export function PairRow({ p }) {
  const { open } = useHub();
  return (
    <Row
      id={p.a}
      title={first(p.a) + " und " + first(p.b)}
      sub={
        p.closed
          ? "Beendet"
          : p.news
            ? "Was daraus wurde"
            : p.aYes && p.bYes
              ? "Verbunden"
              : "Noch offen"
      }
      go={() => open("pair", p.id)}
    />
  );
}
function pairStory(p) {
  const names = [p.a, p.b].sort().join("/");
  return (
    {
      "hanna/michael":
        "Wir wollten eigentlich nur kurz telefonieren. Jetzt lässt Michael sein Team in Hannas nächster Probe die Kampagne spielen. Wer hätte das gedacht?",
      "hanna/mina":
        "Mina hat die Treppe mit verbundenen Augen ausprobiert. Jetzt tüfteln wir zusammen an einem Hörstück, das die Gäste bis auf ihre Plätze führt.",
      "mina/noah":
        "Noah hat drei Varianten für das Klicken am Radio aufgenommen. Über den Favoriten hat Minas Vater entschieden. Er hätte bitte noch gern ein Geräusch beim Ausschalten.",
      "lea/noah":
        "Leas Klasse nimmt diese Woche ihre Lieblingsgeräusche auf. Noah schneidet daraus eine Landkarte der Stadt, die man mit geschlossenen Augen erkunden kann.",
      "katja/michael":
        "Katja hat das Mikro nach zwei Minuten ausgeschaltet. Wir sind stattdessen drei Stunden spazieren gegangen. Nächsten Dienstag noch mal.",
    }[names] ||
    "Wir wollten eigentlich nur kurz telefonieren. Am Ende haben wir gleich den zweiten Termin ausgemacht. Ohne dich hätten wir uns nie getroffen."
  );
}
export function Pair({ id }) {
  const { s, edit, go, open, close } = useHub();
  const p = s.pairs.find((x) => x.id === id);
  if (!p) return <p>Vorstellung nicht mehr verfügbar.</p>;
  const yes = p.aYes && p.bYes;
  const news = () =>
    edit((d) => (d.pairs.find((x) => x.id === id).news = true));
  return (
    <>
      <div className="duo">
        <Avatar id={p.a} size={74} />
        <I n="nodes" />
        <Avatar id={p.b} size={74} />
      </div>
      <h2>
        {p.closed
          ? "Diese Vorstellung ist beendet."
          : yes
            ? "Aus deiner Idee wurde ein Kontakt."
            : "Zwei Menschen, zwei Entscheidungen."}
      </h2>
      {p.closed ? (
        <>
          <p>
            Es ist kein Kontakt entstanden. Wer sich wie entschieden hat, bleibt
            privat.
          </p>
          <B onClick={close}>Zurück</B>
        </>
      ) : yes ? (
        <>
          <p>
            {first(p.a)} und {first(p.b)} haben beide zugestimmt. Sie können
            sich jetzt direkt schreiben. Ihr Gespräch bleibt privat.
          </p>
          {p.news ? (
            <blockquote>
              „{pairStory(p)}“
              <small>
                Freiwilliger Rückblick · {first(p.a)} und {first(p.b)}
              </small>
            </blockquote>
          ) : s.day < 2 ? (
            <DayJump />
          ) : (
            <B onClick={news}>Rückblick simulieren</B>
          )}
          {p.news && !p.passed && (
            <Row
              icon="coffee"
              title={
                p.performed
                  ? "Nach der Probe in Wien"
                  : p.join
                    ? "Du bist dabei"
                    : "Die beiden laden dich ein"
              }
              sub="Eine Möglichkeit aus deiner Vermittlung"
              go={() => open("together", p.id)}
            />
          )}
          <Row
            icon="sprout"
            title="Was das über dich sagt"
            go={() => go("profil")}
          />
        </>
      ) : (
        <>
          <p>
            Beide Anfragen sind in der Demo angelegt. Probiere nacheinander aus,
            was die beiden sehen. Im echten Leben entscheiden sie selbst.
          </p>
          {["a", "b"].map((key) => (
            <Row
              key={key}
              id={p[key]}
              title={"Als " + first(p[key]) + " ansehen"}
              sub={
                p[key + "Yes"]
                  ? "Demo · bereits gespielt"
                  : "Zum Perspektivwechsel"
              }
              go={() => go("gast", id + "-" + key)}
            />
          ))}
          <Hint>
            In deiner Vermittleransicht bliebe jede einzelne Antwort verborgen.
            Die Rollenauswahl ist nur für diese Demo.
          </Hint>
        </>
      )}
    </>
  );
}
export function Guest({ id }) {
  const { s, edit, go, open } = useHub();
  const [pair, role] = (id || "").split("-"),
    p = s.pairs.find((x) => x.id === pair);
  const done = () => {
    go("chancen");
    open("pair", pair);
  };
  if (!p || !["a", "b"].includes(role))
    return (
      <div className="guest">
        <B onClick={() => go("heute")}>Zurück zu Mesh</B>
      </div>
    );
  const reply = (yes) => {
    edit((d) => {
      let v = d.pairs.find((x) => x.id === pair);
      if (!yes) v.closed = true;
      else v[role + "Yes"] = true;
      if (
        v.aYes &&
        v.bYes &&
        !d.evidence.includes("bridge") &&
        !d.rejected.includes("bridge")
      )
        d.evidence.unshift("bridge");
    });
    done();
  };
  return (
    <main className="guest">
      <div className="between">
        <span className="brand">
          <Mark /> Mesh
        </span>
        <B variant="line" onClick={done}>
          Zurück zu David
        </B>
      </div>
      <section className="box padded">
        <div className="meshlabel">
          <Avatar id={p[role]} size={48} />
          Du spielst {first(p[role])}
        </div>
        {p.closed ? (
          <h2>Vorstellung beendet.</h2>
        ) : p.aYes && p.bYes ? (
          <>
            <h2>Ihr habt beide zugesagt.</h2>
            <By asButton={false} id={p[role === "a" ? "b" : "a"]} />
          </>
        ) : (
          <>
            <h2>David möchte dir jemanden vorstellen.</h2>
            <p className="quote">
              „Ich glaube, ihr hättet euch zu diesem Thema etwas zu sagen.“
            </p>
            <p>
              <b>{p.topic}</b>
            </p>
            <Hint>
              Nur nach zwei Zusagen werden eure Namen und der Weg zum Gespräch
              sichtbar. Du kannst bis dahin jederzeit zurückziehen.
            </Hint>
            <div className="actions">
              {!p[role + "Yes"] ? (
                <B onClick={() => reply(true)}>Ja, gerne</B>
              ) : (
                <B onClick={done}>Zusage beibehalten</B>
              )}
              <B variant="line" onClick={() => reply(false)}>
                {p[role + "Yes"] ? "Zusage zurückziehen" : "Nein, danke"}
              </B>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
