import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const json = (v) => JSON.parse(JSON.stringify(v));
const settle = async () => {
  for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, 0));
};

// A card in a scene of the mock home, once its data have come. Every selector of its shadow root is answered with a
// node that records its listeners.
const make = async (tag, scene, options) => {
  const { hass, config, now } = makeHass(scene, options);
  const env = load({ now });
  const card = new env.cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  return { env, card, hass, nodes, html: () => card.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>/, "") };
};

const ca = load();
const TZ = "Europe/Paris";
const at = (d, h) => Date.UTC(2026, 11, d, h - 1);

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["carbon-card", "carbon-mini-card"]) {
    assert.ok(ca.customElements.get(tag), tag);
    assert.ok(ca.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(ca.window.customCards.map((c) => c.type)), ["carbon-card", "carbon-mini-card"]);
});

test("a carbon intensity sensor is known by its unit", () => {
  const is = (unit_of_measurement) => ca.caIsIntensity({ attributes: { unit_of_measurement } });
  for (const u of ["gCO2eq/kWh", "g CO₂/kWh", "g CO2 / kWh", "gCO2/kWh"]) assert.ok(is(u), u);
  for (const u of ["kWh", "g/m³", "%", "ppm", undefined]) assert.ok(!is(u), String(u));
});

test("sources: found by themselves, the config wins", () => {
  const { hass } = makeHass("low");
  const prefs = { energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: "sensor.a" }, { stat_energy_from: "sensor.b" }] }, { type: "solar", stat_energy_from: "sensor.sun" }] };
  assert.deepEqual(json(ca.caSources(hass, {}, prefs)), { entity: "sensor.grid_carbon_intensity", fossil: "sensor.grid_fossil_share", energy: ["sensor.a", "sensor.b"] });
  assert.deepEqual(json(ca.caSources(hass, { entity: "sensor.x", fossil_entity: "sensor.f", energy: ["sensor.c"] }, prefs)), { entity: "sensor.x", fossil: "sensor.f", energy: ["sensor.c"] });
  assert.deepEqual(json(ca.caSources(hass, {}, { energy_sources: [{ type: "grid", stat_energy_from: "sensor.new" }] }).energy), ["sensor.new"], "the newer shape of the settings");
});

test("limits: from the hours known, the config wins, never upside down", () => {
  const hours = new Map(Array.from({ length: 100 }, (_, i) => [i, i + 1]));
  assert.deepEqual(json(ca.caLimits(hours, {})), [39, 46, 81, 97]);
  assert.deepEqual(json(ca.caLimits(hours, { low: 50, high: 60 })), [43, 50, 60, 72]);
  assert.deepEqual(json(ca.caLimits(hours, { low: 200 })), [170, 200, 200, 240]);
  assert.deepEqual(json(ca.caLimits(new Map(), {})), [85, 100, 300, 360], "no history yet");
  const l = [39, 46, 81, 97];
  assert.deepEqual([10, 39, 50, 90, 97].map((v) => ca.caStep(v, l)), [0, 1, 2, 3, 4]);
  assert.deepEqual([45, 46, 81].map((v) => ca.caState(v, l)), ["low", "medium", "high"]);
});

test("the usual day in the home's zone, its clean slots, the hours to come", () => {
  const hours = new Map([[at(20, 8), 40], [at(21, 8), 60], [at(21, 9), 30]]);
  const usual = ca.caUsual(hours, TZ);
  assert.deepEqual([usual[8], usual[9], usual[10]], [50, 30, null]);
  assert.deepEqual(json(ca.caWindows(usual)), [], "a whole day is needed");
  const day = Array.from({ length: 24 }, (_, h) => (h >= 23 || h < 2 ? 10 : h >= 12 && h < 15 ? 20 : 50));
  assert.deepEqual(json(ca.caWindows(day)), [{ h: 12, v: 20 }, { h: 23, v: 10 }], "one may run past midnight");
  assert.deepEqual(json(ca.caExtremes(day, 23)), { best: { h: 0, v: 10 }, worst: { h: 2, v: 50 } });
  assert.equal(ca.caExtremes(Array(24).fill(null), 3), null);
});

test("what the home emitted: each hour at its own intensity, the usual one when it is not known", () => {
  const energy = new Map([[at(22, 8), 1], [at(22, 9), 2], [at(22, 10), 4]]);
  const hours = new Map([[at(22, 8), 100]]);
  const usual = Array(24).fill(null);
  usual[9] = 50;
  assert.deepEqual(json(ca.caEmitted(energy, hours, usual, at(22, 0), at(23, 0), TZ)), { kwh: 3, g: 200 });
  assert.equal(ca.caEmitted(new Map(), hours, usual, 0, 9e15, TZ), null);
});

test("full card, a clean grid: the figure, the usual one, the week, the clean hours, the folded sections", async () => {
  const { html, hass } = await make("carbon-card", "low");
  const h = html();
  assert.match(h, /tone t-green"/);
  assert.match(h, /36 <small>g CO₂ \/ kWh/);
  assert.match(h, /Usual at|usual at 14:00/);
  assert.equal((h.match(/class="wd/g) || []).length, 7);
  assert.match(h, /Home today/);
  assert.match(h, /If you start it now/);
  assert.match(h, /96 % Low-carbon/);
  assert.equal(hass.ws.filter((m) => m.type.startsWith("recorder")).length, 2, "the intensity and the energy, once");
});

test("the tone follows the grid", async () => {
  assert.match((await make("carbon-card", "medium")).html(), /tone t-amber"/);
  const { html } = await make("carbon-card", "high");
  assert.match(html(), /tone t-red"/);
  assert.match(html(), /better at/i);
});

test("no sensor, an unavailable one, no history", async () => {
  assert.match((await make("carbon-card", "low", { states: {} })).html(), /No sensor of the grid/);
  const { hass } = makeHass("low");
  const id = "sensor.grid_carbon_intensity";
  const off = await make("carbon-card", "low", { states: { ...hass.states, [id]: { ...hass.states[id], state: "unavailable" } } });
  assert.match(off.html(), /not available right now/);
  const bare = await make("carbon-card", "low", { callWS: async () => null });
  assert.match(bare.html(), /The hours fill in/);
  assert.match(bare.html(), /36 <small>/);
});

test("the sources given by hand, their share of the total", async () => {
  const { hass } = makeHass("low");
  const states = { ...hass.states, "sensor.nuclear": { state: "300", attributes: {} }, "sensor.wind": { state: "100", attributes: { friendly_name: "Wind" } }, "sensor.off": { state: "unavailable", attributes: {} } };
  const { html } = await make("carbon-card", "low", { config: { mix: [{ entity: "sensor.nuclear", name: "<Nuclear>" }, "sensor.wind", "sensor.off"] }, states });
  assert.match(html(), /75 % &lt;Nuclear&gt;/);
});

test("own appliances; none with an empty list", async () => {
  assert.deepEqual(json(ca.caAppliances({ appliances: [{ name: "Oven", kwh: 1.5 }, { name: "Bad" }] }, String)), [{ name: "Oven", icon: "mdi:power-plug", kwh: 1.5 }]);
  assert.doesNotMatch((await make("carbon-card", "low", { config: { appliances: [] } })).html(), /If you start it now/);
});

test("mini card: three figures; the title escaped", async () => {
  const { html } = await make("carbon-mini-card", "low", { config: { title: "<b>x</b>" } });
  assert.match(html(), /&lt;b&gt;x/);
  assert.match(html(), /class="sl">Grid|Grid<\/span>/);
  assert.match(html(), /Clean hours/);
  assert.doesNotMatch(html(), /class="wk"/);
});

test("the statistics are fetched again on the timer only", async () => {
  const { env, card, hass } = await make("carbon-card", "low");
  const n = hass.ws.length;
  card.hass = { ...hass };
  await settle();
  assert.equal(hass.ws.length, n);
  card.connectedCallback();
  env.window.tick();
  await settle();
  assert.equal(hass.ws.length, n + 2);
  card.disconnectedCallback();
});
