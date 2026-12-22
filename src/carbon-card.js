/**
 * carbon-card / carbon-mini-card: the carbon intensity of the electricity grid, illustrated. How clean the power is
 * right now, the last seven days hour by hour, the hours that are usually clean, and what the home emits.
 * https://github.com/juju35/ha-carbon-card
 */

// The statistics are fetched again every 15 minutes (the recorder compiles them every hour).
const CA_REFRESH = 15 * 60 * 1000;
// One third of a turn of the wind turbines (s), by state: a loop of the animation.
const CA_TURN = { low: 2, medium: 3, high: 6 };
// The five steps of the week's grid, clean to carbon-heavy.
const CA_STEPS = ["#cfe9d6", "#8cc79d", "#f0c36a", "#d98540", "#9c3a26"];

// ── Header ───────────────────────────────────────────────────────────────────
// A pylon, two wind turbines, a gas plant and a cooling tower on the hills. The dirtier the grid, the greyer the sky,
// the slower the turbines and the thicker the gas plant's smoke.
const caScene = (state, night, uid, animate) => {
  const lv = { medium: 1, high: 2 }[state] ?? 0;
  const sky = night ? [["#10203a", "#1b3a46"], ["#1a2234", "#33332f"], ["#231f25", "#42302a"]][lv] : [["#bfe3f5", "#eef8ee"], ["#d8e3ea", "#f5efe0"], ["#c9c3bd", "#ecdfd0"]][lv];
  const hills = night ? (lv < 2 ? ["#2c5a58", "#1a3b3a"] : ["#3d3a38", "#282624"]) : lv < 2 ? ["#b9dcb4", "#6fb26a"] : ["#c8c2a8", "#8f9a70"];
  const blade = night ? "#dfe7ee" : "#fff";
  const mast = night ? "#8b9bb0" : "#c3cfda";
  const turbine = (x, y, s, a) => {
    const spin = animate ? `<animateTransform attributeName="transform" type="rotate" from="${a}" to="${a + 120}" dur="${CA_TURN[state] ?? 2}s" repeatCount="indefinite"/>` : "";
    const blades = [0, 120, 240].map((r) => `<path d="M0 0Q2.4 -7 .5 -19Q-1.6 -9 0 0" fill="${blade}" transform="rotate(${r})"/>`).join("");
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1 0H1L2 ${((84 - y) / s).toFixed(1)}H-2Z" fill="${mast}"/><g class="rotor" transform="rotate(${a})">${blades}${spin}</g><circle r="1.8" fill="${blade}"/></g>`;
  };
  const light = night
    ? `<g fill="#fff" opacity=".7"><circle cx="226" cy="14" r=".9"/><circle cx="252" cy="8" r=".7"/><circle cx="300" cy="17" r=".9"/><circle cx="196" cy="9" r=".7"/><circle cx="120" cy="12" r=".8"/><circle cx="60" cy="8" r=".7"/></g><circle cx="318" cy="16" r="6" fill="#f4e9c0"/>`
    : `<radialGradient id="${uid}g"><stop offset="0" stop-color="#ffd766" stop-opacity=".55"/><stop offset="1" stop-color="#ffd766" stop-opacity="0"/></radialGradient><circle cx="318" cy="18" r="22" fill="url(#${uid}g)"/><circle cx="318" cy="18" r="7.5" fill="${["#ffcf4d", "#f3cf7a", "#dcae7e"][lv]}"/>`;
  const puffs = (list, fill, opacity) => `<g fill="${fill}" opacity="${opacity}">${list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;
  const smoke = lv ? puffs([[318, 39, 4], [313, 33, 5], ...(lv > 1 ? [[305, 27, 7], [294, 22, 8], [281, 18, 8], [268, 15, 6]] : [])], night ? "#6b6460" : "#7d7672", lv > 1 ? 0.8 : 0.45) : "";
  const plant = night ? "#4a4f5a" : "#8d7f78";
  const panes = lv ? "#ffcf6b" : night ? "#2f3440" : "#d9cfc8";
  const svg = `<defs><linearGradient id="${uid}t"><stop offset="0" stop-color="${night ? "#8794a5" : "#e9edf1"}"/><stop offset="1" stop-color="${night ? "#64707f" : "#c2cad4"}"/></linearGradient></defs>${light}
    <path d="M-900 66Q-500 54 -200 68T0 66Q60 58 130 68T260 62T380 58V90H-900Z" fill="${hills[0]}"/>
    ${turbine(236, 44, 0.85, 20)}${turbine(262, 34, 1.1, 70)}
    ${puffs([[349, 39, 6], [343, 32, 6], [353, 29, 7.5], [363, 22, 8], [374, 15, 8]], night ? "#c9d5e2" : "#fff", night ? 0.55 : 0.95)}
    <path d="M331 84Q340 62 337 42H361Q358 62 367 84Z" fill="url(#${uid}t)"/><ellipse cx="349" cy="42" rx="12" ry="2" fill="${night ? "#4d5866" : "#a9b3bf"}"/>
    <path d="M291 84V66L299 60V66L307 60V66L315 60V66H325V84Z" fill="${plant}"/><rect x="316" y="44" width="6" height="40" fill="${plant}"/><path d="M316 47H322M316 52H322" stroke="#c0442f" stroke-width="2.2"/><path d="M295 71h5v5h-5zM303 71h5v5h-5z" fill="${panes}"/>${smoke}
    <path d="M-900 76Q-400 68 0 80Q90 70 190 78T380 74V90H-900Z" fill="${hills[1]}"/>
    <path d="M206 84L212 48L218 84M203 56H221M205 63H219M209 66L216 74L207 78M215 66L208 74L217 78" stroke="${night ? "#93a2b5" : "#6c7886"}" stroke-width="1.2" fill="none"/><path d="M203 57Q100 74 0 60T-400 60M221 57Q250 72 291 68" stroke="${night ? "#93a2b5" : "#6c7886"}" stroke-width=".7" fill="none"/>`;
  return { svg, sky, ground: night ? ["#33553a", "#274230"] : ["#5b9a55", "#477f43"] };
};

// ── Card ─────────────────────────────────────────────────────────────────────
class CarbonCard extends ScCard {
  static tag = "carbon-card";
  static icon = "mdi:leaf";
  static i18n = CA_I18N;
  static tones = { low: "green", medium: "amber", high: "red" };
  static refresh = CA_REFRESH;
  static defaults = {
    illustration: true,
    illustration_theme: "auto",
    show_subtitle: true,
    show_week: true,
    show_home: true,
    show_appliances: true,
    show_power: true,
    animations: true,
  };

  // The first intensity sensor of the home, found by itself.
  static getStubConfig() {
    return {};
  }

  getCardSize() {
    return 6;
  }

  _sources() {
    const h = this._hass;
    // Looked for again only when the config, the Energy dashboard's settings, the registry or the entities' number change.
    return rcMemo((this._memo ||= {}), "src", [this._config, this._prefs, h.entities, Object.keys(h.states).length], () => caSources(h, this._config, this._prefs));
  }

  // The Energy dashboard's settings, once (only when the config names no meter).
  async _loadPrefs() {
    this._prefsAsked = true;
    this._prefs = (await Promise.resolve(this._hass.callWS({ type: "energy/get_prefs" })).catch(() => null)) || null;
    this._prefsAsked = "done";
    this._redraw();
  }

  // Four weeks of hours: the intensity's averages and the energy used.
  async _fetch({ entity, energy }) {
    const h = this._hass;
    const key = [entity, ...energy].join(",");
    this._busy = true;
    this._stale = false;
    const now = Date.now();
    const start_time = new Date(rcDayStart(now, rcZone(h), -CA_DAYS)).toISOString();
    const ask = (ids, types) =>
      ids.length ? Promise.resolve(h.callWS({ type: "recorder/statistics_during_period", start_time, statistic_ids: ids, period: "hour", types, units: { energy: "kWh" } })).catch(() => null) : null;
    try {
      const [mean, change] = await Promise.all([ask([entity], ["mean"]), ask(energy, ["change"])]);
      // A failed call keeps the hours already known.
      const old = this._data?.key === key ? this._data : {};
      this._data = { key, hours: mean ? caRows(mean, [entity], "mean") : (old.hours ?? new Map()), energy: change ? caRows(change, energy, "change") : (old.energy ?? new Map()) };
    } finally {
      this._busy = false;
    }
    this._redraw();
  }

  _collect() {
    const h = this._hass;
    const c = this._config;
    const canAsk = !!h.callWS;
    if (!c.energy && !this._prefsAsked && canAsk) this._loadPrefs();
    const src = this._sources();
    const st = h.states[src.entity];
    if (!st) return { state: "none", hint: this._t("none") };
    const key = [src.entity, ...src.energy].join(",");
    // Not before the Energy dashboard's settings are in: the energy is asked for with the intensity.
    if (canAsk && (c.energy || this._prefsAsked === "done") && !this._busy && (this._stale || this._data?.key !== key)) this._fetch(src);
    const now = Date.now();
    const tz = rcZone(h);
    const data = this._data?.key === key ? this._data : { hours: new Map(), energy: new Map() };
    const v = scNum(st);
    // The figures only change with new statistics, a new hour or another config.
    const past = rcMemo((this._memo ||= {}), "past", [data, c, Math.floor(now / CA_HOUR), tz], () => {
      const usual = caUsual(data.hours, tz);
      const today = rcDayStart(now, tz);
      const emitted = (from) => caEmitted(data.energy, data.hours, usual, from, now, tz);
      return { usual, limits: caLimits(data.hours, c), windows: caWindows(usual), week: caWeek(data.hours, now, tz), any: data.hours.size > 0, home: emitted(today), week7: emitted(rcDayStart(now, tz, -6)) };
    });
    const base = { ...past, id: src.entity, meter: src.energy.find((id) => h.states[id]) || "", fossil: scNum(h.states[src.fossil]), mix: this._mix() };
    if (v == null) return { ...base, state: "offline", pill: this._t("st_offline"), hint: this._t("offline") };
    const hour = rcParts(now, tz).h;
    const state = caState(v, past.limits);
    const u = past.usual[hour];
    const sub = u == null ? "" : this._t(v < u * 0.95 ? "sub_cleaner" : v > u * 1.05 ? "sub_dirtier" : "sub_usual");
    return { ...base, state, v, hour, sub, pill: this._t(`st_${state}`), at: Date.parse(st.last_updated || st.last_changed) || null, extremes: caExtremes(past.usual, hour) };
  }

  // The sources of the power (`mix`): each sensor's share of their total.
  _mix() {
    const list = (Array.isArray(this._config.mix) ? this._config.mix : []).map((m) => (typeof m === "string" ? { entity: m } : m)).filter((m) => m?.entity);
    const rows = list.map((m) => {
      const st = this._hass.states[m.entity];
      return { name: m.name || st?.attributes?.friendly_name || m.entity, v: Math.max(0, scNum(st) ?? 0) };
    });
    const total = rows.reduce((a, r) => a + r.v, 0);
    return total > 0 ? rows.map((r) => ({ name: r.name, p: (r.v / total) * 100 })) : [];
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  _scene(m, night, uid) {
    return caScene(m.state, night, uid, this._animate());
  }

  // « 14:00 », an hour of the day.
  _hour(h) {
    return this._clock(Date.UTC(2026, 0, 1, h % 24), "UTC");
  }

  _g(v) {
    return `${this._fmt(v)} g`;
  }

  _slot({ h }) {
    return `${this._hour(h)} – ${this._hour(h + 3)}`;
  }

  // Grams, or kilograms from 1,000 g on: [figure, unit].
  _mass(g) {
    return g >= 1000 ? [this._fmt(g / 1000, 1), "kg"] : [this._fmt(g), "g"];
  }

  _now(m) {
    const [, low, high] = m.limits;
    const u = m.usual[m.hour];
    const top = Math.max(high * 1.6, m.v * 1.05);
    const seg = (n, tone) => `<span class="t-${tone}" style="flex:${n}"></span>`;
    const at = m.at ? `<div class="br"><b>${rcEsc(this._clock(m.at))}</b><span class="mut">${rcEsc(this._t("updated"))}</span></div>` : "";
    return `<div class="big"><div><span class="bl">${rcEsc(this._t("now"))}</span><div class="bv t-${this._tone(m)}">${rcEsc(this._fmt(m.v))} <small>g CO₂ / kWh</small></div></div>${at}</div>
      <div class="sc" aria-hidden="true"><div class="scb">${seg(low, "green")}${seg(high - low, "amber")}${seg(top - high, "red")}</div><i style="left:${Math.min(98, Math.max(2, (m.v / top) * 100)).toFixed(1)}%"></i></div>
      <div class="scl"><span>0</span>${u == null ? "" : `<span>${rcEsc(this._t("usual_at", { h: this._hour(m.hour), v: this._g(u) }))}</span>`}<span>${rcEsc(this._g(top))}</span></div>`;
  }

  // The last seven days, a square an hour; the hour now outlined.
  _week(m) {
    if (this._config.show_week === false) return "";
    const head = this._sec(this._t("last7"), this._t("per_kwh"));
    if (!m.any) return `${head}<div class="hint">${rcEsc(this._t("no_history"))}</div>`;
    const day = (t) => this._intl(Intl.DateTimeFormat, { weekday: "short", timeZone: rcZone(this._hass) }, "", new Date(t));
    const rows = m.week
      .map(({ t, h }, r) => {
        // The hour now, not in the statistics yet: the sensor's value.
        const cells = h.map((x, i) => [x ?? (r === 6 && i === m.hour ? m.v : null), i]).map(([v, i]) => `<i${r === 6 && i === m.hour ? ' class="on"' : ""}${v == null ? "" : ` style="background:${CA_STEPS[caStep(v, m.limits)]}"`}></i>`).join("");
        return `<span class="wd${r === 6 ? " on" : ""}">${rcEsc(day(t))}</span>${cells}`;
      })
      .join("");
    const axis = [0, 6, 12, 18].map((h) => `<span style="grid-column:${h + 2} / span 6">${rcEsc(this._hour(h))}</span>`).join("");
    const l = m.limits;
    const names = [`< ${l[0]}`, `${l[0]} – ${l[1]}`, `${l[1]} – ${l[2]}`, `${l[2]} – ${l[3]}`, `${l[3]} +`];
    const legend = names.map((n, i) => `<span><i style="background:${CA_STEPS[i]}"></i>${rcEsc(n)}</span>`).join("");
    return `${head}<div class="wk" role="img" aria-label="${rcEsc(this._t("last7"))}">${rows}${axis}</div><div class="lg">${legend}</div>`;
  }

  _hours(m) {
    if (!m.windows.length) return "";
    const tile = (w) => this._tile(w.h >= 6 && w.h < 18 ? "mdi:white-balance-sunny" : "mdi:weather-night", this._slot(w), this._t("usually", { v: this._g(w.v) }), "green");
    return `<div class="g2">${m.windows.map(tile).join("")}</div>`;
  }

  _home(m) {
    if (this._config.show_home === false || !m.home) return "";
    const [g, unit] = this._mass(m.home.g);
    const kwh = `${this._fmt(m.home.kwh, 1)} kWh`;
    return this._fold("home", this._t("home"), `${g} ${unit} · ${kwh}`, () => {
      const w = m.week7 ? this._mass(m.week7.g) : null;
      const avg = m.home.kwh > 0 ? this._stat(this._t("average"), this._fmt(m.home.g / m.home.kwh), "g/kWh") : "";
      return `<div class="g3">${this._stat(this._t("emitted"), g, unit)}${avg}${w ? this._stat(this._t("days7"), w[0], w[1]) : ""}</div>${m.meter ? `<div class="acts"><button class="btn" data-id="${rcEsc(m.meter)}"><ha-icon icon="mdi:chart-line"></ha-icon><span>${rcEsc(this._t("meter"))}</span></button></div>` : ""}`;
    });
  }

  // What an appliance emits started now, against the worst usual hour to come (or the best one, when now is worse).
  _appliances(m) {
    if (this._config.show_appliances === false || !m.extremes) return "";
    const list = caAppliances(this._config, (k) => this._t(k));
    if (!list.length) return "";
    const { best, worst } = m.extremes;
    const good = m.v <= worst.v && !(m.state !== "low" && best.v < m.v * 0.95);
    const other = good ? worst : best;
    const gain = Math.max(...list.map((a) => a.kwh)) * Math.abs(m.v - other.v);
    const right = good ? (gain >= 1 ? this._t("saved", { v: this._mass(gain).join(" ") }) : "") : this._t("better_at", { h: this._hour(best.h) });
    return this._fold("apps", this._t("start_now"), right, () => {
      const rows = list.map((a) => {
        const end = `<span class="end"><b class="${good ? "gn t-green" : ""}">${rcEsc(this._mass(a.kwh * m.v).join(" "))}</b><span class="mut">${rcEsc(this._t("at", { v: this._mass(a.kwh * other.v).join(" "), h: this._hour(other.h) }))}</span></span>`;
        return this._tile(a.icon, a.name, `${this._fmt(a.kwh, Number.isInteger(a.kwh) ? 0 : 1)} kWh`, "grey", { end });
      });
      return `<div class="list">${rows.join("")}</div>`;
    });
  }

  _power(m) {
    if (this._config.show_power === false) return "";
    const fossil = m.fossil == null ? null : Math.min(100, Math.max(0, m.fossil));
    const parts = m.mix.length ? m.mix : fossil == null ? [] : [{ name: this._t("low_carbon"), p: 100 - fossil }, { name: this._t("fossil"), p: fossil }];
    if (!parts.length) return "";
    const colors = m.mix.length ? ["#7452c8", "#2f6fc4", "#0b8199", "#e0a020", "#c0442f", "#6b7680", "#2f9e44", "#b0577d"] : ["#2f9e44", "#6b7680"];
    const lead = parts.reduce((a, b) => (b.p > a.p ? b : a));
    return this._fold("power", this._t("power"), `${this._fmt(lead.p)} % ${lead.name}`, () => {
      const bar = parts.map((x, i) => `<span style="flex:${x.p.toFixed(2)};background:${colors[i % colors.length]}"></span>`).join("");
      const legend = parts.map((x, i) => `<span><i style="background:${colors[i % colors.length]}"></i>${rcEsc(x.name)} ${rcEsc(this._fmt(x.p))} %</span>`).join("");
      return `<div class="mix">${bar}</div><div class="lg">${legend}</div>`;
    });
  }

  _body(m) {
    return this._now(m) + this._week(m) + this._hours(m) + this._home(m) + this._appliances(m) + this._power(m);
  }

  _miniBody(m) {
    const u = m.usual[m.hour];
    const next = m.windows.find((w) => w.h + 3 > m.hour) || m.windows[0];
    const middle = m.home && this._config.show_home !== false ? this._stat(this._t("home"), ...this._mass(m.home.g)) : u == null ? "" : this._stat(this._t("usual"), this._fmt(u), "g");
    const clean = next ? this._stat(this._t("clean_hours"), this._slot(next)) : "";
    return `<div class="mbody"><div class="g3">${this._stat(this._t("grid"), this._fmt(m.v), "g/kWh", this._tone(m))}${middle}${clean}</div></div>`;
  }

  static styles = `${ScCard.styles}
    /* The scale: low, medium, high, and where the grid is now. */
    .sc { position: relative; margin: 10px 2px 0; }
    .scb { display: flex; gap: 2px; height: 12px; border-radius: 6px; overflow: hidden; }
    .scb span { background: var(--t); }
    .sc i { position: absolute; top: -2px; width: 12px; height: 12px; margin-left: -8px; border-radius: 50%; border: 2px solid var(--primary-text-color); background: var(--card-background-color, #fff); }
    .scl { display: flex; justify-content: space-between; gap: 8px; margin: 5px 2px 0; font-size: 12px; color: var(--secondary-text-color); }
    /* The week: a row a day, a square an hour. */
    .wk { display: grid; grid-template-columns: auto repeat(24, minmax(0, 1fr)); gap: 3px 1px; align-items: center; margin: 0 2px; font-size: 11px; color: var(--secondary-text-color); }
    .wk i { height: 16px; border-radius: 3px; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--primary-text-color) 12%, transparent); }
    .wk i[style] { box-shadow: none; }
    .wk i.on { outline: 1.5px solid var(--primary-text-color); outline-offset: 0; }
    .wk span { white-space: nowrap; }
    .wd { padding-right: 6px; }
    .wd.on { font-weight: 700; color: var(--primary-text-color); }
    .mix { display: flex; gap: 2px; height: 14px; margin-top: 8px; border-radius: 5px; overflow: hidden; }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const caSchema = (booleans) => (lang) => [
  { name: "entity", selector: { entity: { domain: "sensor" } } },
  { name: "energy", selector: { entity: { domain: "sensor", device_class: "energy" } } },
  { name: "fossil_entity", selector: { entity: { domain: "sensor" } } },
  { name: "low", selector: { number: { min: 0, step: 1, mode: "box", unit_of_measurement: "g" } } },
  { name: "high", selector: { number: { min: 0, step: 1, mode: "box", unit_of_measurement: "g" } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  ...rcBooleans("show_title", "show_subtitle", "illustration", "show_week", "show_home", "show_appliances", "show_power", "animations", ...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(CA_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(CA_I18N, lang, "language"),
];

const CA_HELPERS = ["entity", "energy", "fossil_entity", "low", "high", "zoom", "language"];

rcRegister(CarbonCard, rcEditor({ card: CarbonCard, helpers: CA_HELPERS, schema: caSchema([]) }), "Carbon Card", "The carbon intensity of the electricity grid: right now, hour by hour over the week, the hours usually clean and what the home emits");

// ── Mini card ────────────────────────────────────────────────────────────────
// The header and three figures; the zoom button opens the full card in place.
class CarbonMiniCard extends rcMini(CarbonCard, "carbon-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 3;
  }
}

rcRegister(CarbonMiniCard, rcEditor({ card: CarbonMiniCard, helpers: CA_HELPERS, schema: caSchema(["zoom"]) }), "Carbon Mini Card", "The grid's carbon intensity, what the home emitted today and the next clean hours, with a zoom to the full card");
