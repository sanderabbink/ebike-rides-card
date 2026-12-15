# eBike Rides Card

A Home Assistant dashboard card for your Bosch eBike rides: a map with your route coloured by speed, a heatmap of everywhere you have ridden, a searchable ride list, weekly/monthly/yearly totals and personal records.

![eBike Rides Card with sample rides](docs/screenshot.jpg)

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

1. Go to **Settings → Marketplace**.
2. Search for **eBike Rides Card** and install it.
   (Not listed yet? Choose **Add from link** and enter `https://github.com/sanderabbink/ebike-rides-card`.)
3. Reload your browser.

### HACS (Home Assistant 2026.10 and older)

1. Open HACS in Home Assistant.
2. Search for **eBike Rides Card** and download it.
   (Not listed yet? Add `https://github.com/sanderabbink/ebike-rides-card` as a custom repository with type **Dashboard**.)
3. Reload your browser.

### Manual

1. Download `ebike-rides-card.js` from the [latest release](https://github.com/sanderabbink/ebike-rides-card/releases/latest).
2. Copy it to `config/www/ebike-rides-card.js`.
3. Add a resource under **Settings → Dashboards → ⋮ → Resources**: URL `/local/ebike-rides-card.js`, type **JavaScript module**.

## Configuration

Add the card through the card picker (search for "eBike Rides") or in YAML:

```yaml
type: custom:ebike-rides-card
entity: sensor.performance_line_total_rides
```

| Option | Default | Description |
| --- | --- | --- |
| `entity` | – | Optional. A sensor that changes when a new ride arrives, such as the integration's total rides counter. The card then reloads its rides right away. Without it, rides are reloaded when you return to the page after 15 minutes. |
| `height` | fill screen | Height in pixels on wide screens. By default the card fills the rest of the screen. |
| `search_countries` | your HA country | Comma-separated country codes for place search, e.g. `nl,be,de`. |
| `language` | your HA language | `nl` or `en`. |

The card spans the full width in a sections view. Use the CSS variable `--ebike-rides-scale` (e.g. through card-mod or your theme) to scale all text and spacing.

## Maps and privacy

- **Map tiles**: the card first uses Home Assistant's own dark map (`/api/map_tiles`, Home Assistant 2026.12 and later). If that is not available it falls back to [OpenFreeMap](https://openfreemap.org) (dark style, no key needed), and switches back to the Home Assistant map as soon as it becomes available.
- **Map library**: [MapLibre GL JS](https://maplibre.org) 4.7.1 is loaded from unpkg.com.
- **Place search** uses [OpenStreetMap Nominatim](https://nominatim.openstreetmap.org); only the text you search for is sent.
- Your rides and routes never leave your Home Assistant and browser.

## Development

`test/index.html` loads the card with generated sample rides, without Home Assistant:

```bash
python3 -m http.server 8765
```

Then open <http://localhost:8765/test/>. Add `?lang=en` for English or `?geenintegratie` to see the message for a missing integration.

## License

MIT
