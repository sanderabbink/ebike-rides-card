# Maakt docs/demo/ritten.json: voorbeeldritten over echte fietspaden rond Utrecht (Valhalla, OpenStreetMap).
import json, math, sys, time, urllib.request
THUIS = (52.0907, 5.1214)  # Domplein
P = {
 'amersfoort': (52.1561, 5.3878), 'zeist': (52.0894, 5.2332), 'driebergen': (52.0530, 5.2810), 'doorn': (52.0330, 5.3420),
 'wijk': (51.9740, 5.3420), 'houten': (52.0290, 5.1680), 'nieuwegein': (52.0290, 5.0810), 'ijsselstein': (52.0200, 5.0430),
 'maarssen': (52.1350, 5.0400), 'breukelen': (52.1740, 5.0010), 'loosdrecht': (52.2000, 5.0700), 'hollandsche_rading': (52.1770, 5.1720),
 'soest': (52.1740, 5.2920), 'baarn': (52.2110, 5.2870), 'bilthoven': (52.1290, 5.2000), 'bunnik': (52.0670, 5.1980),
 'amerongen': (51.9980, 5.4600), 'rhenen': (51.9590, 5.5680), 'vianen': (51.9920, 5.0920), 'montfoort': (52.0450, 4.9520),
 'harmelen': (52.0890, 4.9640), 'woerden': (52.0850, 4.8830), 'werkhoven': (52.0230, 5.2440), 'leersum': (52.0110, 5.4330),
 'den_dolder': (52.1400, 5.2450), 'lage_vuursche': (52.1820, 5.2240), 'tienhoven': (52.1620, 5.0870), 'cothen': (51.9960, 5.3100),
 'kantoor': (52.0860, 5.1650), 'uithof': (52.0850, 5.1750), 'centraal': (52.0894, 5.1100),
}
R = [  # titel, route (plaatsen), aantal keer
 ('Woon-werk', ['kantoor'], 0), ('Naar de Uithof', ['uithof'], 0),
 ('Rondje Zeist', ['bilthoven', 'zeist', 'bunnik'], 2), ('Heuvelrug', ['zeist', 'driebergen', 'doorn', 'werkhoven', 'bunnik'], 2),
 ('Naar Amersfoort', ['den_dolder', 'soest', 'amersfoort'], 1), ('Amersfoort en terug', ['amersfoort', 'leersum', 'driebergen'], 1),
 ('Wijk bij Duurstede', ['houten', 'wijk', 'cothen', 'werkhoven'], 2), ('Rondje Loosdrecht', ['maarssen', 'breukelen', 'loosdrecht', 'tienhoven'], 2),
 ('Lage Vuursche', ['hollandsche_rading', 'lage_vuursche', 'baarn', 'soest', 'den_dolder'], 2), ('Rondje Lek', ['nieuwegein', 'vianen', 'ijsselstein'], 2),
 ('Woerden', ['harmelen', 'woerden', 'montfoort', 'ijsselstein'], 1), ('Rhenen', ['driebergen', 'amerongen', 'rhenen', 'leersum', 'doorn'], 1),
 ('Houten', ['houten', 'bunnik'], 2), ('Maarssen', ['maarssen', 'tienhoven'], 2), ('Rondje Bilthoven', ['bilthoven', 'den_dolder'], 2),
]
def decode(s, prec=6):
    i = lat = lon = 0; out = []
    while i < len(s):
        for k in range(2):
            sh = r = 0
            while True:
                b = ord(s[i]) - 63; i += 1; r |= (b & 31) << sh; sh += 5
                if b < 32: break
            d = ~(r >> 1) if r & 1 else r >> 1
            if k == 0: lat += d
            else: lon += d
        out.append((lat / 10**prec, lon / 10**prec))
    return out
def encode(pts, prec=5):
    out, plat, plon = [], 0, 0
    for la, lo in pts:
        a, b = round(la * 10**prec), round(lo * 10**prec)
        for d in (a - plat, b - plon):
            d = ~(d << 1) if d < 0 else d << 1
            while d >= 32: out.append(chr((32 | (d & 31)) + 63)); d >>= 5
            out.append(chr(d + 63))
        plat, plon = a, b
    return ''.join(out)
def afst(a, b):
    k = math.cos(math.radians(a[0])) * 111320
    return math.hypot((a[0] - b[0]) * 110540, (a[1] - b[1]) * k)
def route(punten):
    body = {'locations': [{'lat': a, 'lon': b} for a, b in punten], 'costing': 'bicycle',
            'costing_options': {'bicycle': {'bicycle_type': 'Hybrid', 'cycling_speed': 24, 'use_roads': 0.2}}}
    import subprocess
    d = json.loads(subprocess.run(['curl', '-s', '-m', '60', '-A', 'ebike-rides-card-demo', '-H', 'Content-Type: application/json',
        '--data-binary', '@-', 'https://valhalla1.openstreetmap.de/route'], input=json.dumps(body).encode(), capture_output=True, check=True).stdout)
    pts = []
    for leg in d['trip']['legs']: pts += decode(leg['shape'])
    # Om de ~25 m een punt, zoals een fietscomputer.
    uit, acc = [pts[0]], 0
    for a, b in zip(pts, pts[1:]):
        acc += afst(a, b)
        if acc >= 25: uit.append(b); acc = 0
    return uit
ritten = []
for titel, via, n in R:
    pad = [THUIS] + [P[v] for v in via] + [THUIS]
    pts = route(pad); time.sleep(1.2)
    ritten.append({'titel': titel, 'keer': n, 'lijn': encode(pts)})
    print(titel, len(pts), round(sum(afst(a, b) for a, b in zip(pts, pts[1:])) / 1000, 1), 'km', file=sys.stderr)
json.dump(ritten, open(sys.argv[1], 'w'), separators=(',', ':'), ensure_ascii=False)
