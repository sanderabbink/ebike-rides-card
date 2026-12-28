/*
 * eBike Rides Card – kaart, warmtekaart, rittenlijst en totalen voor de Bosch eBike-integratie
 * (https://github.com/Xunil99/ha-bosch-ebike).
 */
const VERSION = '1.2.3';

// MapLibre wordt met de kaart meegeleverd en staat in dezelfde map.
const MAPLIBRE_VERSIE = '4.7.1';
const maplibreUrl = naam => new URL(`${naam}?v=${MAPLIBRE_VERSIE}`, import.meta.url).href;

// Gedeeld tussen alle kaarten op de pagina: opgehaalde routes en zoekresultaten.
const GEDEELD = window.__ebikeRidesCache || (window.__ebikeRidesCache = {tracks: {}, sporen: new Map(), geo: {}});

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
// Lijsten uit de configuratie: als YAML-lijst of als tekst ("15, 22, 27").
// Lege waarden (null, NaN) vallen weg, zodat een beschadigde lijst uit een eerdere editor geen fout geeft.
const lijstStr = v => (Array.isArray(v) ? v : String(v == null ? '' : v).split(/[,;\s]+/)).filter(x => x != null && x === x).map(x => String(x).trim()).filter(Boolean);
const lijstNum = v => lijstStr(v).map(Number);
// Configuratiewaarden naar de interne namen.
const MODI = {ride: 'rit', heatmap: 'warmte'};
const PERIODES = {week: 'week', month: 'maand', year: 'jaar', records: 'records'};
const WARMTE = {'30d': '30', year: 'jaar', all: 'alles'};
const GRAFIEKEN = ['speed', 'power', 'cadence'];
// Niet ingesteld = alle grafieken; [] = geen; alleen ongeldige waarden = alle.
const geldigeGrafieken = v => { if (v == null) return GRAFIEKEN; const L = lijstStr(v).filter(k => GRAFIEKEN.includes(k)); return L.length || !lijstStr(v).length && !(Array.isArray(v) && v.length) ? L : GRAFIEKEN; };
const KEUZES = {
  units: ['metric', 'imperial'], default_view: Object.keys(MODI), default_period: Object.keys(PERIODES),
  heatmap_period: Object.keys(WARMTE), default_chart: GRAFIEKEN, map_style: ['auto', 'openfreemap'], layout: ['auto', 'wide', 'compact'], language: ['nl', 'en'],
};
const TEKST = {
  nl: {
    laadFout: 'Ritten konden niet worden geladen',
    geenIntegratie: 'De Bosch eBike-integratie (ha-bosch-ebike) is niet gevonden. Installeer die eerst.',
    laden: 'Ritten laden…', geen: 'Nog geen ritten',
    geoFout: 'Plaatsen zoeken lukt nu niet, alleen op ritnaam gezocht',
    geoNiet: 'Plaats niet gevonden, alleen op ritnaam gezocht',
    speed: 'Snelheid', power: 'Vermogen', cadence: 'Trapfrequentie', kmh: 'km/u', rpm: 'omw/min',
    kaartFout: 'Kaart kon niet laden',
    rit: 'Rit', warmte: 'Warmtekaart', ritN: n => (n === 1 ? 'rit' : 'ritten'), ritten: 'ritten',
    vanaf: (k, u) => `vanaf ${k} ${u}`,
    d30: '30 dagen', ditJaar: 'Dit jaar', alles: 'Alles', alle: 'Alle',
    week: 'Week', maand: 'Maand', jaar: 'Jaar', records: 'Records',
    dezeWeek: 'Deze week', vorigeWeek: 'vorige week', dezeMaand: 'Deze maand', vorigeMaand: 'vorige maand', vorigJaar: 'vorig jaar',
    afstand: 'Afstand', rijtijd: 'Rijtijd', aantal: 'Ritten',
    verschil: v => `t.o.v. zelfde moment ${v}`,
    vorigTot: (v, km, n) => `${cap(v)} totaal: ${km} in ${n} ritten`,
    langste: 'Langste rit', snelste: 'Snelste rit', langsteTijd: 'Langste rijtijd', drukWeek: 'Drukste week', drukMaand: 'Drukste maand',
    weekVan: d => 'week van ' + d,
    zoekKop: q => `Zoeken · ${q}`, langsPlek: 'Ritten die door of langs deze plek gaan', plekZoeken: 'Plaats zoeken…',
    doorzoeken: (a, b) => `Routes doorzoeken… ${a} van ${b} ritten`,
    laatste30: 'Laatste 30 dagen', alleRitten: 'Alle ritten',
    feller: 'Hoe feller de lijn, hoe vaker je daar fietst',
    ophalen: (a, b) => `Routes ophalen… ${a} van ${b} ritten`,
    warmteUitleg: 'Tik op een rit in de lijst om terug te gaan naar de ritweergave. Opgehaalde routes worden in deze browser bewaard, dus de volgende keer gaat het meteen.',
    laatsteRit: 'Laatste rit', routeLaden: 'Route laden…', geenRoute: 'Geen route voor deze rit',
    rijden: 'rijden', gemSnel: 'Gem. snelheid', maxSnel: 'Max. snelheid', hoogte: 'Hoogte', accu: 'Accu', gem: 'gem.', max: 'max.',
    stipRef: v => `stippellijn = ${v}`, stipGem: v => `stippellijn = gem. ${v}`, schuif: 'schuif voor details',
    meer: 'Meer ritten', wissen: '✕ wissen', zoekPh: 'Zoek plaats, bijv. Den Helder', zoek: 'Zoek',
    rittenTel: n => `Ritten (${n})`, rittenVan: (a, b) => `Ritten (${a} van ${b})`, bij: (n, q) => `${n} ${n === 1 ? 'rit' : 'ritten'} bij ${q}`,
    geenGevonden: 'Geen ritten gevonden', zoeken: 'Zoeken…', totalen: 'Totalen', u: 'u',
  },
  en: {
    laadFout: 'Rides could not be loaded',
    geenIntegratie: 'The Bosch eBike integration (ha-bosch-ebike) was not found. Please install it first.',
    laden: 'Loading rides…', geen: 'No rides yet',
    geoFout: 'Place search is unavailable, searched ride names only',
    geoNiet: 'Place not found, searched ride names only',
    speed: 'Speed', power: 'Power', cadence: 'Cadence', kmh: 'km/h', rpm: 'rpm',
    kaartFout: 'Map could not be loaded',
    rit: 'Ride', warmte: 'Heatmap', ritN: n => (n === 1 ? 'ride' : 'rides'), ritten: 'rides',
    vanaf: (k, u) => `from ${k} ${u}`,
    d30: '30 days', ditJaar: 'This year', alles: 'All', alle: 'All',
    week: 'Week', maand: 'Month', jaar: 'Year', records: 'Records',
    dezeWeek: 'This week', vorigeWeek: 'last week', dezeMaand: 'This month', vorigeMaand: 'last month', vorigJaar: 'last year',
    afstand: 'Distance', rijtijd: 'Riding time', aantal: 'Rides',
    verschil: v => `vs. same point ${v}`,
    vorigTot: (v, km, n) => `${cap(v)} total: ${km} in ${n} rides`,
    langste: 'Longest ride', snelste: 'Fastest ride', langsteTijd: 'Longest riding time', drukWeek: 'Busiest week', drukMaand: 'Busiest month',
    weekVan: d => 'week of ' + d,
    zoekKop: q => `Search · ${q}`, langsPlek: 'Rides passing through or near this place', plekZoeken: 'Looking up place…',
    doorzoeken: (a, b) => `Searching routes… ${a} of ${b} rides`,
    laatste30: 'Last 30 days', alleRitten: 'All rides',
    feller: 'The brighter the line, the more often you ride there',
    ophalen: (a, b) => `Fetching routes… ${a} of ${b} rides`,
    warmteUitleg: 'Tap a ride in the list to return to the ride view. Fetched routes are stored in this browser, so next time it is instant.',
    laatsteRit: 'Latest ride', routeLaden: 'Loading route…', geenRoute: 'No route for this ride',
    rijden: 'riding', gemSnel: 'Avg. speed', maxSnel: 'Max. speed', hoogte: 'Elevation', accu: 'Battery', gem: 'avg.', max: 'max.',
    stipRef: v => `dashed line = ${v}`, stipGem: v => `dashed line = avg. ${v}`, schuif: 'slide for details',
    meer: 'More rides', wissen: '✕ clear', zoekPh: 'Search place, e.g. Amsterdam', zoek: 'Search',
    rittenTel: n => `Rides (${n})`, rittenVan: (a, b) => `Rides (${a} of ${b})`, bij: (n, q) => `${n} ${n === 1 ? 'ride' : 'rides'} near ${q}`,
    geenGevonden: 'No rides found', zoeken: 'Searching…', totalen: 'Totals', u: 'h',
  },
};

// Acties die vanuit de HTML (data-a="naam(arg)") mogen worden aangeroepen.
const ACTIES = new Set(['zetKm', 'zetModus', 'zetHeat', 'zetGrafiek', 'zetPeriode', 'zetTab', 'kies', 'meer', 'zoekWis', 'zoekKnop']);

function maakKaart(card) {
  const F = {
    tracks: GEDEELD.tracks, sporen: GEDEELD.sporen, geo: GEDEELD.geo,
    sel: null, toon: 0, laden: {}, modus: 'rit', periode: 'maand', grafiek: 'speed', heatP: '30',
    tab: 'rit', km: 0, zoek: null, bezigIds: new Set(), taal: 'nl', loc: 'nl-NL',
  };
  const cfg = () => card._config || {};
  const t = (k, ...a) => { const v = (TEKST[F.taal] || TEKST.en)[k] ?? TEKST.en[k]; return typeof v === 'function' ? v(...a) : v; };
  const z = v => `calc(${v}px * var(--ebike-rides-scale, var(--hs-schaal, 1)))`;
  const C = {b: '#5b8def', g: '#7fb38f', y: '#d8b45a', o: '#d98e4a', r: '#c96b6b', n: '#8fa9b8'};
  // Eenheden: de integratie levert meters en km/u; omrekenen gebeurt alleen voor de weergave.
  const imp = () => cfg().units === 'imperial';
  const D = m => (m || 0) / (imp() ? 1609.344 : 1000);
  const S = v => (v || 0) / (imp() ? 1.609344 : 1);
  const E = m => Math.round((m || 0) * (imp() ? 3.28084 : 1));
  const du = () => (imp() ? 'mi' : 'km');
  const su = () => (imp() ? 'mph' : t('kmh'));
  const eu = () => (imp() ? 'ft' : 'm');
  const toon = k => cfg()[k] !== false;
  F.ref = () => (cfg().speed_reference != null ? +cfg().speed_reference : imp() ? 16 : 25);
  F.filters = () => (cfg().distance_filters != null ? lijstNum(cfg().distance_filters) : [10, 25, 50]);
  F.paneel = () => +cfg().panel_width || 320;
  F.grafieken = () => geldigeGrafieken(cfg().charts);
  // Snelheidsbanden: grenzen in de gekozen eenheid, met eigen kleuren als die zijn opgegeven.
  const KLEUREN = [C.b, C.g, C.y, C.o, C.r, '#b07ad9'];
  let bandVan, bandL;
  F.band = () => {
    if (bandVan === card._config && bandL) return bandL;
    const g = cfg().speed_bands != null ? lijstNum(cfg().speed_bands) : imp() ? [9, 14, 17] : [15, 22, 27];
    const k = cfg().speed_colors != null ? lijstStr(cfg().speed_colors).map(x => (/^[#\w().%-]+$/.test(x) ? x : '')) : [];
    const f = x => nl(x, Number.isInteger(x) ? 0 : 1);
    bandL = g.map((x, i) => [x, k[i] || KLEUREN[i % KLEUREN.length], i ? f(g[i - 1]) + '–' + f(x) : '< ' + f(x)]);
    bandL.push([Infinity, k[g.length] || KLEUREN[Math.min(g.length, KLEUREN.length - 1)], '> ' + f(g.length ? g[g.length - 1] : 0)]);
    bandVan = card._config;
    return bandL;
  };
  const kleurV = v => { const B = F.band(); return (B.find(b => (v || 0) < b[0]) || B[B.length - 1])[1]; };
  const nl = (v, d = 0) => { const s = Number(v).toFixed(d); return F.taal === 'nl' ? s.replace('.', ',') : s; };
  const datum = x => new Date(x).toLocaleDateString(F.loc, {weekday: 'short', day: 'numeric', month: 'short'});
  const tijd = x => new Date(x).toLocaleTimeString(F.loc, {hour: '2-digit', minute: '2-digit'});
  const duur = s => { const m = Math.round((s || 0) / 60); return m >= 60 ? Math.floor(m / 60) + ' ' + t('u') + ' ' + (m % 60) + ' min' : m + ' min'; };
  const FIETS = 'M5,20.5A3.5,3.5 0 0,1 1.5,17A3.5,3.5 0 0,1 5,13.5A3.5,3.5 0 0,1 8.5,17A3.5,3.5 0 0,1 5,20.5M5,12A5,5 0 0,0 0,17A5,5 0 0,0 5,22A5,5 0 0,0 10,17A5,5 0 0,0 5,12M14.8,10H19V8.2H15.8L13.86,4.93C13.57,4.43 13,4.1 12.4,4.1C11.93,4.1 11.5,4.29 11.2,4.6L7.5,8.29C7.19,8.6 7,9 7,9.5C7,10.13 7.33,10.66 7.85,10.97L11.2,13V18H13V11.5L10.75,9.85L13.07,7.5M19,20.5A3.5,3.5 0 0,1 15.5,17A3.5,3.5 0 0,1 19,13.5A3.5,3.5 0 0,1 22.5,17A3.5,3.5 0 0,1 19,20.5M19,12A5,5 0 0,0 14,17A5,5 0 0,0 19,22A5,5 0 0,0 24,17A5,5 0 0,0 19,12M16,4.8C17,4.8 17.8,4 17.8,3C17.8,2 17,1.2 16,1.2C15,1.2 14.2,2 14.2,3C14.2,4 15,4.8 16,4.8Z';
  const ic = (p, kleur, maat) => `<svg viewBox="0 0 24 24" style="width:${z(maat)};height:${z(maat)};fill:${kleur};flex:none"><path d="${p}"/></svg>`;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const GRAF = () => ({speed: [t('speed'), su(), C.g, 1], power: [t('power'), 'W', C.o, 0], cadence: [t('cadence'), t('rpm'), C.b, 0]});
  const maandNaam = (y, m) => new Date(y, m, 1).toLocaleDateString(F.loc, {month: 'long', year: 'numeric'});
  const kmS = L => D(L.reduce((s, a) => s + (a.distance || 0), 0));
  const chipKnop = (actief, tekst, actie, donkerBg) => `<div data-a="${actie}" style="cursor:pointer;padding:${z(7)} ${z(13)};border-radius:${z(18)};font-size:${z(14)};white-space:nowrap;${actief ? `background:${C.g};color:#10231a;font-weight:600` : `background:${donkerBg ? 'rgba(20,20,20,0.75)' : 'rgba(127,127,127,0.15)'};color:var(--primary-text-color)`}">${tekst}</div>`;
  F.mob = () => { const l = cfg().layout; if (l === 'wide') return false; if (l === 'compact') return true; return (card.offsetWidth || window.innerWidth) < 768; };
  const aanraak = () => window.matchMedia('(pointer: coarse)').matches;

  F.doe = s => {
    const m = /^(\w+)\((.*)\)$/.exec(s || ''); if (!m || !ACTIES.has(m[1])) return;
    let arg; try { arg = m[2] ? JSON.parse(m[2].replace(/'/g, '"')) : undefined; } catch (e) { return; }
    F[m[1]](arg);
  };

  // Korte ritten (min_distance) tellen nergens mee: niet in de lijst, de totalen, de records of de kaarten.
  F.filterMin = () => {
    if (!F.alle) return;
    const m = +cfg().min_distance || 0;
    F.acts = m ? F.alle.filter(a => D(a.distance) >= m) : F.alle;
    if (!F.sel || !F.acts.some(a => a.id === F.sel)) F.sel = F.acts.length ? F.acts[0].id : null;
  };
  F.laad = async () => {
    if (F.bezig) return; F.bezig = true; F.geladen = Date.now();
    try {
      const r = await F.hass.callWS({type: 'bosch_ebike/list_activities'});
      F.alle = (r.activities || []).filter(a => a.startTime).sort((a, b) => b.startTime.localeCompare(a.startTime));
      F.fout = null;
      F.filterMin();
    } catch (e) { F.fout = e && e.code === 'unknown_command' ? t('geenIntegratie') : t('laadFout'); }
    F.bezig = false; F.verf();
    if (F.modus === 'warmte') F.warmteLaad();
    if (F.sel) await F.spoor(F.sel);
    F.voorladen();
  };
  // De nieuwste ritten alvast op de achtergrond ophalen (één tegelijk, met pauze), zodat wisselen direct gaat.
  F.voorladen = async () => {
    if (F.voorBezig || !F.acts) return; F.voorBezig = true;
    for (const a of F.acts.slice(0, 10)) { if (!F.tracks[a.id]) { await F.spoor(a.id); await new Promise(r => setTimeout(r, 300)); } }
    F.voorBezig = false;
  };
  F.spoor = async id => {
    if (!id || F.tracks[id] || F.laden[id]) return;
    F.laden[id] = true; if (F.sel === id) F.deel();
    try { const r = await F.hass.callWS({type: 'bosch_ebike/get_track', activity_id: id}); F.tracks[id] = r.track || []; if (!F.sporen.has(id) && F.tracks[id].length > 1) F.bewaar(id, F.dun(F.tracks[id])); }
    catch (e) { F.tracks[id] = []; }
    F.laden[id] = false; if (F.sel === id) { F.deel(); F.teken(); }
  };
  F.kies = id => {
    const wissel = F.modus !== 'rit'; F.modus = 'rit'; if (wissel) F.refit = true;
    if (id === F.sel && !wissel) return;
    F.sel = id; F.deel(); F.teken(); F.spoor(id);
    if (F.tab === 'ritten' && F.mob()) { const v = F.el.querySelector('#fkvak'); if (v && v.getBoundingClientRect().top < 0) v.scrollIntoView({behavior: 'smooth', block: 'start'}); }
  };
  F.zetModus = m => { if (F.modus === m) return; F.modus = m; if (m === 'rit') F.refit = true; else F.heatFit = null; if (m === 'zoek') { F.zoekFit = null; F.zoekGetekend = null; } F.deel(); F.teken(); if (m === 'warmte') F.warmteLaad(); };
  F.zetPeriode = p => { F.periode = p; F.deel(); };
  F.zetGrafiek = g => { F.grafiek = g; F.deel(); };
  F.zetHeat = p => { F.heatP = p; F.heatGetekend = null; F.heatFit = null; F.deel(); F.warmteLaad(); };
  // Alleen de delen vervangen die veranderen; de kaart en de scrollpositie van de lijst blijven staan.
  F.deel = volg => {
    const el = F.el && F.el.isConnected ? F.el : null; if (!el) return;
    if (!el.querySelector('#fkinfo')) { F.verf(); return; }
    const tp = document.createElement('template'); tp.innerHTML = F.html();
    for (const id of ['fkkop', 'fkinfo', 'fkstatus', 'fkmodus', 'fklegenda', 'fktot', 'fklijst', 'fktabs', 'fklijstkop', 'fkkm']) {
      const oud = el.querySelector('#' + id), nieuw = tp.content.querySelector('#' + id);
      if (!oud || !nieuw) continue;
      const top = oud.scrollTop; oud.innerHTML = nieuw.innerHTML; oud.scrollTop = top; oud.style.display = nieuw.style.display;
    }
    // Gekozen rit binnen de lijst in beeld houden, zonder de pagina zelf te laten scrollen.
    const lijst = el.querySelector('#fklijst'), rij = lijst && lijst.querySelector(`[data-id="${F.sel}"]`);
    if (volg !== false && F.modus === 'rit' && lijst && rij && lijst.scrollHeight > lijst.clientHeight) {
      const lt = lijst.getBoundingClientRect(), rt = rij.getBoundingClientRect();
      if (rt.top < lt.top) lijst.scrollTop -= lt.top - rt.top + 30; else if (rt.bottom > lt.bottom) lijst.scrollTop += rt.bottom - lt.bottom + 4;
    }
  };
  F.meer = () => { F.toon += 60; F.deel(false); };
  // Smal: één paneel onder de kaart tegelijk tonen.
  F.zetTab = k0 => { F.tab = k0; for (const k of ['rit', 'ritten', 'totalen']) { const p = F.el.querySelector('#fkp_' + k); if (p) p.style.display = k === k0 ? 'flex' : 'none'; } F.deel(); F.pas(); };
  F.vast = () => { const h = parseInt(cfg().height, 10); return h > 0 ? h : 0; };
  // Standaard vult het blok het scherm: hoogte = venster min wat erboven staat. Met 'height' een vaste hoogte.
  F.hoogte = mob => (!mob && F.vast() ? F.vast() + 'px' : `max(${mob ? 520 : 460}px, calc(100dvh - ${F.rand || (mob ? 96 : 180)}px))`);
  F.pas = () => {
    const vak = F.el && F.el.isConnected && F.el.querySelector('#fkvak'); if (!vak) return;
    const mob = F.mob();
    // Afstand van het blok tot de bovenkant van de pagina, ook als er al gescrold is (door schaduw-DOM heen).
    let top = vak.getBoundingClientRect().top + (window.scrollY || 0), n = vak;
    while (n) { if (n !== vak && n.scrollTop) top += n.scrollTop; n = n.parentNode || n.host; if (n === document) break; }
    const marge = mob ? 84 : 14; let h = Math.max(mob ? 520 : 460, Math.round(window.innerHeight - top - marge));
    if (!mob && F.vast()) h = F.vast();
    // Smal: niets scrolt binnen het blok; Rit, Ritten en Totalen krijgen hun volle hoogte en de pagina zelf scrolt.
    if (mob) {
      const p = vak.querySelector('#fkp_' + F.tab), bin = p && p.parentNode, wrap = bin && bin.parentNode, kaart = vak.querySelector('#fkmap');
      if (p && wrap && kaart) {
        wrap.style.flex = '0 0 auto'; bin.style.flex = '0 0 auto'; p.style.flex = 'none';
        const l = vak.querySelector('#fklijst'); if (l) { l.style.flex = 'none'; l.style.overflowY = 'visible'; l.style.maskImage = 'none'; l.style.webkitMaskImage = 'none'; }
        // Kaart altijd de helft van het scherm; het blok is precies kaart + paneel.
        const kh = Math.round(window.innerHeight * 0.5); kaart.style.flex = 'none'; kaart.style.height = kh + 'px'; kaart.style.minHeight = '0';
        h = Math.ceil(kh + wrap.offsetHeight + (parseFloat(getComputedStyle(wrap).marginTop) || 0));
      }
      const w = vak.querySelector('#fkinfo');
      if (window.ResizeObserver && w && F.roEl !== w) {
        if (F.ro) F.ro.disconnect(); F.roEl = w;
        F.ro = new ResizeObserver(() => { clearTimeout(F.roT); F.roT = setTimeout(() => F.pas(), 60); });
        F.ro.observe(w); const tt = vak.querySelector('#fktot'); if (tt) F.ro.observe(tt); const l2 = vak.querySelector('#fklijst'); if (l2) F.ro.observe(l2);
      }
    }
    if (F.hPx !== h) { F.hPx = h; F.rand = window.innerHeight - h; vak.style.height = h + 'px'; }
    if (F.map) F.map.resize();
  };
  F.vrij = () => {
    const k = F.el && F.el.querySelector('#fkmap'), bo = F.el && F.el.querySelector('#fkboven'), on = F.el && F.el.querySelector('#fkinfo');
    if (!k || !bo) return 40;
    const H = k.clientHeight, hb = bo.offsetHeight, ho = on && on.offsetParent && k.contains(on) ? on.offsetHeight : 0;
    // Route altijd tussen de overlays boven en onder houden.
    const pad = {top: hb + 30, bottom: ho ? ho + 30 : 40, left: 40, right: 60};
    if (pad.top + pad.bottom > H - 60) { const f = (H - 60) / (pad.top + pad.bottom); pad.top = Math.round(pad.top * f); pad.bottom = Math.round(pad.bottom * f); }
    return pad;
  };
  F.pasLater = () => { requestAnimationFrame(() => F.pas()); setTimeout(() => F.pas(), 400); setTimeout(() => F.pas(), 1500); };
  F.verf = () => { const el = F.el && F.el.isConnected ? F.el : null; if (el) { el.innerHTML = F.html(); F.plaats(); F.pasLater(); } };

  // Warmtekaart: alle routes van een periode.
  F.heatVan = () => {
    const nu = new Date();
    if (F.heatP === '30') return new Date(nu.getTime() - 30 * 864e5);
    if (F.heatP === 'jaar') return new Date(nu.getFullYear(), 0, 1);
    return F.acts && F.acts.length ? new Date(F.acts[F.acts.length - 1].startTime) : new Date(nu.getFullYear(), 0, 1);
  };
  // Routes voor warmtekaart en zoeken: per rit een vereenvoudigde lijn, bewaard in de browser (IndexedDB).
  F.idb = () => GEDEELD.idbP || (GEDEELD.idbP = new Promise(ok => { try { const q = indexedDB.open('hs-fietskaart', 1); q.onupgradeneeded = () => q.result.createObjectStore('sporen'); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); q.onblocked = () => ok(null); } catch (e) { ok(null); } }));
  F.indexLaad = () => GEDEELD.indexP || (GEDEELD.indexP = (async () => {
    const db = await F.idb(); if (!db) return;
    await new Promise(ok => { try { const q = db.transaction('sporen').objectStore('sporen').openCursor(); q.onsuccess = () => { const c = q.result; if (c) { if (!F.sporen.has(c.key)) F.sporen.set(c.key, c.value); c.continue(); } else ok(); }; q.onerror = () => ok(); } catch (e) { ok(); } });
  })());
  F.bewaar = async (id, c) => { F.sporen.set(id, c); const db = await F.idb(); if (!db) return; try { db.transaction('sporen', 'readwrite').objectStore('sporen').put(c, id); } catch (e) {} };
  // Ongeveer één punt per 50 meter, afgerond op 5 decimalen (~1 m).
  F.dun = pts => { const uit = []; let lx = 0, ly = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (p.lat == null || p.lon == null) continue; const x = +(+p.lon).toFixed(5), y = +(+p.lat).toFixed(5); if (!uit.length || i === pts.length - 1 || Math.abs(x - lx) * 0.62 + Math.abs(y - ly) > 0.00045) { uit.push([x, y]); lx = x; ly = y; } } return uit; };
  F.zorg = async (ids, voortgang, stop) => {
    await F.indexLaad();
    const mis = ids.filter(id => !F.sporen.has(id));
    let n = ids.length - mis.length, i = 0;
    if (voortgang) voortgang(n, ids.length);
    const werk = async () => {
      while (i < mis.length) {
        if (stop && stop()) return;
        const id = mis[i++];
        if (F.sporen.has(id) || F.bezigIds.has(id)) { n++; continue; }
        F.bezigIds.add(id);
        try {
          const pts = F.tracks[id] || ((await F.hass.callWS({type: 'bosch_ebike/get_track', activity_id: id})) || {}).track || [];
          const a = F.acts.find(x => x.id === id), oud = a && Date.now() - Date.parse(a.startTime) > 864e5;
          const c = F.dun(pts);
          if (c.length > 1 || oud) await F.bewaar(id, c);
        } catch (e) {}
        F.bezigIds.delete(id); n++;
        if (voortgang) voortgang(n, ids.length);
        await new Promise(r => setTimeout(r, 150));
      }
    };
    await Promise.all([werk(), werk()]);
  };
  // Kaart en lijst niet bij elke rit opnieuw opbouwen, hooguit eens per 0,8 s.
  F.tik = () => { const nu = Date.now(); clearTimeout(F.tikH); if (nu - (F.tikT || 0) < 800) { F.tikH = setTimeout(F.tik, 820); return; } F.tikT = nu; F.deel(); F.teken(); };
  F.heatIds = () => { const van = F.heatVan(); return F.acts.filter(a => new Date(a.startTime) >= van).map(a => a.id); };
  F.heatRitten = () => { const van = F.heatVan(); return F.acts.filter(a => new Date(a.startTime) >= van && F.sporen.has(a.id)).map(a => ({id: a.id, distance: a.distance, c: F.sporen.get(a.id)})); };

  // Filter op afstand en zoeken op plaats.
  F.past = x => D(x.distance) >= F.km && (!F.zoek || !F.zoek.ids || F.zoek.ids.has(x.id));
  F.zetKm = k => { F.km = k; F.zoekGetekend = null; F.deel(); F.teken(); };
  F.kmHtml = () => { const L = F.filters(); return L.length ? [[0, t('alle')], ...L.map(k => [k, k + '+ ' + du()])].map(([k, s]) => chipKnop(F.km === k, s, `zetKm(${k})`)).join('') : ''; };
  F.zoekBereken = () => {
    const Z = F.zoek; if (!Z) return;
    const ids = new Set(), q = Z.q.toLowerCase();
    for (const a of F.acts) if ((a.title || '').toLowerCase().includes(q)) ids.add(a.id);
    if (Z.vak) { const [s, n, w, e] = Z.vak; for (const [id, c] of F.sporen) if (!ids.has(id) && c.some(([lo, la]) => la >= s && la <= n && lo >= w && lo <= e)) ids.add(id); }
    Z.ids = ids;
  };
  F.zoekKnop = () => { const v = F.el.querySelector('#fkq'); F.zoeken(v ? v.value : ''); };
  F.zoeken = async q => {
    q = (q || '').trim(); if (!q) { F.zoekWis(); return; }
    if (!F.acts || !F.acts.length) return;
    if (F.zoek && F.zoek.q.toLowerCase() === q.toLowerCase() && F.modus === 'zoek') return;
    const Z = F.zoek = {q, plek: null, vak: null, ids: new Set(), klaar: 0, totaal: 0, fout: null};
    F.modus = 'zoek'; F.zoekFit = null; F.zoekGetekend = null;
    if (F.mob()) F.zetTab('ritten');
    F.zoekBereken(); F.deel(); F.teken();
    const sleutel = q.toLowerCase();
    let plek = F.geo[sleutel];
    if (plek === undefined) {
      try {
        const landen = String(cfg().search_countries || (F.hass.config && F.hass.config.country) || '').toLowerCase().replace(/\s+/g, '');
        const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1' + (landen ? '&countrycodes=' + encodeURIComponent(landen) : '') + '&accept-language=' + F.taal + '&q=' + encodeURIComponent(q));
        const j = await r.json();
        plek = j && j[0] ? {naam: j[0].name || String(j[0].display_name || q).split(',')[0], lat: +j[0].lat, lon: +j[0].lon, bb: (j[0].boundingbox || []).map(Number)} : null;
        F.geo[sleutel] = plek;
      } catch (e) { plek = false; }
    }
    if (F.zoek !== Z) return;
    if (plek) {
      Z.plek = plek;
      let [s, n, w, e] = plek.bb.length === 4 ? plek.bb : [plek.lat, plek.lat, plek.lon, plek.lon];
      // Kleine plekken (adres, straat) minstens ~2 km groot maken; overal ~1 km marge eromheen.
      if (n - s < 0.018) { const c = (n + s) / 2; s = c - 0.009; n = c + 0.009; }
      if (e - w < 0.03) { const c = (e + w) / 2; w = c - 0.015; e = c + 0.015; }
      Z.vak = [s - 0.009, n + 0.009, w - 0.015, e + 0.015];
    } else Z.fout = plek === false ? t('geoFout') : t('geoNiet');
    F.zoekBereken(); F.deel(); F.teken();
    if (!Z.vak) return;
    await F.zorg(F.acts.map(a => a.id), (n, tot) => { Z.klaar = n; Z.totaal = tot; F.zoekBereken(); if (F.zoek === Z && F.modus === 'zoek') F.tik(); }, () => F.zoek !== Z);
    if (F.zoek === Z) { F.zoekBereken(); F.deel(); F.teken(); }
  };
  F.zoekWis = () => {
    F.zoek = null; F.zoekGetekend = null;
    if (F.modus === 'zoek') { F.modus = 'rit'; F.refit = true; }
    const v = F.el.querySelector('#fkq'); if (v) v.value = '';
    F.deel(); F.teken();
  };
  F.warmteLaad = async () => {
    if (F.heatBezig || !F.acts) return; F.heatBezig = true;
    const p0 = F.heatP;
    try { await F.zorg(F.heatIds(), () => { if (F.modus === 'warmte') F.tik(); }, () => F.heatP !== p0 || F.modus !== 'warmte'); } finally { F.heatBezig = false; }
    if (F.heatP !== p0 && F.modus === 'warmte') F.warmteLaad();
    if (F.modus === 'warmte') { F.deel(); F.teken(); }
  };

  // Kaart: MapLibre. Eerst de donkere kaart van Home Assistant zelf (/api/map_tiles, vraagt de login van de gebruiker),
  // anders OpenFreeMap (donker).
  F.token = async () => { const a = F.hass && F.hass.auth; if (!a) return; try { if (a.expired) await a.refreshAccessToken(); } catch (e) {} };
  F.inlog = () => { const a = F.hass && F.hass.auth; return a && a.data && a.data.access_token ? {Authorization: 'Bearer ' + a.data.access_token} : null; };
  // Het token zelf vernieuwen, ruim (5 min) voordat het verloopt; anders stuurt een kaart die lang open staat een verlopen token mee.
  F.vers = () => {
    const a = F.hass && F.hass.auth; if (!a || !a.data || F.verversBezig) return;
    if ((a.data.expires || 0) - Date.now() > 300000) return;
    F.verversBezig = true;
    Promise.resolve().then(() => a.refreshAccessToken()).catch(() => {}).finally(() => { F.verversBezig = false; });
  };
  F.verzoek = u => { const url = u.startsWith('/') ? location.origin + u : u, api = url.startsWith(location.origin + '/api/'); if (api) F.vers(); const h = api ? F.inlog() : null; return h ? {url, headers: h} : {url}; };
  F.haKaart = async () => {
    for (let i = 0; i < 3; i++) {
      try {
        await F.token(); const c = new AbortController(), t0 = setTimeout(() => c.abort(), 4000);
        const r = await fetch(location.origin + '/api/map_tiles/tilejson.json', {signal: c.signal, cache: 'no-store', headers: F.inlog() || {}}); clearTimeout(t0);
        if (r.ok) return true;
        if (r.status === 404) return false;
      } catch (e) {}
      await new Promise(r => setTimeout(r, 1000));
    }
    return false;
  };
  F.stijlKeuze = () => cfg().map_style || 'auto';
  F.stijl = async () => {
    const k = F.stijlKeuze();
    if (k !== 'auto' && k !== 'openfreemap') { F.isHa = false; return k; }
    if (k === 'auto' && await F.haKaart()) { F.isHa = true; return location.origin + '/static/map/dark.json'; }
    F.isHa = false;
    return 'https://tiles.openfreemap.org/styles/dark';
  };
  // Viel hij terug op een andere kaart? Elke 30 s opnieuw kijken en zodra het kan overschakelen naar de HA-kaart.
  F.herstelKaart = async () => {
    if (F.herstelBezig) return; F.herstelBezig = true;
    while (F.map && !F.isHa && F.stijlKeuze() === 'auto') {
      await new Promise(r => setTimeout(r, 30000));
      if (F.map && !F.isHa && F.stijlKeuze() === 'auto' && await F.haKaart()) { F.isHa = true; F.geenFit = true; F.map.setStyle(location.origin + '/static/map/dark.json', {diff: false}); }
    }
    F.herstelBezig = false;
  };
  F.maak = async mob => {
    if (F.mapBezig) return; F.mapBezig = true;
    try {
      if (!window.maplibregl) { if (!window.__hsMapLibre) window.__hsMapLibre = new Promise((ok, nee) => { const sc = document.createElement('script'); sc.src = maplibreUrl('maplibre-gl.js'); sc.onload = ok; sc.onerror = nee; document.head.appendChild(sc); }); await window.__hsMapLibre; }
      const ML = window.maplibregl, el = document.createElement('div');
      el.style.cssText = 'position:absolute;inset:0';
      F.mapEl = el; F.mapMob = mob;
      const hc = F.hass.config || {}, midden = [hc.longitude || 5.3, hc.latitude || 52.1];
      const map = new ML.Map({container: el, style: await F.stijl(), transformRequest: u => F.verzoek(u), center: midden, zoom: 12, attributionControl: {compact: true}, cooperativeGestures: aanraak(), dragRotate: false, pitchWithRotate: false, touchPitch: false});
      map.touchZoomRotate.disableRotation();
      const klapIn = () => { const a = el.querySelector('.maplibregl-ctrl-attrib'); if (a) a.classList.remove('maplibregl-compact-show'); };
      map.once('load', () => { klapIn(); setTimeout(klapIn, 300); });
      map.addControl(new ML.NavigationControl({showCompass: false}), 'top-right');
      el.querySelectorAll('.maplibregl-ctrl-group button').forEach(b => { b.style.width = '40px'; b.style.height = '40px'; });
      F.map = map; F.plaats();
      map.on('style.load', () => {
        F.getekend = null; F.heatGetekend = null; F.zoekGetekend = null;
        const leeg = {type: 'FeatureCollection', features: []}, fade = {duration: 200, delay: 0};
        map.addSource('warmte', {type: 'geojson', data: leeg});
        // Warmtekaart met meer contrast: de kaart eronder wordt gedimd, de routes krijgen een gloed en een felle kern.
        map.addSource('dim', {type: 'geojson', data: {type: 'Feature', properties: {}, geometry: {type: 'Polygon', coordinates: [[[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]]]}}});
        map.addLayer({id: 'dim', type: 'fill', source: 'dim', layout: {visibility: 'none'}, paint: {'fill-color': '#05070a', 'fill-opacity': 0.55}});
        map.addLayer({id: 'warmteGloed', type: 'line', source: 'warmte', layout: {'line-cap': 'round', 'line-join': 'round', visibility: 'none'}, paint: {'line-color': '#ff4d1a', 'line-opacity': 0.14, 'line-blur': 3, 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 4, 12, 7, 16, 14]}});
        map.addLayer({id: 'warmte', type: 'line', source: 'warmte', layout: {'line-cap': 'round', 'line-join': 'round', visibility: 'none'}, paint: {'line-color': '#ffc95e', 'line-opacity': 0.55, 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1, 12, 1.8, 16, 4]}});
        map.addSource('zoek', {type: 'geojson', data: leeg});
        map.addLayer({id: 'zoekRand', type: 'line', source: 'zoek', layout: {'line-cap': 'round', 'line-join': 'round', visibility: 'none'}, paint: {'line-color': '#000', 'line-opacity': 0.55, 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 3, 12, 5, 16, 8]}});
        map.addLayer({id: 'zoek', type: 'line', source: 'zoek', layout: {'line-cap': 'round', 'line-join': 'round', visibility: 'none'}, paint: {'line-color': '#6fc3ff', 'line-opacity': 0.85, 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1.5, 12, 2.5, 16, 5]}});
        map.addSource('plek', {type: 'geojson', data: leeg});
        map.addLayer({id: 'plek', type: 'circle', source: 'plek', layout: {visibility: 'none'}, paint: {'circle-radius': 7, 'circle-color': '#6fc3ff', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3}});
        map.addSource('rit', {type: 'geojson', data: leeg});
        map.addLayer({id: 'rand', type: 'line', source: 'rit', layout: {'line-cap': 'round', 'line-join': 'round'}, paint: {'line-color': '#000', 'line-opacity': 0.7, 'line-opacity-transition': fade, 'line-width': 9}});
        map.addLayer({id: 'lijn', type: 'line', source: 'rit', layout: {'line-cap': 'round', 'line-join': 'round'}, paint: {'line-color': ['get', 'k'], 'line-opacity-transition': fade, 'line-width': 5}});
        map.addSource('punten', {type: 'geojson', data: leeg});
        map.addLayer({id: 'punten', type: 'circle', source: 'punten', paint: {'circle-radius': 8, 'circle-color': ['get', 'k'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 3, 'circle-opacity-transition': fade, 'circle-stroke-opacity-transition': fade}});
        map.addSource('cursor', {type: 'geojson', data: leeg});
        map.addLayer({id: 'cursor', type: 'circle', source: 'cursor', paint: {'circle-radius': 7, 'circle-color': '#fff', 'circle-stroke-color': '#000', 'circle-stroke-width': 3}});
        F.mapKlaar = true; F.teken(); F.geenFit = false;
      });
      if (!F.isHa && F.stijlKeuze() === 'auto') F.herstelKaart();
    } catch (e) { F.mapFout = true; F.verf(); }
    F.mapBezig = false;
  };
  F.plaats = () => {
    const ph = F.el && F.el.querySelector('#fkmap'); if (!ph) return;
    const root = ph.getRootNode();
    if (!root.querySelector('link[data-maplibre]')) { const ln = document.createElement('link'); ln.rel = 'stylesheet'; ln.href = maplibreUrl('maplibre-gl.css'); ln.setAttribute('data-maplibre', ''); (root.head || root).appendChild(ln); }
    const mob = F.mob();
    if (F.map && F.mapMob !== mob) { try { F.map.remove(); } catch (e) {} F.map = null; F.mapEl = null; F.mapKlaar = false; F.getekend = null; F.heatGetekend = null; }
    if (!F.map) { F.maak(mob); return; }
    if (F.mapEl.parentNode !== ph) ph.prepend(F.mapEl);
    F.map.resize(); F.teken();
  };
  const grens = (b, lon, lat) => [[Math.min(b[0][0], lon), Math.min(b[0][1], lat)], [Math.max(b[1][0], lon), Math.max(b[1][1], lat)]];
  F.teken = () => {
    if (!F.map || !F.mapKlaar || !F.acts) return;
    const m = F.map, warm = F.modus === 'warmte', zk = F.modus === 'zoek' && F.zoek;
    const zichtbaar = (L, aan) => { for (const l of L) m.setLayoutProperty(l, 'visibility', aan ? 'visible' : 'none'); };
    zichtbaar(['rand', 'lijn', 'punten'], !warm && !zk); zichtbaar(['dim'], warm || zk); zichtbaar(['warmteGloed', 'warmte'], warm); zichtbaar(['zoekRand', 'zoek', 'plek'], zk);
    if (zk) {
      m.getSource('cursor').setData({type: 'FeatureCollection', features: []});
      const Z = F.zoek, ids = new Set(F.acts.filter(F.past).map(a => a.id)), T = [];
      for (const a of F.acts) { const c = ids.has(a.id) && F.sporen.get(a.id); if (c && c.length > 1) T.push({c}); }
      const sl = Z.q + ':' + T.length + ':' + F.km + ':' + !!Z.plek;
      if (F.zoekGetekend !== sl) {
        m.getSource('zoek').setData({type: 'FeatureCollection', features: T.map(x => ({type: 'Feature', properties: {}, geometry: {type: 'LineString', coordinates: x.c}}))});
        m.getSource('plek').setData(Z.plek ? {type: 'Feature', properties: {}, geometry: {type: 'Point', coordinates: [Z.plek.lon, Z.plek.lat]}} : {type: 'FeatureCollection', features: []});
        F.zoekGetekend = sl;
      }
      if (F.zoekFit !== Z) {
        if (Z.vak) { const [s, n, w, e] = Z.vak; m.fitBounds([[w, s], [e, n]], {padding: F.vrij(), duration: 900, maxZoom: 14}); F.zoekFit = Z; }
        else if (T.length) { let b = [[180, 90], [-180, -90]]; for (const x of T) for (const [lo, la] of x.c) b = grens(b, lo, la); m.fitBounds(b, {padding: F.vrij(), duration: 900, maxZoom: 15}); F.zoekFit = Z; }
      }
      return;
    }
    if (warm) {
      m.getSource('cursor').setData({type: 'FeatureCollection', features: []});
      const R = F.heatRitten(), sleutel = F.heatP + ':' + R.length;
      if (F.heatGetekend === sleutel) return;
      m.getSource('warmte').setData({type: 'FeatureCollection', features: R.filter(x => x.c.length > 1).map(x => ({type: 'Feature', properties: {}, geometry: {type: 'LineString', coordinates: x.c}}))});
      if (R.length && F.heatFit !== F.heatP) {
        // Inzoomen op waar de meeste ritten liggen: de middelste 96% van alle punten.
        const X = [], Y = [];
        for (const x of R) for (let i = 0; i < x.c.length; i += 5) { X.push(x.c[i][0]); Y.push(x.c[i][1]); }
        X.sort((a, b) => a - b); Y.sort((a, b) => a - b);
        const q = (A, f) => A[Math.min(A.length - 1, Math.floor(A.length * f))];
        if (X.length) { m.fitBounds([[q(X, 0.02), q(Y, 0.02)], [q(X, 0.98), q(Y, 0.98)]], {padding: F.vrij(), duration: 900, maxZoom: 15}); F.heatFit = F.heatP; }
      }
      F.heatGetekend = sleutel;
      return;
    }
    F.heatGetekend = null;
    const pts = F.tracks[F.sel], zicht = o => { for (const [l, p] of [['rand', 'line-opacity'], ['lijn', 'line-opacity'], ['punten', 'circle-opacity'], ['punten', 'circle-stroke-opacity']]) m.setPaintProperty(l, p, l === 'rand' ? o * 0.7 : o); };
    if (!pts) { if (F.getekend) zicht(0.25); return; }
    if (F.getekend === F.sel && !F.refit) { zicht(1); return; }
    const nieuw = F.sel, terug = F.getekend === F.sel;
    const zet = () => {
      if (F.sel !== nieuw) return;
      if (pts.length < 2) { m.getSource('rit').setData({type: 'FeatureCollection', features: []}); m.getSource('punten').setData({type: 'FeatureCollection', features: []}); F.getekend = nieuw; return; }
      const feats = []; let cur = null, b = [[180, 90], [-180, -90]];
      for (let i = 1; i < pts.length; i++) {
        const k = kleurV(S(pts[i].speed)), p0 = [pts[i - 1].lon, pts[i - 1].lat], p1 = [pts[i].lon, pts[i].lat];
        if (cur && cur.properties.k === k) cur.geometry.coordinates.push(p1);
        else { cur = {type: 'Feature', properties: {k}, geometry: {type: 'LineString', coordinates: [p0, p1]}}; feats.push(cur); }
      }
      for (const p of pts) b = grens(b, p.lon, p.lat);
      m.getSource('rit').setData({type: 'FeatureCollection', features: feats});
      const eind = pts[pts.length - 1];
      m.getSource('punten').setData({type: 'FeatureCollection', features: [[pts[0], C.g], [eind, C.r]].map(([p, k]) => ({type: 'Feature', properties: {k}, geometry: {type: 'Point', coordinates: [p.lon, p.lat]}}))});
      const eerste = !F.getekend;
      if (!F.geenFit) m.fitBounds(b, {padding: F.vrij(), duration: eerste ? 0 : 1100, maxZoom: 16, essential: true});
      F.getekend = nieuw; F.refit = false;
      setTimeout(() => zicht(1), eerste ? 0 : 150);
    };
    if (!F.getekend || terug) zet(); else { zicht(0); setTimeout(zet, 220); }
  };

  // Meewijzen: over de grafiek schuiven zet een stip op de route en toont de waarde.
  F.schuif = (e, el) => {
    const pts = F.tracks[F.sel]; if (!pts || pts.length < 2 || F.modus !== 'rit') return;
    const r = el.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const tot = pts[pts.length - 1].distance || 0, doel = f * tot;
    let lo = 0, hi = pts.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if ((pts[mid].distance || 0) < doel) lo = mid + 1; else hi = mid; }
    const p = pts[lo], key = el.dataset.schuif, g = GRAF()[key] || GRAF().speed, ruw = p[key], v = ruw == null ? null : key === 'speed' ? S(ruw) : ruw;
    const lijn = el.querySelector('#fkcur'); if (lijn) { lijn.setAttribute('x1', f * 800); lijn.setAttribute('x2', f * 800); lijn.style.display = ''; }
    const lees = F.el.querySelector('#fklees');
    if (lees) lees.textContent = `${nl(D(p.distance), 1)} ${du()} · ${v == null ? '–' : nl(v, g[3]) + ' ' + g[1]}`;
    if (F.map && F.mapKlaar) F.map.getSource('cursor').setData({type: 'Feature', properties: {}, geometry: {type: 'Point', coordinates: [p.lon, p.lat]}});
  };
  F.schuifWeg = el => {
    const lijn = el.querySelector('#fkcur'); if (lijn) lijn.style.display = 'none';
    const lees = F.el.querySelector('#fklees'); if (lees) lees.textContent = lees.dataset.rust || '';
    if (F.map && F.mapKlaar) F.map.getSource('cursor').setData({type: 'FeatureCollection', features: []});
  };

  F.kaart = (mob, status, kop, info) => `<div id="fkmap" style="position:relative;width:100%;flex:${mob ? '1.3 1 0' : '1 1 auto'};min-height:${z(mob ? 170 : 220)};border-radius:${z(12)};overflow:hidden;border:1px solid rgba(127,127,127,0.2);background:#1b1e22">
<div id="fkstatus">${status}</div>
<div id="fkboven" style="position:absolute;top:${z(10)};left:${z(10)};z-index:3;max-width:min(${z(460)}, calc(100% - ${z(70)}));padding:${z(10)} ${z(14)} ${z(10)} ${z(10)};background:rgba(16,18,22,0.8);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 2px 10px rgba(0,0,0,0.35);border-radius:${z(14)};box-sizing:border-box">${kop}<div id="fkmodus" style="display:${F.modusHtml() ? 'flex' : 'none'};gap:${z(6)};margin-top:${z(toon('show_header') ? 10 : 0)}">${F.modusHtml()}</div>${mob ? '' : `<div id="fklegenda" style="margin-top:${z(toon('show_header') || F.modusHtml() ? 8 : 0)}">${F.legenda()}</div>`}</div>
${mob ? '' : `<div id="fkinfo" style="position:absolute;left:${z(10)};right:${z(48)};bottom:${z(10)};z-index:3;padding:${z(10)} ${z(14)};${info ? '' : 'display:none;'}background:rgba(16,18,22,0.8);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:0 2px 10px rgba(0,0,0,0.35);border-radius:${z(14)};box-sizing:border-box">${info}</div>`}
${mob ? `<div id="fklegenda" style="position:absolute;left:${z(10)};bottom:${z(10)};z-index:3;max-width:calc(100% - ${z(90)})">${F.legenda()}</div>` : ''}
</div>`;
  F.modusHtml = () => (!toon('show_heatmap') && !F.zoek ? '' : chipKnop(F.modus === 'rit', t('rit'), "zetModus('rit')") + (toon('show_heatmap') ? chipKnop(F.modus === 'warmte', t('warmte'), "zetModus('warmte')") : '')) + (F.zoek ? chipKnop(F.modus === 'zoek', '⌕ ' + esc(F.zoek.plek ? F.zoek.plek.naam : F.zoek.q), "zetModus('zoek')") : '');
  F.legenda = () => {
    const vak = inh => `<div style="display:flex;gap:${z(8)};flex-wrap:wrap;align-items:center;padding:${z(5)} ${z(10)};border-radius:${z(10)};background:rgba(20,20,20,0.75);font-size:${z(11)};color:var(--primary-text-color)">${inh}</div>`;
    if (F.modus === 'zoek' && F.zoek) return vak(`<span style="display:inline-flex;align-items:center;gap:${z(4)}"><span style="width:${z(14)};height:${z(3)};border-radius:2px;background:#6fc3ff"></span>${t('ritten')}</span>` + (F.zoek.plek ? `<span style="display:inline-flex;align-items:center;gap:${z(4)}"><span style="width:${z(9)};height:${z(9)};border-radius:50%;background:#6fc3ff;border:2px solid #fff;box-sizing:border-box"></span>${esc(F.zoek.plek.naam)}</span>` : '') + (F.km ? `<span style="color:var(--secondary-text-color)">${t('vanaf', F.km, du())}</span>` : ''));
    if (F.modus === 'rit') return vak(F.band().map(b => `<span style="display:inline-flex;align-items:center;gap:${z(4)}"><span style="width:${z(10)};height:${z(4)};border-radius:2px;background:${b[1]}"></span>${b[2]}</span>`).join('') + `<span style="color:var(--secondary-text-color)">${su()}</span>`);
    return `<div style="display:flex;gap:${z(6)};flex-wrap:wrap">${[['30', t('d30')], ['jaar', t('ditJaar')], ['alles', t('alles')]].map(([k, s]) => chipKnop(F.heatP === k, s, `zetHeat('${k}')`, true)).join('')}</div>`;
  };

  F.profiel = (pts, key) => {
    const kleur = GRAF()[key][2];
    const W = 800, H = 90, d = pts.map(p => p.distance || 0), totaal = d[d.length - 1] || 1;
    const waarden = pts.map(p => (key === 'speed' ? S(p[key]) : p[key] || 0)), vmax = Math.max(key === 'speed' ? F.ref() * 1.2 : 1, ...waarden) * 1.05;
    const stap = Math.max(1, Math.floor(pts.length / 300));
    const Q = [];
    for (let i = 0; i < pts.length; i += stap) {
      const sl = waarden.slice(Math.max(0, i - stap), i + stap + 1);
      Q.push([(d[i] / totaal) * W, H - (sl.reduce((x, y) => x + y, 0) / sl.length) / vmax * (H - 6)]);
    }
    const lijn = Q.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
    const nz = waarden.filter(v => v > 0), gem = nz.length ? nz.reduce((a, b) => a + b, 0) / nz.length : 0;
    const ref = key === 'speed' ? F.ref() : gem, yRef = H - ref / vmax * (H - 6);
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="display:block;width:100%;height:${z(70)}">
<defs><linearGradient id="fkg${key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${kleur}" stop-opacity="0.35"/><stop offset="1" stop-color="${kleur}" stop-opacity="0"/></linearGradient></defs>
<line x1="0" x2="${W}" y1="${yRef.toFixed(1)}" y2="${yRef.toFixed(1)}" stroke="rgba(127,127,127,0.45)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
<polygon points="0,${H} ${lijn} ${W},${H}" fill="url(#fkg${key})"/>
<polyline points="${lijn}" fill="none" stroke="${kleur}" stroke-width="2" vector-effect="non-scaling-stroke"/>
<line id="fkcur" x1="0" x2="0" y1="0" y2="${H}" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke" style="display:none"/>
</svg>`;
  };

  // Totalen en records uit de rittenlijst.
  const weekStart = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  F.totalen = () => {
    const nu = new Date(), A = F.acts;
    let van, vorigVan, vorigNu, vorigEind, naam, vorigNaam;
    if (F.periode === 'week') { van = weekStart(nu); vorigVan = new Date(van.getTime() - 7 * 864e5); vorigEind = van; vorigNu = new Date(nu.getTime() - 7 * 864e5); naam = t('dezeWeek'); vorigNaam = t('vorigeWeek'); }
    else if (F.periode === 'maand') { van = new Date(nu.getFullYear(), nu.getMonth(), 1); vorigVan = new Date(nu.getFullYear(), nu.getMonth() - 1, 1); vorigEind = van; vorigNu = new Date(Math.min(new Date(nu.getFullYear(), nu.getMonth() - 1, nu.getDate(), nu.getHours(), nu.getMinutes()), van - 1)); naam = t('dezeMaand'); vorigNaam = t('vorigeMaand'); }
    else { van = new Date(nu.getFullYear(), 0, 1); vorigVan = new Date(nu.getFullYear() - 1, 0, 1); vorigEind = van; vorigNu = new Date(nu.getFullYear() - 1, nu.getMonth(), nu.getDate(), nu.getHours(), nu.getMinutes()); naam = t('ditJaar'); vorigNaam = t('vorigJaar'); }
    const tus = (a, b) => A.filter(x => { const s = new Date(x.startTime); return s >= a && s < b; });
    const cur = tus(van, new Date(nu.getTime() + 864e5)), vtd = tus(vorigVan, vorigNu), vt = tus(vorigVan, vorigEind);
    const km = kmS(cur), kmV = kmS(vtd), dif = km - kmV;
    const cijf = (l, w) => `<div style="min-width:0"><div style="font-size:${z(12)};color:var(--secondary-text-color)">${l}</div><div style="font-size:${z(18)};color:var(--primary-text-color);white-space:nowrap">${w}</div></div>`;
    const chips = `<div style="display:flex;gap:${z(6)};margin-bottom:${z(12)};flex-wrap:wrap">${[['week', t('week')], ['maand', t('maand')], ['jaar', t('jaar')], ['records', t('records')]].map(([k, s]) => chipKnop(F.periode === k, s, `zetPeriode('${k}')`)).join('')}</div>`;
    if (F.periode === 'records') return chips + F.records();
    return chips + `
<div style="font-size:${z(12)};letter-spacing:.04em;text-transform:uppercase;color:${C.g};margin-bottom:${z(6)}">${naam}</div>
<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:${z(10)}">${cijf(t('afstand'), nl(km, 1) + ' ' + du())}${cijf(t('aantal'), cur.length)}${cijf(t('rijtijd'), duur(cur.reduce((s, x) => s + (x.durationWithoutStops || 0), 0)))}</div>
<div style="font-size:${z(13)};color:var(--secondary-text-color);margin-top:${z(8)};line-height:1.45"><span style="color:${dif >= 0 ? C.g : C.o}">${dif >= 0 ? '▲' : '▼'} ${nl(Math.abs(dif), 1)} ${du()}</span> ${t('verschil', vorigNaam)}<br>${t('vorigTot', vorigNaam, nl(kmS(vt), 1) + ' ' + du(), vt.length)}</div>`;
  };
  F.records = () => {
    const A = F.acts; if (!A.length) return '';
    const max = (L, f) => L.reduce((b, x) => (f(x) > f(b) ? x : b), L[0]);
    const lang = max(A, x => x.distance || 0), snel = max(A.filter(x => (x.distance || 0) >= 3000), x => (x.speed || {}).average || 0) || lang, duurst = max(A, x => x.durationWithoutStops || 0);
    const wk = {}, mnd = {};
    for (const x of A) { const s = new Date(x.startTime), w = weekStart(s).getTime(), mk = s.getFullYear() * 12 + s.getMonth(); wk[w] = (wk[w] || 0) + (x.distance || 0); mnd[mk] = (mnd[mk] || 0) + (x.distance || 0); }
    const bw = Object.entries(wk).sort((a, b) => b[1] - a[1])[0], bm = Object.entries(mnd).sort((a, b) => b[1] - a[1])[0];
    const wd = new Date(+bw[0]), jr = x => datum(x.startTime) + ' ' + new Date(x.startTime).getFullYear();
    const regel = (label, waarde, sub, id) => `<div ${id ? `data-a="kies('${esc(id)}')"` : ''} style="${id ? 'cursor:pointer;' : ''}display:flex;justify-content:space-between;align-items:baseline;gap:${z(10)};padding:${z(6)} ${z(4)};border-bottom:1px solid rgba(127,127,127,0.12)">
<div style="min-width:0"><div style="font-size:${z(13)};color:var(--primary-text-color)">${label}</div><div style="font-size:${z(12)};color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${sub}</div></div>
<div style="font-size:${z(14)};color:${C.y};white-space:nowrap;flex:none">${waarde}</div></div>`;
    return `${regel(t('langste'), nl(D(lang.distance), 1) + ' ' + du(), jr(lang), lang.id)}
${regel(t('snelste'), nl(S((snel.speed || {}).average), 1) + ' ' + su(), jr(snel) + ' · ' + nl(D(snel.distance), 1) + ' ' + du(), snel.id)}
${regel(t('langsteTijd'), duur(duurst.durationWithoutStops), jr(duurst), duurst.id)}
${regel(t('drukWeek'), nl(D(bw[1]), 0) + ' ' + du(), t('weekVan', wd.toLocaleDateString(F.loc, {day: 'numeric', month: 'short', year: 'numeric'})))}
${regel(t('drukMaand'), nl(D(bm[1]), 0) + ' ' + du(), maandNaam(Math.floor(bm[0] / 12), bm[0] % 12))}`;
  };

  F.html = () => {
    const mob = F.mob();
    if (F.fout) return `<div style="padding:${z(20)};color:var(--secondary-text-color)">${esc(F.fout)}</div>`;
    if (!F.acts) return `<div style="padding:${z(20)};color:var(--secondary-text-color)">${t('laden')}</div>`;
    if (!F.acts.length) return `<div style="padding:${z(20)};color:var(--secondary-text-color)">${t('geen')}</div>`;
    if (F.toon < 60) F.toon = 60;
    if (F.tab === 'totalen' && !toon('show_totals')) F.tab = 'rit';
    if (F.modus === 'warmte' && !toon('show_heatmap')) F.modus = 'rit';
    const warm = F.modus === 'warmte', zk = F.modus === 'zoek' && F.zoek;
    const a = F.acts.find(x => x.id === F.sel) || F.acts[0];
    const pts = F.tracks[a.id];
    const km = D(a.distance), sp = a.speed || {}, el = a.elevation || {}, ac = a.consumption;
    const pil = (s, midden) => midden ? `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2;pointer-events:none"><span style="padding:${z(6)} ${z(12)};border-radius:${z(10)};background:rgba(20,20,20,0.75);color:var(--secondary-text-color)">${s}</span></div>` : `<div style="position:absolute;${mob ? `bottom:${z(44)};right:${z(10)}` : `top:${z(10)};right:${z(52)}`};z-index:2;pointer-events:none;padding:${z(4)} ${z(10)};border-radius:${z(10)};font-size:${z(12)};color:var(--secondary-text-color);background:rgba(20,20,20,0.75)">${s}</div>`;
    let kopHtml, status = '', info;
    if (zk) {
      const Z = F.zoek, Rz = F.acts.filter(F.past);
      kopHtml = `<div style="font-size:${z(12)};letter-spacing:.04em;text-transform:uppercase;color:#6fc3ff">${t('zoekKop', esc(Z.plek ? Z.plek.naam : Z.q))}</div>
<div style="font-size:${z(16)};color:var(--primary-text-color);line-height:1.3">${Rz.length} ${t('ritN', Rz.length)} · ${nl(kmS(Rz), 0)} ${du()}${F.km ? ` <span style="font-size:${z(13)};color:var(--secondary-text-color)">${t('vanaf', F.km, du())}</span>` : ''}</div>
<div style="font-size:${z(13)};color:var(--secondary-text-color);margin-top:${z(2)}">${Z.fout ? Z.fout : Z.plek ? t('langsPlek') : t('plekZoeken')}</div>`;
      if (Z.vak && Z.klaar < Z.totaal) status = pil(t('doorzoeken', Z.klaar, Z.totaal), false);
      info = '';
    } else if (warm) {
      const hid = F.heatIds(), klaar = hid.filter(id => F.sporen.has(id)).length, R = F.heatRitten();
      const pn = {'30': t('laatste30'), jaar: t('ditJaar'), alles: t('alleRitten')}[F.heatP];
      kopHtml = `<div style="font-size:${z(12)};letter-spacing:.04em;text-transform:uppercase;color:#ff7a3d">${t('warmte')} · ${pn}</div>
<div style="font-size:${z(16)};color:var(--primary-text-color);line-height:1.3">${R.length} ${t('ritN', R.length)} · ${nl(kmS(R), 0)} ${du()}</div>
<div style="font-size:${z(13)};color:var(--secondary-text-color);margin-top:${z(2)}">${t('feller')}</div>`;
      if (F.mapFout) status = pil(t('kaartFout'), true);
      else if (klaar < hid.length) status = pil(t('ophalen', klaar, hid.length), !R.length);
      info = `<div style="margin-top:${mob ? z(12) : 0};font-size:${z(13)};color:var(--secondary-text-color);text-align:left">${t('warmteUitleg')}</div>`;
    } else {
      const jaar = new Date(a.startTime).getFullYear();
      kopHtml = `<div style="font-size:${z(12)};letter-spacing:.04em;text-transform:uppercase;color:${C.g}">${a.id === F.acts[0].id ? t('laatsteRit') : t('rit')} · ${datum(a.startTime)}${jaar !== new Date().getFullYear() ? ' ' + jaar : ''}</div>
<div style="font-size:${z(16)};color:var(--primary-text-color);line-height:1.3">${esc(a.title || t('rit'))} · ${nl(km, 1)} ${du()}</div>
<div style="font-size:${z(13)};color:var(--secondary-text-color);margin-top:${z(2)}">${tijd(a.startTime)}${a.endTime ? '–' + tijd(a.endTime) : ''} · ${duur(a.durationWithoutStops)} ${t('rijden')}</div>`;
      if (F.mapFout) status = pil(t('kaartFout'), true);
      else if (pts === undefined || F.laden[a.id]) status = pil(t('routeLaden'), !F.getekend);
      else if (pts.length < 2) status = pil(t('geenRoute'), true);
      const cijfer = (label, waarde, kleur) => `<div style="min-width:0;text-align:left"><div style="font-size:${z(12)};color:var(--secondary-text-color)">${label}</div><div style="font-size:${z(17)};color:${kleur || 'var(--primary-text-color)'};white-space:nowrap">${waarde}</div></div>`;
      const cijfers = `<div style="display:grid;grid-template-columns:repeat(${mob ? 3 : 6},minmax(0,1fr));gap:${z(10)};margin-top:${z(12)}">
${cijfer(t('afstand'), nl(km, 1) + ' ' + du())}${cijfer(t('rijtijd'), duur(a.durationWithoutStops))}${cijfer(t('gemSnel'), nl(S(sp.average), 1) + ' ' + su(), kleurV(S(sp.average)))}${cijfer(t('maxSnel'), nl(S(sp.maximum), 1) + ' ' + su(), kleurV(S(sp.maximum)))}${cijfer(t('hoogte'), '↑ ' + E(el.gain) + ' ' + eu())}${toon('show_battery') ? cijfer(t('accu'), ac ? nl(ac.percentage, 0) + '% · ' + nl(ac.consumed_wh, 0) + ' Wh' : '–') : ''}</div>`;
      let prof = '';
      if (toon('show_chart') && F.grafieken().length && pts && pts.length > 10) {
        const G = GRAF(), beschikbaar = F.grafieken().filter(k => pts.some(p => (p[k] || 0) > 0));
        const g = beschikbaar.includes(F.grafiek) ? F.grafiek : beschikbaar[0] || 'speed', [, eenh, , dec] = G[g];
        const nz = pts.map(p => p[g] || 0).filter(v => v > 0), gem = nz.length ? nz.reduce((x, y) => x + y, 0) / nz.length : 0;
        const rust = (g === 'speed' ? t('stipRef', nl(F.ref(), Number.isInteger(F.ref()) ? 0 : 1) + ' ' + su()) : t('stipGem', nl(gem, dec) + ' ' + eenh)) + ' · ' + t('schuif');
        prof = `<div style="margin-top:${z(12)};text-align:left">
<div style="display:flex;justify-content:space-between;align-items:center;gap:${z(8)};flex-wrap:wrap;margin-bottom:${z(6)}"><div style="display:flex;gap:${z(6)}">${beschikbaar.map(k => chipKnop(k === g, G[k][0], `zetGrafiek('${k}')`)).join('')}</div>
<span id="fklees" data-rust="${esc(rust)}" style="font-size:${z(12)};color:var(--secondary-text-color);white-space:nowrap">${rust}</span></div>
<div data-schuif="${g}" style="cursor:crosshair;touch-action:pan-y">${F.profiel(pts, g)}</div></div>`;
      }
      const kort = (w, l, k) => `<span style="white-space:nowrap"><span style="color:${k || 'var(--primary-text-color)'}">${w}</span> <span style="color:var(--secondary-text-color)">${l}</span></span>`;
      if (!mob) kopHtml += `<div style="display:flex;flex-wrap:wrap;gap:${z(4)} ${z(12)};margin-top:${z(6)};font-size:${z(13)}">${kort(nl(S(sp.average), 1) + ' ' + su(), t('gem'), kleurV(S(sp.average)))}${kort(nl(S(sp.maximum), 1) + ' ' + su(), t('max'), kleurV(S(sp.maximum)))}${kort('↑ ' + E(el.gain) + ' ' + eu(), '')}${ac && toon('show_battery') ? kort(nl(ac.percentage, 0) + '%', nl(ac.consumed_wh, 0) + ' Wh') : ''}</div>`;
      info = mob ? cijfers + prof : prof.replace('margin-top:' + z(12), 'margin-top:0');
    }
    const kop = `<div id="fkkop" style="display:${toon('show_header') ? 'block' : 'none'}"><div style="display:flex;align-items:center;gap:${z(12)};text-align:left">
<div style="width:${z(36)};height:${z(36)};flex:none;border-radius:50%;background:${zk ? '#6fc3ff' : warm ? '#ffa64d' : C.g}26;display:flex;align-items:center;justify-content:center">${ic(FIETS, zk ? '#6fc3ff' : warm ? '#ff7a3d' : C.g, 20)}</div>
<div style="min-width:0">${kopHtml}</div></div></div>`;
    // Rittenlijst per maand.
    const perMaand = {};
    const zicht = F.acts.filter(F.past), gefilterd = zicht.length !== F.acts.length;
    for (const x of zicht) { const s = new Date(x.startTime), k = s.getFullYear() * 12 + s.getMonth(); (perMaand[k] = perMaand[k] || []).push(x); }
    const rij = x => {
      const gekozen = F.modus === 'rit' && x.id === a.id, s = S((x.speed || {}).average), id = esc(x.id);
      return `<div data-id="${id}" data-hover="${id}" data-a="kies('${id}')" style="cursor:pointer;display:flex;align-items:center;gap:${z(10)};padding:${z(9)} ${z(10)};border-radius:${z(10)};margin-bottom:${z(4)};background:${gekozen ? C.g + '22' : 'transparent'};border:1px solid ${gekozen ? C.g + '66' : 'transparent'};text-align:left">
<div style="width:${z(4)};align-self:stretch;border-radius:2px;background:${kleurV(s)};flex:none"></div>
<div style="flex:1;min-width:0"><div style="font-size:${z(14)};color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.title || t('rit'))}</div>
<div style="font-size:${z(12)};color:var(--secondary-text-color)">${datum(x.startTime)} · ${tijd(x.startTime)}</div></div>
<div style="text-align:right;flex:none"><div style="font-size:${z(14)};color:var(--primary-text-color)">${nl(D(x.distance), 1)} ${du()}</div><div style="font-size:${z(12)};color:var(--secondary-text-color)">${nl(s, 0)} ${su()}</div></div></div>`;
    };
    let rijen = '', n = 0, vorigeK = null;
    for (const x of zicht) {
      if (n >= F.toon) break;
      const s = new Date(x.startTime), k = s.getFullYear() * 12 + s.getMonth();
      if (k !== vorigeK) { const L = perMaand[k]; rijen += `<div style="position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:baseline;padding:${z(8)} ${z(6)} ${z(6)};margin-top:${vorigeK === null ? 0 : z(6)};background:var(--ha-card-background, var(--card-background-color, #1c1c1c));font-size:${z(12)};letter-spacing:.03em;text-transform:uppercase;color:var(--secondary-text-color)"><span>${maandNaam(s.getFullYear(), s.getMonth())}</span><span style="text-transform:none">${L.length} ${t('ritN', L.length)} · ${nl(kmS(L), 0)} ${du()}</span></div>`; vorigeK = k; }
      rijen += rij(x); n++;
    }
    const meer = zicht.length > F.toon ? `<div data-a="meer()" style="cursor:pointer;text-align:center;padding:${z(10)};margin-top:${z(4)};border-radius:${z(10)};border:1px solid rgba(127,127,127,0.25);color:var(--primary-text-color);font-size:${z(14)}">${t('meer')}</div>` : '';
    const wis = F.zoek ? `<span data-a="zoekWis()" style="cursor:pointer;text-transform:none;letter-spacing:normal;color:#6fc3ff;white-space:nowrap">${t('wissen')}</span>` : '';
    const lijstKop = `<div id="fklijstkop" style="flex:none;display:${mob && !F.zoek && !F.km ? 'none' : 'flex'};justify-content:space-between;gap:${z(8)};font-size:${z(12)};letter-spacing:.04em;text-transform:uppercase;color:var(--secondary-text-color);margin:${z(10)} ${z(4)} ${z(4)}"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${F.zoek ? t('bij', zicht.length, esc(F.zoek.plek ? F.zoek.plek.naam : F.zoek.q)) : gefilterd ? t('rittenVan', zicht.length, F.acts.length) : t('rittenTel', F.acts.length)}</span>${wis}</div>`;
    const filt = `<div id="fkfilter" style="flex:none;margin-top:${z(mob ? 2 : 14)}"><div style="display:${toon('show_search') ? 'flex' : 'none'};gap:${z(6)}"><input id="fkq" type="search" value="${esc(F.zoek ? F.zoek.q : '')}" placeholder="${esc(t('zoekPh'))}" enterkeyhint="search" autocomplete="off" style="flex:1;min-width:0;box-sizing:border-box;padding:${z(7)} ${z(12)};border-radius:${z(16)};border:1px solid rgba(127,127,127,0.3);background:rgba(127,127,127,0.12);color:var(--primary-text-color);font:inherit;font-size:${z(13)};outline:none">
<div data-a="zoekKnop()" style="cursor:pointer;display:flex;align-items:center;padding:0 ${z(14)};border-radius:${z(16)};background:#6fc3ff;color:#0d2233;font-size:${z(13)};font-weight:600">${t('zoek')}</div></div>
<div id="fkkm" style="display:${F.filters().length ? 'flex' : 'none'};gap:${z(6)};margin-top:${z(toon('show_search') ? 8 : 0)};flex-wrap:wrap">${F.kmHtml()}</div></div>`;
    const lijst = `${filt}${lijstKop}<div id="fklijst" style="position:relative;flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding-right:${z(4)};-webkit-mask-image:linear-gradient(to bottom, #000 94%, transparent);mask-image:linear-gradient(to bottom, #000 94%, transparent)">${rijen || `<div style="padding:${z(14)} ${z(6)};color:var(--secondary-text-color);font-size:${z(13)}">${F.zoek && F.zoek.vak && F.zoek.klaar < F.zoek.totaal ? t('zoeken') : t('geenGevonden')}</div>`}${meer}<div style="height:${z(24)}"></div></div>`;
    const kol = 'display:flex;flex-direction:column;min-height:0;min-width:0';
    const kader = `background:var(--ha-card-background, var(--card-background-color, #1c1c1c));border-radius:var(--ha-card-border-radius, ${z(12)});border:var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, rgba(127,127,127,0.2)));box-shadow:var(--ha-card-box-shadow, none);box-sizing:border-box`;
    if (mob) {
      const tabs = `<div id="fktabs" style="flex:none;display:flex;gap:${z(6)};margin:${z(10)} 0 ${z(8)}">${[['rit', warm ? t('warmte') : t('rit')], ['ritten', t('rittenTel', F.zoek || F.km ? zicht.length : F.acts.length)], ['totalen', t('totalen')]].filter(([k]) => k !== 'totalen' || toon('show_totals')).map(([k, s]) => chipKnop(F.tab === k, s, `zetTab('${k}')`)).join('')}</div>`;
      const paneel = (k, inh, scroll) => `<div id="fkp_${k}" style="${kol};display:${F.tab === k ? 'flex' : 'none'};flex:1 1 auto;${scroll ? 'overflow-y:auto;overscroll-behavior:contain' : ''}">${inh}</div>`;
      return `<div id="fkvak" style="height:${F.hoogte(true)};${kol};text-align:left">${F.kaart(mob, status, kop)}<div style="flex:1 1 0;${kol};${kader};padding:0 ${z(12)} ${z(6)};margin-top:${z(10)};min-height:${z(220)}">${tabs}<div style="flex:1 1 0;${kol}">${paneel('rit', `<div id="fkinfo">${info}</div>`, true)}${paneel('ritten', lijst)}${toon('show_totals') ? paneel('totalen', `<div id="fktot">${F.totalen()}</div>`, true) : ''}</div></div></div>`;
    }
    const rechts = `<div style="${kol};${kader};padding:${z(14)} ${z(12)} ${z(6)} ${z(16)};text-align:left">${toon('show_totals') ? `<div id="fktot" style="flex:none">${F.totalen()}</div>` : ''}${lijst}</div>`;
    const links = `<div style="${kol}">${F.kaart(mob, status, kop, info)}</div>`;
    return `<div id="fkvak" style="height:${F.hoogte(false)};display:grid;grid-template-columns:minmax(0,1fr) ${z(F.paneel())};grid-template-rows:minmax(0,1fr);gap:${z(14)}">${links}${rechts}</div>`;
  };

  return F;
}

class EbikeRidesCard extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `<style>:host{display:block}#fkr{width:100%;white-space:normal;font-family:var(--ha-font-family-body, inherit)}#fkq::-webkit-search-cancel-button{cursor:pointer}</style><div id="fkr"></div>`;
    const F = this.F = maakKaart(this);
    F.el = root.getElementById('fkr');
    // Eén set luisteraars voor alle knoppen, rijen en de grafiek (de HTML wordt telkens vervangen).
    root.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el) { e.stopPropagation(); F.doe(el.dataset.a); } });
    root.addEventListener('pointerover', e => { const el = e.target.closest('[data-hover]'); if (el) F.spoor(el.dataset.hover); });
    const schuif = e => { const el = e.target.closest('[data-schuif]'); if (el) F.schuif(e, el); };
    root.addEventListener('pointermove', schuif);
    root.addEventListener('pointerdown', schuif);
    root.addEventListener('pointerout', e => { const el = e.target.closest('[data-schuif]'); if (el && !el.contains(e.relatedTarget)) F.schuifWeg(el); });
    root.addEventListener('pointercancel', e => { const el = e.target.closest('[data-schuif]'); if (el) F.schuifWeg(el); });
    // Toetsen in het zoekveld niet doorgeven aan de sneltoetsen van Home Assistant.
    for (const soort of ['keydown', 'keyup', 'keypress']) root.addEventListener(soort, e => {
      if (e.target.id !== 'fkq') return;
      e.stopPropagation();
      if (soort === 'keydown' && e.key === 'Enter') F.zoeken(e.target.value);
    });
    root.addEventListener('input', e => { if (e.target.id === 'fkq' && !e.target.value && F.zoek) F.zoekWis(); });
  }

  static getConfigElement() { return document.createElement('ebike-rides-card-editor'); }

  static getStubConfig(hass) {
    const ent = Object.keys((hass && hass.states) || {}).find(e => /^sensor\..*(aantal_ritten_totaal|rides_total|total_rides|anzahl_fahrten)/.test(e));
    return ent ? {entity: ent} : {};
  }

  setConfig(config) {
    if (!config) throw new Error('Invalid configuration');
    const fout = m => { throw new Error(m); };
    if (config.height != null && config.height !== 'auto' && !(parseInt(config.height, 10) > 0)) fout('height must be a number of pixels or "auto"');
    for (const [k, L] of Object.entries(KEUZES)) if (config[k] != null && k !== 'map_style' && !L.includes(config[k])) fout(`${k} must be one of: ${L.join(', ')}`);
    if (config.speed_bands != null) { const b = lijstNum(config.speed_bands); if (!b.length || b.some(x => !(x > 0)) || b.some((x, i) => i && x <= b[i - 1])) fout('speed_bands must be ascending numbers, e.g. [15, 22, 27]'); }
    if (config.distance_filters != null && lijstNum(config.distance_filters).some(x => !(x > 0))) fout('distance_filters must be positive numbers, e.g. [10, 25, 50]');
    if (config.speed_reference != null && !(+config.speed_reference > 0)) fout('speed_reference must be a positive number');
    if (config.panel_width != null && !(+config.panel_width >= 200)) fout('panel_width must be at least 200');
    if (config.min_distance != null && !(+config.min_distance >= 0)) fout('min_distance must be a number, e.g. 1');
    if (config.default_distance_filter != null && !(+config.default_distance_filter >= 0)) fout('default_distance_filter must be a number, e.g. 25');
    if (config.charts != null && lijstStr(config.charts).some(k => !GRAFIEKEN.includes(k))) fout(`charts may only contain: ${GRAFIEKEN.join(', ')}`);
    if (config.map_style != null && !KEUZES.map_style.includes(config.map_style) && !/^(https?:\/\/|\/)/.test(config.map_style)) fout('map_style must be auto, openfreemap or the URL of a MapLibre style');
    const F = this.F, oud = this._config, o = oud || {};
    this._config = {...config};
    // Standaardweergave: bij de eerste configuratie, en opnieuw als die instelling verandert.
    const nieuw = k => !oud || config[k] !== o[k];
    if (nieuw('default_view')) { F.modus = MODI[config.default_view] || 'rit'; F.refit = true; F.heatFit = null; }
    if (nieuw('default_period')) F.periode = PERIODES[config.default_period] || 'maand';
    if (nieuw('heatmap_period')) { F.heatP = WARMTE[config.heatmap_period] || '30'; F.heatGetekend = null; F.heatFit = null; }
    if (nieuw('default_chart')) F.grafiek = config.default_chart || 'speed';
    if (nieuw('default_distance_filter') || nieuw('distance_filters')) F.km = +config.default_distance_filter || 0;
    if (nieuw('min_distance') || nieuw('units')) F.filterMin();
    if (oud && F.hass) {
      if (config.language !== o.language) { const h = F.hass, taal = ((h.locale && h.locale.language) || h.language || 'en').toLowerCase(); F.taal = config.language || (taal.startsWith('nl') ? 'nl' : 'en'); }
      F.hPx = 0; F.refit = true; F.heatGetekend = null; F.zoekGetekend = null;
      F.verf(); F.teken();
      if (F.modus === 'warmte') F.warmteLaad();
      if (nieuw('map_style') && F.map) F.stijl().then(st => { if (!F.map) return; F.geenFit = true; F.map.setStyle(st, {diff: false}); if (!F.isHa && F.stijlKeuze() === 'auto') F.herstelKaart(); });
    }
  }

  set hass(h) {
    const F = this.F, eerste = !F.hass;
    F.hass = h;
    if (eerste) {
      const taal = ((h.locale && h.locale.language) || h.language || 'en').toLowerCase();
      F.taal = this._config.language || (taal.startsWith('nl') ? 'nl' : 'en');
      F.loc = (h.locale && h.locale.language) || h.language || 'en';
    }
    const ent = this._config.entity, n = ent && h.states[ent] ? h.states[ent].state : '';
    if (eerste || F.n !== n) { F.n = n; setTimeout(() => F.laad(), 0); }
    if (eerste) F.verf();
  }

  connectedCallback() {
    const F = this.F;
    this._timer = setInterval(() => { if (F.map) F.vers(); }, 30000);
    this._zicht = () => {
      if (document.hidden) return;
      if (F.map) F.vers();
      // Zonder trigger-sensor de ritten opnieuw ophalen als de pagina na een tijdje weer zichtbaar wordt.
      if (!this._config.entity && F.hass && Date.now() - (F.geladen || 0) > 15 * 60000) F.laad();
    };
    document.addEventListener('visibilitychange', this._zicht);
    let tm, breedte = 0;
    const opnieuw = () => { clearTimeout(tm); tm = setTimeout(() => { F.hPx = 0; F.verf(); }, 300); };
    this._resize = opnieuw;
    window.addEventListener('resize', opnieuw);
    if (window.ResizeObserver) {
      this._ro = new ResizeObserver(e => { const w = Math.round(e[0].contentRect.width); if (w && w !== breedte) { const was = breedte; breedte = w; if (was) opnieuw(); } });
      this._ro.observe(this);
    }
    if (F.hass) F.verf();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    document.removeEventListener('visibilitychange', this._zicht);
    window.removeEventListener('resize', this._resize);
    if (this._ro) this._ro.disconnect();
  }

  getCardSize() { return 10; }
  getGridOptions() { return {columns: 'full', min_columns: 6, rows: 'auto'}; }
}

const EDITOR_TEKST = {
  nl: {
    entity: 'Sensor die bij een nieuwe rit verandert (optioneel)', height: 'Hoogte in pixels (leeg = schermvullend)', search_countries: 'Landen voor plaatszoeken, bijv. nl,be,de', language: 'Taal',
    g_snelheid: 'Snelheid en eenheden', units: 'Eenheden', speed_bands: 'Snelheidsgrenzen, bijv. 15, 22, 27 (leeg = standaard)', speed_colors: 'Kleuren per band, bijv. #5b8def, #7fb38f, #d8b45a, #d98e4a (leeg = standaard)', speed_reference: 'Stippellijn in de snelheidsgrafiek',
    g_openen: 'Bij openen', default_view: 'Weergave', default_period: 'Totalen', heatmap_period: 'Periode warmtekaart', default_chart: 'Grafiek',
    g_onderdelen: 'Onderdelen', show_totals: 'Totalen en records tonen', show_search: 'Zoeken op plaats tonen', show_chart: 'Grafiek tonen', charts: 'Grafieken', show_heatmap: 'Warmtekaart tonen', show_header: 'Blok met de rit op de kaart tonen', show_battery: 'Accu tonen', distance_filters: 'Afstandsfilters, bijv. 10, 25, 50 (leeg = geen)', default_distance_filter: 'Afstandsfilter bij openen (leeg = alle)', min_distance: 'Kortere ritten overal weglaten (afstand)',
    g_indeling: 'Indeling en kaart', layout: 'Indeling', panel_width: 'Breedte rechterpaneel (px)', map_style: 'Kaart (kies, of plak de URL van een MapLibre-stijl)',
    o: {metric: 'Metrisch (km, km/u)', imperial: 'Imperiaal (mi, mph)', ride: 'Rit', heatmap: 'Warmtekaart', week: 'Week', month: 'Maand', year: 'Jaar', records: 'Records', '30d': '30 dagen', all: 'Alles', speed: 'Snelheid', power: 'Vermogen', cadence: 'Trapfrequentie', auto: 'Automatisch', wide: 'Breed (kaart en paneel naast elkaar)', compact: 'Smal (tabbladen onder de kaart)', openfreemap: 'OpenFreeMap', nl: 'Nederlands', en: 'English'},
  },
  en: {
    entity: 'Sensor that changes on a new ride (optional)', height: 'Height in pixels (empty = fill screen)', search_countries: 'Countries for place search, e.g. nl,be,de', language: 'Language',
    g_snelheid: 'Speed and units', units: 'Units', speed_bands: 'Speed band limits, e.g. 15, 22, 27 (empty = default)', speed_colors: 'Colour per band, e.g. #5b8def, #7fb38f, #d8b45a, #d98e4a (empty = default)', speed_reference: 'Dashed line in the speed chart',
    g_openen: 'On open', default_view: 'View', default_period: 'Totals', heatmap_period: 'Heatmap period', default_chart: 'Chart',
    g_onderdelen: 'Sections', show_totals: 'Show totals and records', show_search: 'Show place search', show_chart: 'Show chart', charts: 'Charts', show_heatmap: 'Show heatmap', show_header: 'Show ride box on the map', show_battery: 'Show battery', distance_filters: 'Distance filters, e.g. 10, 25, 50 (empty = none)', default_distance_filter: 'Distance filter on open (empty = all)', min_distance: 'Leave out shorter rides everywhere (distance)',
    g_indeling: 'Layout and map', layout: 'Layout', panel_width: 'Side panel width (px)', map_style: 'Map (pick one, or paste the URL of a MapLibre style)',
    o: {metric: 'Metric (km, km/h)', imperial: 'Imperial (mi, mph)', ride: 'Ride', heatmap: 'Heatmap', week: 'Week', month: 'Month', year: 'Year', records: 'Records', '30d': '30 days', all: 'All', speed: 'Speed', power: 'Power', cadence: 'Cadence', auto: 'Automatic', wide: 'Wide (map and panel side by side)', compact: 'Compact (tabs under the map)', openfreemap: 'OpenFreeMap', nl: 'Nederlands', en: 'English'},
  },
};
// Wat de editor toont als een optie niet is ingesteld; gelijk aan het gedrag van de card.
const EDITOR_STANDAARD = {units: 'metric', default_view: 'ride', default_period: 'month', heatmap_period: '30d', default_chart: 'speed', layout: 'auto', show_totals: true, show_search: true, show_chart: true, show_heatmap: true, show_header: true, show_battery: true, distance_filters: '10, 25, 50', map_style: 'auto'};
const EDITOR_LIJSTEN = ['speed_bands', 'speed_colors', 'distance_filters'];
const editorSchema = T => {
  const keuze = k => ({name: k, selector: {select: {mode: 'dropdown', options: KEUZES[k].map(v => ({value: v, label: T.o[v] || v}))}}});
  const getal = (k, max, step = 1) => ({name: k, selector: {number: {min: 0, max, step, mode: 'box'}}});
  const groep = (naam, schema) => ({type: 'expandable', name: naam, title: T[naam], flatten: true, schema});
  return [
    {name: 'entity', selector: {entity: {domain: 'sensor'}}},
    {name: 'height', selector: {number: {min: 300, max: 3000, step: 10, mode: 'box', unit_of_measurement: 'px'}}},
    {name: 'search_countries', selector: {text: {}}},
    keuze('language'),
    groep('g_snelheid', [keuze('units'), {name: 'speed_bands', selector: {text: {}}}, {name: 'speed_colors', selector: {text: {}}}, {name: 'speed_reference', selector: {number: {min: 1, max: 100, step: 1, mode: 'box'}}}]),
    groep('g_openen', [keuze('default_view'), keuze('default_period'), keuze('heatmap_period'), keuze('default_chart')]),
    groep('g_onderdelen', ['show_header', 'show_heatmap', 'show_totals', 'show_search', 'show_chart', 'show_battery'].map(k => ({name: k, selector: {boolean: {}}})).concat([
      {name: 'charts', selector: {select: {multiple: true, mode: 'list', options: GRAFIEKEN.map(v => ({value: v, label: T.o[v]}))}}}, {name: 'distance_filters', selector: {text: {}}}, getal('default_distance_filter', 1000), getal('min_distance', 100, 0.1)])),
    groep('g_indeling', [keuze('layout'), {name: 'panel_width', selector: {number: {min: 200, max: 800, step: 10, mode: 'box', unit_of_measurement: 'px'}}}, {name: 'map_style', selector: {select: {mode: 'dropdown', custom_value: true, options: KEUZES.map_style.map(v => ({value: v, label: T.o[v] || v}))}}}]),
  ];
};

const lijstEditor = (k, v) => (k === 'speed_colors' ? lijstStr(v) : lijstNum(v));
const vast = o => (Array.isArray(o) ? '[' + o.map(vast).join(',') + ']' : o && typeof o === 'object' ? '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + vast(o[k])).join(',') + '}' : JSON.stringify(o));
const zelfdeLijst = (a, b) => a.length === b.length && a.every((x, i) => String(x) === String(b[i]));
const lijstGeldig = (k, L) => {
  if (k === 'speed_colors') return true;
  if (L.some(x => !(x > 0))) return false;
  return k !== 'speed_bands' || L.every((x, i) => !i || x > L[i - 1]);
};

class EbikeRidesCardEditor extends HTMLElement {
  constructor() { super(); this._ruw = {}; this._echo = []; }
  setConfig(c) {
    // Stuurt HA terug wat deze editor net doorgaf, dan blijft de getypte tekst staan; komt de wijziging van elders (YAML), dan niet.
    if (!this._echo.includes(vast(c))) this._ruw = {};
    this._c = {...c}; this._teken();
  }
  set hass(h) { this._h = h; this._teken(); }
  _teken() {
    if (!this._h || !this._c) return;
    if (!this._f) {
      const T = EDITOR_TEKST[((this._h.locale && this._h.locale.language) || this._h.language || 'en').startsWith('nl') ? 'nl' : 'en'];
      this._f = document.createElement('ha-form');
      this._f.computeLabel = s => T[s.name] || s.title || s.name;
      this._f.schema = editorSchema(T);
      this._f.addEventListener('value-changed', e => {
        const c = {...e.detail.value};
        for (const k of EDITOR_LIJSTEN) if (typeof c[k] === 'string') {
          // Wat er getypt is blijft in het veld staan; anders verdwijnt een komma zodra je die typt.
          this._ruw[k] = c[k];
          const L = lijstEditor(k, c[k]);
          // Halve invoer (bijv. grenzen die nog niet oplopen) nog niet doorgeven: dan blijft de vorige waarde gelden.
          if (!lijstGeldig(k, L)) return;
          if (k === 'distance_filters') c[k] = zelfdeLijst(L, lijstNum(EDITOR_STANDAARD.distance_filters)) ? undefined : L;
          else c[k] = L.length ? L : undefined;
        }
        if (Array.isArray(c.charts)) { const L = geldigeGrafieken(c.charts); c.charts = L.length === GRAFIEKEN.length ? undefined : GRAFIEKEN.filter(k => L.includes(k)); }
        // Waarden gelijk aan de standaard niet opslaan, zodat de YAML kort blijft.
        for (const k of Object.keys(c)) if (c[k] === '' || c[k] == null || (k !== 'distance_filters' && c[k] === EDITOR_STANDAARD[k]) || ((k === 'min_distance' || k === 'default_distance_filter') && !c[k])) delete c[k];
        this._c = c;
        this._echo.push(vast(c)); if (this._echo.length > 30) this._echo.shift();
        this.dispatchEvent(new CustomEvent('config-changed', {detail: {config: c}, bubbles: true, composed: true}));
      });
      this.appendChild(this._f);
    }
    const d = {...EDITOR_STANDAARD, ...this._c};
    for (const k of EDITOR_LIJSTEN) {
      if (Array.isArray(d[k])) d[k] = d[k].join(', ');
      if (this._ruw[k] != null) d[k] = this._ruw[k];
    }
    d.charts = geldigeGrafieken(d.charts);
    this._f.hass = this._h; this._f.data = d;
  }
}

if (!customElements.get('ebike-rides-card')) customElements.define('ebike-rides-card', EbikeRidesCard);
if (!customElements.get('ebike-rides-card-editor')) customElements.define('ebike-rides-card-editor', EbikeRidesCardEditor);
window.customCards = window.customCards || [];
if (!window.customCards.some(c => c.type === 'ebike-rides-card')) window.customCards.push({
  type: 'ebike-rides-card',
  name: 'eBike Rides Card',
  description: 'Map, heatmap, ride list and totals for the Bosch eBike integration',
  preview: false,
  documentationURL: 'https://github.com/sanderabbink/ebike-rides-card',
});
console.info(`%c EBIKE-RIDES-CARD %c ${VERSION} `, 'color:#10231a;background:#7fb38f;font-weight:700', 'color:#7fb38f;background:#1c1c1c');
