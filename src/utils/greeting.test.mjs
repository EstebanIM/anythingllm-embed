import { test } from "node:test";
import assert from "node:assert/strict";
import { firstName, pickGreeting } from "./greeting.js";

test("firstName keeps only the first word of the full name", () => {
  assert.equal(firstName("Yohan Pérez Soto"), "Yohan");
  assert.equal(firstName("  María José Riffo "), "María");
  assert.equal(firstName("Ana"), "Ana");
});

test("firstName returns null when there is no usable name", () => {
  assert.equal(firstName(null), null);
  assert.equal(firstName(undefined), null);
  assert.equal(firstName(""), null);
  assert.equal(firstName("   "), null);
  assert.equal(firstName(42), null);
});

test("firstName caps an overlong word so it cannot break the layout", () => {
  assert.equal(firstName("A".repeat(80)), "A".repeat(30));
});

test("pickGreeting fills the name into the chosen question", () => {
  const named = ["¿Qué quieres aprender hoy, {{name}}?", "¿Por dónde comenzamos hoy, {{name}}?"];
  const anonymous = ["¿Qué quieres aprender hoy?", "¿Por dónde comenzamos hoy?"];
  assert.equal(pickGreeting({ named, anonymous, name: "Yohan", random: () => 0 }), "¿Qué quieres aprender hoy, Yohan?");
  assert.equal(pickGreeting({ named, anonymous, name: "Yohan", random: () => 0.99 }), "¿Por dónde comenzamos hoy, Yohan?");
});

test("pickGreeting uses the anonymous questions without a name", () => {
  const named = ["¿Qué quieres aprender hoy, {{name}}?"];
  const anonymous = ["¿Qué quieres aprender hoy?"];
  assert.equal(pickGreeting({ named, anonymous, name: null, random: () => 0 }), "¿Qué quieres aprender hoy?");
});

test("pickGreeting returns null when the lists are missing or empty", () => {
  assert.equal(pickGreeting({ named: [], anonymous: [], name: "Yohan", random: () => 0 }), null);
  assert.equal(pickGreeting({ named: "no-list", anonymous: undefined, name: null, random: () => 0 }), null);
});
