# ha-carbon-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-carbon-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-carbon-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-carbon-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-carbon-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-carbon-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-carbon-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-carbon-card)](https://github.com/juju35/ha-carbon-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-carbon-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/images/icon.svg" alt="Carbon Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-carbon-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://www.electricitymaps.com"><img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/images/electricity_maps.png" alt="Electricity Maps" height="48"></a>&nbsp;&nbsp;
  <a href="https://carbonintensity.org.uk"><img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/images/carbon_intensity_uk.png" alt="Carbon Intensity UK" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.home-assistant.io/docs/energy/"><img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/images/home_assistant.png" alt="Home Assistant Energy" height="48"></a>
</p>

An illustrated Lovelace card for the **carbon intensity of the electricity grid**: how clean the power is right now, the last seven days hour by hour, the hours that are usually clean, what the home emitted today and what an appliance started now would emit.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-carbon-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Grid carbon](#screenshots) | `custom:carbon-card` | The carbon intensity now on a scale from low to high against the usual one at this hour, the last seven days as a grid of hours, the two cleanest slots of a usual day; folded: what the home emitted, a few appliances started now or later, the sources of the power. |
| [Grid carbon mini](#grid-carbon-mini) | `custom:carbon-mini-card` | The header and three figures (the grid now, the home today, the next clean hours), with a zoom to the full card. |

| Low | High |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-low.png" alt="Low" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-high.png" alt="High" width="400"> |

## Features

- **How clean is the power right now?** The intensity in g CO₂ per kWh on a low / medium / high scale, next to what it usually is at this hour
- **The last seven days**, a square an hour in five steps from green to red, the hour now outlined
- **Clean hours**: the two three-hour slots that are usually the cleanest, worked out from the last four weeks (a habit, not a forecast)
- **Home today**: what the home emitted, each hour's energy at that hour's intensity, its average and the last seven days
- **If you start it now**: what a dishwasher, a washing machine or a car charge emits now against a better or a worse hour; your own appliances in YAML
- **What makes the power**: the low-carbon and fossil shares, or each source with your own sensors (`mix`)
- **Its own scale**: a grid at 40 g and one at 400 g do not share limits, so *low* and *high* follow the last four weeks; set them by hand with `low` and `high`
- **Illustrated header**: wind turbines, a gas plant and a cooling tower on the hills; the dirtier the grid, the greyer the sky, the thicker the smoke and the slower the **turning turbines**; night with a dark theme
- **No set-up**: the first carbon intensity sensor and the grid meter of the **Energy dashboard** are found by themselves
- **Mini card**: the header and three figures, its zoom button opens the full card in place
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

The card reads any sensor in grams of CO₂ per kWh (`g CO₂/kWh`, `gCO2eq/kWh`…). Among them:

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/images/electricity_maps.png" alt="Electricity Maps" width="16"> | [Electricity Maps](https://www.home-assistant.io/integrations/co2signal/) (built in) | The carbon intensity of your country's grid and its fossil share, both read by themselves |
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/images/carbon_intensity_uk.png" alt="Carbon Intensity UK" width="16"> | [Carbon Intensity UK](https://github.com/jscruz/sensor.carbon_intensity_uk) (custom) | The intensity of the grid in Great Britain, region by region |
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/images/home_assistant.png" alt="Energy dashboard" width="16"> | [Energy dashboard](https://www.home-assistant.io/docs/energy/) (built in) | The grid consumption of the home, for what it emits |

## Prerequisites

- Home Assistant 2024.8 or later
- A sensor of the grid's carbon intensity (g CO₂ per kWh), kept by the recorder's long-term statistics (`state_class: measurement`)
- For what the home emits: the Energy dashboard, or `energy` in the card's config

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-carbon-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-carbon-card` — Type: **Dashboard**
3. Open **Carbon Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-carbon-card/ha-carbon-card.js`.

### Manual

1. Download `ha-carbon-card.js` and the `ha-carbon-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-carbon-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-carbon-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option not marked *YAML only* is in the visual editor. In YAML:

```yaml
# The first carbon intensity sensor and the Energy dashboard's meter
type: custom:carbon-card

# By hand, with limits of your own
type: custom:carbon-card
entity: sensor.electricity_maps_co2_intensity
energy: sensor.main_meter_energy
low: 50
high: 100

# Your appliances and the sources of the power
type: custom:carbon-card
appliances:
  - name: Oven
    icon: mdi:stove
    kwh: 1.5
  - name: Car
    icon: mdi:car-electric
    kwh: 12
mix:
  - entity: sensor.nuclear_power
    name: Nuclear
  - entity: sensor.wind_power
    name: Wind

# Three figures on a phone dashboard
type: custom:carbon-mini-card
```

| Option | Type | Default | Description |
|---|---|---|---|
| `entity` | string | the first one found | Both: the carbon intensity sensor (g CO₂ per kWh) |
| `energy` | string or list | the Energy dashboard's | Both: the home's energy meter (kWh), read through its statistics; a list (YAML only) adds them up |
| `fossil_entity` | string | the same device's | Both: the fossil share of the grid (%) |
| `low` | number | from the last 4 weeks | Both: under it, the grid is *low* (g CO₂ per kWh) |
| `high` | number | from the last 4 weeks | Both: from it on, the grid is *high* (g CO₂ per kWh) |
| `appliances` | list | dishwasher, washing machine, car | Both, YAML only: the appliances compared ([below](#appliances-and-sources)); `[]` hides them |
| `mix` | list | | Both, YAML only: a sensor per source of the power ([below](#appliances-and-sources)), in any unit as long as it is the same |
| `title` | string | `Grid carbon` | Card title |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: the line under the title |
| `show_week` | boolean | `true` | Both: the last seven days |
| `show_home` | boolean | `true` | Both: what the home emitted |
| `show_appliances` | boolean | `true` | Both: the appliances started now |
| `show_power` | boolean | `true` | Both: the sources of the power |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: the turning wind turbines. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

### Appliances and sources

| Option | Default | Description |
|---|---|---|
| `appliances[].name` | Appliance (translated) | Its name |
| `appliances[].icon` | `mdi:power-plug` | Its icon |
| `appliances[].kwh` | required | The energy of a cycle or a charge, in kWh |
| `mix[].entity` | required | A sensor of the power or the share of one source; `mix` also takes the entity id alone |
| `mix[].name` | the friendly name | Its name |

By default the card compares a dishwasher (1.1 kWh), a washing machine (0.8 kWh) and a car charge (8 kWh).

### Status

| Status | When |
|---|---|
| Low (green) | The intensity is under `low` |
| Medium (amber) | Between `low` and `high` |
| High (red) | From `high` on |
| Unavailable (grey) | The sensor gives no value, or none was found |

## Screenshots

| Low | Medium | High |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-low.png" alt="Low" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-medium.png" alt="Medium" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-high.png" alt="High" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-low-dark.png" alt="Low, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-medium-dark.png" alt="Medium, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-high-dark.png" alt="High, dark" width="400"> |

| Home today | If you start it now | What makes the power |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-home.png" alt="Home today" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-appliances.png" alt="If you start it now" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-power.png" alt="What makes the power" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-home-dark.png" alt="Home today, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-appliances-dark.png" alt="If you start it now, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-power-dark.png" alt="What makes the power, dark" width="400"> |

| Narrow |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-narrow-dark.png" alt="Narrow, dark" width="300"> |

### Animations

**Turbines**: the wind turbines turn, all the slower as the grid gets dirtier (still with `animations: false`, or when the system asks for reduced motion).

| Low | High |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-turbines-low.gif" alt="Low" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-turbines-high.gif" alt="High" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-turbines-low-dark.gif" alt="Low, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-turbines-high-dark.gif" alt="High, dark" width="400"> |

### Grid carbon mini

| Low | High | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-mini-low.png" alt="Low" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-mini-high.png" alt="High" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-mini-zoom.png" alt="Zoomed in" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-mini-low-dark.png" alt="Low, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-mini-high-dark.png" alt="High, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-carbon-card/main/screenshots/carbon-mini-zoom-dark.png" alt="Zoomed in, dark" width="320"> |

## How it works

- **Sensor**: `entity`, else the first sensor whose unit is grams of CO₂ per kWh; the fossil share is the percentage of the same device
- **Statistics**: the hourly averages of the intensity and the hourly changes of the energy meter over the last four weeks (`recorder/statistics_during_period`), fetched at first and every 15 minutes; days and hours are those of Home Assistant's time zone
- **Low, medium, high**: *low* covers the cleanest 45 % of the hours of the last four weeks and *high* the dirtiest 20 %; under a day of history, 100 and 300 g are used
- **Usual**: the average of each hour of the day over the last four weeks. The clean hours are the best three-hour slot of that usual day and the next best at least six hours away: a habit of the grid, not a forecast
- **Emitted**: each hour's energy times that hour's intensity (the usual one when it is not known). The statistics are compiled every hour, so it lags by up to an hour. Only the power taken from the grid counts
- **If you start it now**: the energy of the cycle times the intensity now, against the worst usual hour of the next 24 (or the best one when waiting is worth it)

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-carbon-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock home into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/carbon-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-carbon-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-carbon-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-carbon-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
