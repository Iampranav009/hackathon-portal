import test from "node:test";
import assert from "node:assert/strict";
import { isAiEvent, isFreeEntry, isPaidEntry, searchHackathons } from "../lib/event-search.ts";

const recognizer = { title: "AI Agent Build Day", city: "Pune", mode: "online", source: "Devfolio", dates: "12 Jan 2027", fee: "Free entry", tags: ["Next.js", "GenAI"], prize: "₹1,00,000" };
const broad = { title: "Build Day", city: "Pune", mode: "online", source: "Devfolio", tags: ["Next.js", "AI"], description: "Build an AI agent in two hours." };

test("uses every significant query word across fields and aliases", () => {
  assert.deepEqual(searchHackathons([broad, recognizer], "dev folio remote AI agents pune January NextJS"), [recognizer]);
  assert.deepEqual(searchHackathons([broad, recognizer], "₹1 lakh"), [recognizer]);
  assert.deepEqual(searchHackathons([recognizer], "2 lakh"), []);
  assert.deepEqual(searchHackathons([recognizer], "Pune Kolkata"), []);
  assert.deepEqual(searchHackathons([{ title: "Machine Learning Hack" }], "ML"), [{ title: "Machine Learning Hack" }]);
});

test("boosts useful titles over incidental mentions; ties preserve input order", () => {
  assert.deepEqual(searchHackathons([broad, recognizer], "AI agent"), [recognizer, broad]);
  const first = { title: "Code Camp One", tags: ["AI"] };
  const second = { title: "Code Camp Two", tags: ["AI"] };
  assert.deepEqual(searchHackathons([second, first], "AI"), [second, first]);
  assert.deepEqual(searchHackathons([broad, recognizer], "  "), [broad, recognizer]);
  assert.deepEqual(searchHackathons([broad, recognizer], "hackathons"), [broad, recognizer]);
});

test("normalizes spelling, accents, punctuation and month aliases", () => {
  const event = { title: "La Café Build 2.0", city: "Bengaluru", mode: "offline", dates: "February 2027", tags: ["React.js"] };
  assert.deepEqual(searchHackathons([event], "Cafe Bangalore in-person Feb ReactJS"), [event]);
  const marathi = { title: "पुणे तंत्रज्ञान" };
  assert.deepEqual(searchHackathons([marathi], "पुणे"), [marathi]);
});

test("doesn't treat unknown prices or free preliminary rounds as free entry", () => {
  assert.equal(isFreeEntry({ fee: "Free entry" }), true);
  assert.equal(isFreeEntry({ fee: "Free (UNCONFIRMED)" }), false);
  assert.equal(isFreeEntry({ fee: "Round 1 free; Round 2 fee TBA" }), false);
  assert.equal(isFreeEntry({ fee: "Free (finalists pay ₹1,000/team)" }), false);
  assert.equal(isFreeEntry({ fee: "Hackathon entry FREE · Platform access ₹500" }), true);
  assert.equal(isPaidEntry({ fee: "₹100 per team" }), true);
  assert.equal(isPaidEntry({ fee: "Rs 2,500 per team" }), true);
  assert.equal(isPaidEntry({ fee: "Paid (amount UNCONFIRMED)" }), true);
  assert.equal(isPaidEntry({ fee: null }), false);
  assert.deepEqual(searchHackathons([broad, recognizer], "free AI"), [recognizer]);
});

test("doesn't infer format from participating instructions or AI from word fragments", () => {
  const hybrid = { title: "Mumbai Maker Day", mode: "hybrid", description: "Register online for our offline finale" };
  assert.deepEqual(searchHackathons([hybrid], "online Mumbai"), []);
  assert.deepEqual(searchHackathons([hybrid], "hybrid Mumbai"), [hybrid]);
  assert.equal(isAiEvent({ title: "Mumbai Railway Buildathon" }), false);
  assert.equal(isAiEvent({ title: "Build Week", tags: ["Agentic AI"] }), true);
});
