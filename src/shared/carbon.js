// ── Carbon ───────────────────────────────────────────────────────────────────
// The grid's carbon intensity by hour, the home's energy by hour and what follows from both: shared by the full and
// the mini card, and read by the tests.
export const CA_HOUR = 36e5;
// The weeks the usual hours are worked out from.
export const CA_DAYS = 28;

// A sensor of the grid's carbon intensity: grams of CO₂ per kWh, however the unit is written.
export const caIsIntensity = (st) => /^g\s*CO.?2?.*\/\s*kWh$/i.test(String(st?.attributes?.unit_of_measurement ?? "").trim());

// What the card reads: the intensity (`entity`, else the first sensor in g CO₂ / kWh), the fossil share
// (`fossil_entity`, else the percentage of the same device) and the home's energy meters (`energy`, else the grid
// consumption of the Energy dashboard).
export const caSources = (hass, config, prefs) => {
  const states = hass.states || {};
  const entity = config.entity || Object.keys(states).find((id) => id.startsWith("sensor.") && caIsIntensity(states[id])) || null;
  const device = hass.entities?.[entity]?.device_id;
  const fossil =
    config.fossil_entity ||
    (device &&
      Object.keys(hass.entities).find((id) => id !== entity && hass.entities[id].device_id === device && states[id]?.attributes?.unit_of_measurement === "%")) ||
    null;
  const list = (Array.isArray(config.energy) ? config.energy : [config.energy]).filter((x) => typeof x === "string" && x);
  const flows = (prefs?.energy_sources || []).filter((s) => s.type === "grid").flatMap((s) => (s.flow_from || []).map((f) => f.stat_energy_from).concat(s.stat_energy_from || []));
  return { entity, fossil, energy: list.length ? list : [...new Set(flows.filter(Boolean))] };
};

// The statistics' rows by hour: `field` (mean or change), summed over `ids`.
export const caRows = (res, ids, field) => {
  const out = new Map();
  for (const id of ids)
    for (const r of res?.[id] || []) {
      const v = r[field] == null ? NaN : Number(r[field]);
      const t = typeof r.start === "number" ? r.start : new Date(r.start).getTime();
      if (Number.isFinite(v)) out.set(t, (out.get(t) || 0) + v);
    }
  return out;
};

// The usual intensity of each hour of the day (0–23) in `tz`: the average of the hours known; null when none is.
export const caUsual = (hours, tz) => {
  const sum = Array(24).fill(0);
  const n = Array(24).fill(0);
  for (const [t, v] of hours) {
    const { h } = rcParts(t, tz);
    sum[h] += v;
    n[h] += 1;
  }
  return sum.map((s, h) => (n[h] ? s / n[h] : null));
};

// The value under which a share `q` of the sorted list lies.
const caQuantile = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];

// The limits of the four steps between the five colours, from the hours known (a day's worth at least): the grid of
// each country has its own scale. `low` and `high` of the config win: under `low` the grid is low-carbon, from
// `high` on it is high.
export const caLimits = (hours, config) => {
  const sorted = [...hours.values()].sort((a, b) => a - b);
  const known = sorted.length >= 24;
  const num = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
  const low = num(config.low) ?? (known ? caQuantile(sorted, 0.45) : 100);
  const high = Math.max(low, num(config.high) ?? (known ? caQuantile(sorted, 0.8) : 300));
  return [low * 0.85, low, high, high * 1.2].map((v) => Math.round(v));
};

// The step (0–4) of a value: under the first limit 0, from the last one on 4.
export const caStep = (v, limits) => limits.filter((l) => v >= l).length;

export const caState = (v, limits) => (v < limits[1] ? "low" : v < limits[2] ? "medium" : "high");

// The two cleanest three-hour slots of a usual day, at least six hours apart, in the day's order: `{ h, v }`, the
// first hour and the average. A slot may run past midnight.
export const caWindows = (usual) => {
  if (usual.some((v) => v == null)) return [];
  const slots = usual.map((_, h) => ({ h, v: (usual[h] + usual[(h + 1) % 24] + usual[(h + 2) % 24]) / 3 })).sort((a, b) => a.v - b.v);
  const gap = (a, b) => Math.min(Math.abs(a - b), 24 - Math.abs(a - b));
  const second = slots.find((s) => gap(s.h, slots[0].h) >= 6);
  return [slots[0], second].filter(Boolean).sort((a, b) => a.h - b.h);
};

// What the home emitted from `from` to `to`: each hour's energy at that hour's intensity (the usual one when the
// hour is not known). `{ kwh, g }`, or null without energy.
export const caEmitted = (energy, hours, usual, from, to, tz) => {
  let kwh = 0;
  let g = 0;
  let any = false;
  for (const [t, e] of energy) {
    if (t < from || t >= to) continue;
    const v = hours.get(t) ?? usual[rcParts(t, tz).h];
    if (v == null) continue;
    any = true;
    kwh += e;
    g += e * v;
  }
  return any ? { kwh, g } : null;
};

// The last seven days, today last: each day's first midnight and its 24 hours (null: not known, or to come).
export const caWeek = (hours, now, tz) =>
  Array.from({ length: 7 }, (_, i) => {
    const start = rcDayStart(now, tz, i - 6);
    const p = rcParts(start, tz);
    return { t: start, h: Array.from({ length: 24 }, (_x, h) => hours.get(rcWall(p.y, p.mo, p.d, h, 0, tz)) ?? null) };
  });

// The appliances compared: `appliances` of the config, else a dishwasher, a washing machine and a car.
export const caAppliances = (config, t) => {
  const own = Array.isArray(config.appliances) ? config.appliances.filter((a) => a && Number(a.kwh) > 0) : null;
  const list = own ?? [
    { name: t("dishwasher"), icon: "mdi:dishwasher", kwh: 1.1 },
    { name: t("washing_machine"), icon: "mdi:washing-machine", kwh: 0.8 },
    { name: t("car"), icon: "mdi:car-electric", kwh: 8 },
  ];
  return list.map((a) => ({ name: String(a.name ?? t("appliance")), icon: a.icon || "mdi:power-plug", kwh: Number(a.kwh) }));
};

// The best usual hour and the worst one of the next 24: `{ h, v }` each (the hour now left out), or null.
export const caExtremes = (usual, hour) => {
  const next = Array.from({ length: 23 }, (_, i) => (hour + 1 + i) % 24)
    .map((h) => ({ h, v: usual[h] }))
    .filter((x) => x.v != null);
  if (!next.length) return null;
  return { best: next.reduce((a, b) => (b.v < a.v ? b : a)), worst: next.reduce((a, b) => (b.v > a.v ? b : a)) };
};
