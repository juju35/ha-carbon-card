// Renders the carbon cards with a mock home and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/carbon.mjs
// Renders carbon-low, carbon-medium, carbon-high, carbon-home, carbon-appliances, carbon-power, carbon-narrow,
// carbon-mini-low, carbon-mini-high and carbon-mini-zoom, each with its -dark twin (the turbine GIFs: animations.mjs).
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false stills the turbines, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
await shoot({
  prefix: "carbon",
  tag: "carbon-card",
  shots: [
    ...["low", "medium", "high"].flatMap((scene) => still(scene, { scene })),
    ...still("home", { scene: "low", open: "[data-fold=home]" }),
    ...still("appliances", { scene: "low", open: "[data-fold=apps]" }),
    ...still("power", { scene: "low", open: "[data-fold=power]" }),
    ...still("narrow", { scene: "low", width: 300 }),
  ],
  setup,
  ws: pageScript(),
});
await shoot({
  prefix: "carbon-mini",
  tag: "carbon-mini-card",
  shots: [...still("low", { scene: "low" }), ...still("high", { scene: "high" }), ...still("zoom", { scene: "low", open: ".zoom" })],
  setup,
  ws: pageScript(),
});
