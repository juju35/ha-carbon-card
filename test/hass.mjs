// The mock home of the screenshots, for the tests: the same states and answers (scripts/screenshots/mock.mjs), read in
// Node. `makeHass(scene)` gives Home Assistant, the card's config and the clock the scene is at.
import vm from "node:vm";
import { pageScript, setup } from "../scripts/screenshots/mock.mjs";

const page = {};
vm.runInNewContext(pageScript(), { window: page });

export const makeHass = (scene, { config = {}, ...overrides } = {}) => {
  const s = setup({ scene, config });
  const hass = {
    themes: { darkMode: false },
    calls: [],
    ws: [],
    async callService(domain, service, data) {
      this.calls.push([domain, service, data]);
    },
    ...s.hass,
    ...overrides,
  };
  if (page.__ws && !("callWS" in overrides))
    hass.callWS = async (msg) => {
      hass.ws.push(msg);
      return page.__ws.call(hass, msg);
    };
  return { hass, config: s.config, now: s.hass.__ws?.now ?? new Date(2026, 11, 22, 10, 0).getTime() };
};
