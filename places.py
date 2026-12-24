"""Asks OpenStreetMap for the places people explore in Trinidad and Tobago, the named trails and the areas.
Writes map/places.json, map/trails.json and map/areas.json."""
import sys, json, time, urllib.request, urllib.parse

HOSTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
A = 'area["ISO3166-1"="TT"][admin_level=2]->.tt;'


def ask(body, out):
    q = f'[out:json][timeout:240];{A}({body});{out}'
    for t in range(6):
        host = HOSTS[t % 3]
        try:
            r = urllib.request.Request(host, urllib.parse.urlencode({'data': q}).encode(), {'User-Agent': 'Escapaid map job (escapaid.app)'})
            return json.load(urllib.request.urlopen(r, timeout=300))['elements']
        except Exception as x:
            print('again', host, x)
            time.sleep(20 + 20 * t)
    raise SystemExit('OpenStreetMap did not answer')


# our kind, OpenStreetMap key, value (None = any value)
KIND = [('beach', 'natural', 'beach'), ('waterfall', 'waterway', 'waterfall'), ('waterfall', 'natural', 'waterfall'), ('peak', 'natural', 'peak'),
        ('cave', 'natural', 'cave_entrance'), ('spring', 'natural', 'spring'), ('spring', 'natural', 'hot_spring'), ('volcano', 'natural', 'volcano'),
        ('bay', 'natural', 'bay'), ('cape', 'natural', 'cape'), ('view', 'tourism', 'viewpoint'), ('sight', 'tourism', 'attraction'),
        ('museum', 'tourism', 'museum'), ('zoo', 'tourism', 'zoo'), ('picnic', 'tourism', 'picnic_site'), ('camp', 'tourism', 'camp_site'),
        ('reserve', 'leisure', 'nature_reserve'), ('reserve', 'boundary', 'national_park'), ('reserve', 'boundary', 'protected_area'),
        ('park', 'leisure', 'park'), ('garden', 'leisure', 'garden'), ('sport', 'leisure', 'stadium'), ('sport', 'leisure', 'sports_centre'),
        ('pool', 'leisure', 'swimming_area'), ('pool', 'leisure', 'swimming_pool'), ('ground', 'leisure', 'pitch'), ('ground', 'leisure', 'recreation_ground'),
        ('ground', 'landuse', 'recreation_ground'), ('marina', 'leisure', 'marina'), ('water', 'natural', 'water'), ('heritage', 'historic', None),
        ('lighthouse', 'man_made', 'lighthouse'), ('dive', 'sport', 'scuba_diving')]
KEEP = ['name', 'alt_name', 'ele', 'access', 'fee', 'opening_hours', 'website', 'wikidata', 'wikipedia', 'surface', 'sport', 'historic', 'description',
        'operator', 'wheelchair', 'supervised', 'lifeguard', 'intermittent', 'seasonal']


def save(name, data):
    json.dump(data, open(f'map/{name}.json', 'w'), ensure_ascii=False, separators=(',', ':'))


def places():
    body = ''.join(f'nwr["{k}"]["name"](area.tt);' if v is None else f'nwr["{k}"="{v}"]["name"](area.tt);' for _, k, v in KIND)
    body += 'node["natural"="cave_entrance"](area.tt);nwr["waterway"="waterfall"](area.tt);'
    seen, out = set(), []
    for e in ask(body, 'out tags center;'):
        t, c = e.get('tags', {}), e.get('center', e)
        kind = next((n for n, k, v in KIND if k in t and (v is None or t[k] == v)), None)
        if not kind or 'lat' not in c:
            continue
        key = (kind, t.get('name', ''), round(c['lat'], 3), round(c['lon'], 3))
        if key in seen:
            continue
        seen.add(key)
        out.append({'id': e['type'][0] + str(e['id']), 'k': kind, 'at': [round(c['lon'], 6), round(c['lat'], 6)], **{x: t[x] for x in KEEP if x in t}})
    save('places', sorted(out, key=lambda p: (p['k'], p.get('name', ''))))
    print(len(out), 'places')


def line(points):
    return [[round(p['lon'], 5), round(p['lat'], 5)] for p in points if p]


def trails():
    body = ('way["highway"~"^(path|track|footway|bridleway)$"]["name"](area.tt);way["sac_scale"](area.tt);'
            'relation["route"~"^(hiking|foot|mtb|bicycle)$"](area.tt);')
    out = []
    for e in ask(body, 'out tags geom;'):
        t = e.get('tags', {})
        keep = ['name', 'highway', 'route', 'sac_scale', 'trail_visibility', 'surface', 'access', 'distance', 'operator', 'informal']
        lines = [e['geometry']] if e['type'] == 'way' else [m['geometry'] for m in e.get('members', []) if m.get('geometry')]
        out.append({'type': 'Feature', 'id': e['id'], 'properties': {x: t[x] for x in keep if x in t},
                    'geometry': {'type': 'MultiLineString', 'coordinates': [line(x) for x in lines]}})
    save('trails', {'type': 'FeatureCollection', 'features': out})
    print(len(out), 'trails')


def rings(members):
    """joins the pieces of an outline into closed rings"""
    parts = [[tuple(p) for p in line(m['geometry'])] for m in members if m.get('role') in ('outer', '') and m.get('geometry')]
    done = []
    while parts:
        r, moved = parts.pop(0), True
        while moved and r[0] != r[-1]:
            moved = False
            for i, s in enumerate(parts):
                if s[0] == r[-1]:
                    r = r + s[1:]
                elif s[-1] == r[-1]:
                    r = r + s[::-1][1:]
                else:
                    continue
                parts.pop(i)
                moved = True
                break
        if len(r) > 3:
            done.append([r])
    return done


def areas():
    out = []
    for e in ask('relation["boundary"="administrative"]["admin_level"~"^(4|5|6|7|8)$"](area.tt);', 'out tags geom;'):
        t = e.get('tags', {})
        out.append({'type': 'Feature', 'id': e['id'], 'properties': {x: t.get(x) for x in ['name', 'admin_level', 'ref', 'place']},
                    'geometry': {'type': 'MultiPolygon', 'coordinates': rings(e.get('members', []))}})
    save('areas', {'type': 'FeatureCollection', 'features': out})
    print(len(out), 'areas', sorted((f['properties']['admin_level'], f['properties']['name']) for f in out))


if __name__ == '__main__':
    places()
    time.sleep(10)
    trails()
    time.sleep(10)
    areas()
