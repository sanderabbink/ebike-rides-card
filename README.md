# eBike Rides Card for Home Assistant

![eBike Rides Card: a Home Assistant dashboard with a ride on the map coloured by speed, the ride list and monthly totals, and the same card on a phone with the heatmap of all rides](https://raw.githubusercontent.com/sanderabbink/ebike-rides-card/main/docs/hero.jpg)

[![Add to Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=sanderabbink&repository=ebike-rides-card&category=plugin)
[![Latest version](https://img.shields.io/github/v/release/sanderabbink/ebike-rides-card?label=version)](https://github.com/sanderabbink/ebike-rides-card/releases)
[![Try it](https://img.shields.io/badge/try-the%20playground-4fbf8a?logo=homeassistant&logoColor=white)](https://sanderabbink.github.io/ebike-rides-card/)
[![Requires ha-bosch-ebike](https://img.shields.io/badge/requires-ha--bosch--ebike-5b8def)](https://github.com/Xunil99/ha-bosch-ebike)

🧪 **Try it without installing:** the [playground](https://sanderabbink.github.io/ebike-rides-card/) runs the real card with over a year of sample rides, in a browser window and on a phone. Change the options, click a ride, open the heatmap or search a place, and copy the YAML.

**Every ride on the map.** A dashboard card for your Bosch eBike rides: each route coloured by speed, a heatmap of everywhere you have ridden, a ride list you can search by place, your weekly, monthly and yearly totals and your personal records. On a wide screen the map and the side panel sit next to each other; on a phone the sections move into tabs under the map.

> **Requires the [Bosch eBike integration (ha-bosch-ebike)](https://github.com/Xunil99/ha-bosch-ebike).** The card reads all rides and routes from that integration's websocket API (`bosch_ebike/list_activities` and `bosch_ebike/get_track`). Without it the card has nothing to show.

## Features

- **Ride view**: route on a dark map, coloured by speed (< 15, 15–22, 22–27, > 27 km/h), with start and finish markers
- **Speed, power and cadence chart**: slide over the chart and a marker follows along the route
- **Heatmap**: all routes of the last 30 days, this year or all time
- **Search by place**: type a town or address and see every ride that passes through it
- **Filters**: 10+, 25+ and 50+ km
- **Totals**: this week, month or year, compared with the same moment in the previous period
- **Records**: longest ride, fastest ride, longest riding time, busiest week and month
- **Responsive**: map and side panel next to each other on wide screens; tabs under the map on narrow screens
- Dutch and English, following your Home Assistant language

Routes for the heatmap and search are fetched once per ride and stored in your browser (IndexedDB), so after the first time they appear instantly.

## Installation

### Marketplace (Home Assistant 2026.11 and later)

1. Go to **Settings → Marketplace**, or use the *Add to Home Assistant* button above.
2. Search for **eBike Rides Card** and install it.
   (Not listed yet? Choose **Add from link** and enter `https://github.com/sanderabbink/ebike-rides-card`.)
3. Reload your browser.

### HACS (Home Assistant 2026.10 and older)

1. Open HACS in Home Assistant.
2. Search for **eBike Rides Card** and download it.
   (Not listed yet? Add `https://github.com/sanderabbink/ebike-rides-card` as a custom repository with type **Dashboard**.)
3. Reload your browser.

### Manual

1. Download `ebike-rides-card.js`, `maplibre-gl.js` and `maplibre-gl.css` from the [latest release](https://github.com/sanderabbink/ebike-rides-card/releases/latest).
2. Copy all three files to `config/www/`. They have to be in the same folder.
3. Add a resource under **Settings → Dashboards → ⋮ → Resources**: URL `/local/ebike-rides-card.js`, type **JavaScript module**.

## Configuration

Add the card through the card picker (search for "eBike Rides") or in YAML:

```yaml
type: custom:ebike-rides-card
entity: sensor.performance_line_total_rides
```

### General

| Option | Default | Description |
| --- | --- | --- |
| `entity` | – | Optional. A sensor that changes when a new ride arrives, such as the integration's total rides counter. The card then reloads its rides right away. Without it, rides are reloaded when you return to the page after 15 minutes. |
| `height` | fill screen | Height in pixels on wide screens. By default the card fills the rest of the screen. |
| `search_countries` | your HA country | Comma-separated country codes for place search, e.g. `nl,be,de`. |
| `language` | your HA language | `nl` or `en`. |

### Speed and units

| Option | Default | Description |
| --- | --- | --- |
| `units` | `metric` | `metric` (km, km/h, m) or `imperial` (mi, mph, ft). |
| `speed_bands` | `[15, 22, 27]` (`[9, 14, 17]` in mph) | Upper limits of the speed colours, in your units. Three limits give four colours. For a speed pedelec, try `[25, 35, 42]`. |
| `speed_colors` | blue, green, yellow, orange | One colour per band (one more than the number of limits), e.g. `["#5b8def", "#7fb38f", "#d8b45a", "#d98e4a"]`. |
| `speed_reference` | `25` (`16` in mph) | Dashed line in the speed chart. |

### On open

| Option | Default | Description |
| --- | --- | --- |
| `default_view` | `ride` | `ride` or `heatmap`. |
| `default_period` | `month` | Totals shown first: `week`, `month`, `year` or `records`. |
| `heatmap_period` | `30d` | `30d`, `year` or `all`. |
| `default_chart` | `speed` | `speed`, `power` or `cadence`. |
| `default_distance_filter` | – | Start with a distance filter on, e.g. `25`, in your units. |

### Sections

| Option | Default | Description |
| --- | --- | --- |
| `show_header` | `true` | The box with the current ride in the top left of the map. |
| `show_heatmap` | `true` | The heatmap button. |
| `show_totals` | `true` | Totals and records. |
| `show_search` | `true` | Place search. |
| `show_chart` | `true` | Speed, power and cadence chart. |
| `charts` | all | Which charts to offer, e.g. `[speed]` if your bike has no power data. |
| `show_battery` | `true` | Battery use per ride. |
| `distance_filters` | `[10, 25, 50]` | Distance filter buttons, in your units. `[]` hides them. |
| `min_distance` | – | Leave out rides shorter than this everywhere (list, totals, records, maps), e.g. `1`. |

### Layout and map

| Option | Default | Description |
| --- | --- | --- |
| `layout` | `auto` | `auto` picks by card width, `wide` always shows map and side panel next to each other, `compact` always shows tabs under the map. |
| `panel_width` | `320` | Width of the side panel in the wide layout, in pixels. |
| `map_style` | `auto` | `auto` uses Home Assistant's own map and falls back to OpenFreeMap, `openfreemap` always uses OpenFreeMap, or give the URL of any MapLibre style. |

All options are also available in the visual editor.

### Example

```yaml
type: custom:ebike-rides-card
entity: sensor.performance_line_total_rides
speed_bands: [25, 35, 42]
speed_reference: 45
default_view: heatmap
heatmap_period: year
show_battery: false
distance_filters: [25, 50, 100]
min_distance: 1
charts: [speed, cadence]
```

The card spans the full width in a sections view. Use the CSS variable `--ebike-rides-scale` (e.g. through card-mod or your theme) to scale all text and spacing.

## Maps and privacy

- **Map tiles**: the card first uses Home Assistant's own dark map (`/api/map_tiles`, Home Assistant 2026.12 and later). If that is not available it falls back to [OpenFreeMap](https://openfreemap.org) (dark style, no key needed), and switches back to the Home Assistant map as soon as it becomes available.
- **Map library**: [MapLibre GL JS](https://maplibre.org) 4.7.1 (BSD-3-Clause) comes with the card and is loaded from your own Home Assistant.
- **Place search** uses [OpenStreetMap Nominatim](https://nominatim.openstreetmap.org). The text you search for is sent, together with the country codes (`search_countries`, or the country set in Home Assistant) and the display language. As with any web request, Nominatim also sees your IP address.
- Your rides and routes never leave your Home Assistant and browser.

## Development

`test/index.html` loads the card with generated sample rides, without Home Assistant:

```bash
python3 -m http.server 8765
```

Then open <http://localhost:8765/test/>. Add `?lang=en` for English, `?geenintegratie` to see the message for a missing integration, or `?cfg={"units":"imperial"}` to try options.

The playground lives in `docs/demo/` and is published to GitHub Pages by the *Playground* workflow, which adds the card itself. Its sample rides (`ritten.json`) follow real cycle paths around Utrecht, made with `docs/demo/tools/maak_ritten.py`; everything else about them is made up. The picture at the top is made from the playground with `docs/mockup/hero.html` (see `docs/mockup/README.md`).

## License

MIT
