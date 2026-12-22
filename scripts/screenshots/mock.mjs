// The mock home of the screenshots and animations: a carbon intensity sensor with its fossil share, the Energy
// dashboard's grid meter, and the recorder's hours of the last four weeks. The clock is fixed, so that a capture only
// changes when the card does.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-12-22T13:00:00Z", last_updated: "2026-12-22T13:00:00Z" });

const GRID = "sensor.grid_carbon_intensity";
const METER = "sensor.grid_energy";

// `scene`: low (14:00), medium (9:00) or high (19:00).
const SCENES = { low: [14, 36], medium: [9, 49], high: [19, 74] };
export const SCENE_NAMES = Object.keys(SCENES);

// The usual day (g CO₂ / kWh) and the home's (kWh), hour by hour.
const DAY = [34, 32, 31, 30, 30, 32, 38, 47, 52, 48, 44, 41, 38, 36, 37, 41, 49, 58, 61, 56, 49, 43, 39, 36];
const HOME = [0.28, 0.26, 0.25, 0.25, 0.25, 0.3, 0.7, 1.1, 0.8, 0.5, 0.4, 0.45, 1, 0.9, 0.5, 0.4, 0.5, 0.9, 1.4, 1.6, 1.1, 0.8, 0.5, 0.3];

export const pageScript = () => `(() => {
  const R = Date;
  const clock = { now: ${new Date(2026, 11, 22, 14, 10).getTime()} };
  window.__clock = clock;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [clock.now])); }
    static now() { return clock.now; }
  };
  window.__ws = async function (msg) {
    const d = this.__ws;
    if (!d) return null;
    if (msg.type === "energy/get_prefs") return { energy_sources: [{ type: "grid", flow_from: [{ stat_energy_from: "${METER}" }] }] };
    if (msg.type !== "recorder/statistics_during_period") return null;
    const out = {};
    const from = new R(msg.start_time).getTime();
    for (const id of msg.statistic_ids) {
      out[id] = [];
      for (let t = from; t < d.now - 36e5; t += 36e5) {
        const at = new R(t);
        const h = at.getHours();
        const day = Math.round((t - from) / 864e5);
        const f = [0.8, 1.05, 1, 1.18, 1.3, 1.1, 0.86][at.getDay()] * (1 + 0.05 * Math.sin(day * 5 + h));
        out[id].push(id === "${METER}" ? { start: t, change: d.home[h] } : { start: t, mean: Math.round(d.day[h] * f) });
      }
    }
    return out;
  };
})();`;

export const setup = (s) => {
  const [hour, value] = SCENES[s.scene ?? "low"];
  return {
    hass: {
      language: "en",
      locale: { language: "en", time_format: "24" },
      config: {},
      entities: { [GRID]: { entity_id: GRID, device_id: "grid" }, "sensor.grid_fossil_share": { entity_id: "sensor.grid_fossil_share", device_id: "grid" } },
      states: {
        [GRID]: { ...st(GRID, String(value), { unit_of_measurement: "gCO2eq/kWh", state_class: "measurement", friendly_name: "Carbon intensity" }), last_updated: new Date(2026, 11, 22, hour, 0).toISOString() },
        "sensor.grid_fossil_share": st("sensor.grid_fossil_share", "4.2", { unit_of_measurement: "%", state_class: "measurement" }),
        [METER]: st(METER, "41362.4", { unit_of_measurement: "kWh", device_class: "energy", state_class: "total_increasing", friendly_name: "Grid energy" }),
      },
      __ws: { day: DAY, home: HOME, now: new Date(2026, 11, 22, hour, 10).getTime() },
    },
    config: { ...s.config },
    open: s.open,
  };
};
