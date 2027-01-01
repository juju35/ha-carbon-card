# Changelog

## 1.0.4 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- On the mini card, the status pill is placed with the zoom button counted in: it no longer changes place after a drawing.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.0.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.0.0 - 2026-12-22

### Features
- **Carbon Card** (`custom:carbon-card`): the carbon intensity of the electricity grid, illustrated. How clean the power is **right now** on a low / medium / high scale, against what it usually is at this hour.
- **The last seven days** hour by hour in five steps, and the two slots of the day that are **usually the cleanest**.
- **What the home emitted** today and over seven days, from the Energy dashboard's meter; what an **appliance started now** would emit against another hour; the low-carbon and fossil shares, or each source with `mix`.
- **No set-up**: the first carbon intensity sensor, its fossil share and the grid meter are found by themselves; the limits follow the grid's last four weeks.
- **Illustrated header**: turning wind turbines, a gas plant and a cooling tower under a sky that greys with the grid; night with a dark theme.
- **Carbon Mini Card** (`custom:carbon-mini-card`): the header and three figures, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
