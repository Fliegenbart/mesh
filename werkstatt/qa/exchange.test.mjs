import test from "node:test";
import assert from "node:assert/strict";
import {
  sampleMission as m,
  selection,
  ready,
  allow,
  visible,
  advance,
  bake,
  publicTip,
  day,
  validMission,
} from "../exchange.mjs";
const now = 1250000;
const grant = () =>
  allow(
    m,
    {
      kind: "experience",
      fields: { ...bake, idea: "NICHT DA", secret: "SEHR PRIVAT" },
    },
    now,
  );
const invite = {
  type: "invite",
  criterion: m.criteria[0],
  basis: "choice",
  text: "Dürfen wir darüber sprechen?",
};
const yes = { type: "accept", alias: "R." };
const act = (s, a) => advance(s, m, a, now);
test("The employer projection has no private fields, bystander notes or alias", () => {
  assert.equal(visible(null, m, now), null);
  const s = grant();
  const extra = {
    ...s,
    transcript: "PRIVAT",
    contact: "NICHT DA",
    messages: [{ by: "ich", text: "PRIVAT" }],
  };
  const view = visible(extra, m, now);
  assert.deepEqual(view.card.fields, bake);
  assert(!/NICHT DA|PRIVAT/.test(JSON.stringify(view)));
  assert.equal(view.contact, null);
  assert(!publicTip(m).includes(bake.experience));
  assert(ready(selection("idea", { idea: "Ein Gedanke", ...bake })));
  assert.deepEqual(selection("idea", { idea: "Ein Gedanke", ...bake }).fields, {
    idea: "Ein Gedanke",
    question: bake.question,
  });
  assert.equal(ready(selection("experience", { choice: "allein" })), false);
  assert.throws(() => selection("private", {}));
});
test("A specific mission, an unchanged snapshot and a seven-day maximum", () => {
  const value = selection("experience", bake),
    s = allow(m, value, now);
  value.fields.experience = "Verändert";
  assert.equal(visible(s, m, now).card.fields.experience, bake.experience);
  assert(visible(s, m, now + 7 * day - 1));
  assert.equal(visible(s, m, now + 7 * day), null);
  assert.equal(visible(s, { ...m, id: "andere" }, now), null);
  assert.equal(advance(s, m, invite, now + 7 * day), null);
});
test("One concrete excerpt and an actual published criterion must precede the second yes", () => {
  const s = grant();
  for (const a of [
    yes,
    { ...invite, criterion: "Haarfarbe" },
    { ...invite, basis: "question" },
    { ...invite, basis: "fremdbild" },
    { ...invite, text: "   " },
    { type: "say", by: "ich", text: "Vorab" },
  ])
    assert.deepEqual(act(s, a), s);
  const r = act(s, invite);
  assert.equal(r.contact, null);
  assert.equal(r.reply.basis, "choice");
  assert.deepEqual(act(r, { type: "cancelInvite" }), s);
  assert.deepEqual(act(r, { ...yes, alias: " " }), r);
  const mutual = act(r, yes);
  assert.equal(mutual.contact, "R.");
  const sent = act(mutual, { type: "say", by: "ich", text: "Danke" });
  assert.deepEqual(sent.messages, [{ by: "ich", text: "Danke" }]);
  for (const type of ["withdraw", "decline"]) {
    assert.equal(act(sent, { type }), null);
    assert.equal(act(r, { type }), null);
  }
});
test("A team must describe its own choice first", () => {
  assert.equal(validMission(m), true);
  assert.equal(validMission({ ...m, decision: "" }), false);
  assert.equal(
    validMission({ ...m, criteria: ["eins", "Eins", "drei"] }),
    false,
  );
});

import { roundFor, takeaway, exercises } from "../change.mjs";
test("A second round requires two yeses. Both replies lock, and only two sentences can be kept", () => {
  const ex = exercises.abendfahrt;
  const offer = { type: "offer", ...ex };
  const answer = { type: "respond", answer: ex.answer };
  const feedback = { type: "reflect", seen: ex.seen, open: ex.open };
  const s = grant(),
    r = act(s, invite),
    connected = act(r, yes);
  for (const before of [s, r]) assert.deepEqual(act(before, offer), before);
  for (const before of [
    answer,
    feedback,
    { ...offer, team: " " },
    { ...offer, change: "x".repeat(501) },
  ])
    assert.deepEqual(act(connected, before), connected);
  const proposed = act(connected, offer);
  assert(!proposed.round.answer && !proposed.round.mirror);
  assert.equal(roundFor(proposed.round, false, false).team, "");
  assert.equal(roundFor(proposed.round, false, true).team, ex.team);
  assert.equal(roundFor(proposed.round, true, false).team, ex.team);
  assert.deepEqual(act(proposed, feedback), proposed);
  assert.deepEqual(act(proposed, { ...offer, team: "changed" }), proposed);
  const discussed = act(proposed, answer);
  assert.equal(roundFor(discussed.round, false, false).team, ex.team);
  assert.deepEqual(act(discussed, { ...answer, answer: "changed" }), discussed);
  assert.deepEqual(act(discussed, { ...feedback, seen: "" }), discussed);
  assert.equal(takeaway(discussed, m), null);
  const complete = act(discussed, feedback);
  assert.deepEqual(act(complete, { ...feedback, open: "changed" }), complete);
  const note = takeaway(complete, m);
  assert.deepEqual(note, {
    id: m.id + "-" + s.until,
    org: m.org,
    role: m.role,
    seen: ex.seen,
    open: ex.open,
  });
  assert.equal(takeaway(complete, { ...m, id: "zweite" }), null);
  assert.equal(act(complete, { type: "withdraw" }), null);
  assert.equal(advance(complete, m, feedback, s.until), null);
  assert.equal(visible({ ...s, round: complete.round }, m, now).round, null);
});

import { scene } from "../exchange.mjs";
test("Scenario links can only load fictional material", () => {
  assert.equal(scene("#spielplan?durch=irgendwer", now), null);
  assert.equal(scene("#firma", now), null);
  assert.equal(scene("#beispiel", now), null);
  const review = scene("#stadtlinie", now);
  assert.deepEqual(review.card.fields, bake);
  assert.equal(review.reply, null);
  assert.equal(review.contact, null);
  const other = scene("#spielplan", now);
  assert.equal(other.contact, "Elisa");
  assert.equal(other.round.team, exercises.abendfahrt.team);
  assert.equal(other.round.answer, "");
  assert.equal(other.round.mirror, null);
});
