"""Reads the whole OpenStreetMap file for Trinidad and Tobago and writes what people explore there:
map/places.json (beaches, waterfalls, peaks, sites...), map/trails.json (named and marked paths) and map/areas.json (the regions).
Usage: python3 places.py tt.osm.pbf map"""
import sys, json
import osmium

# our kind, OpenStreetMap key, value (None = any value). The first match wins.
KIND = [('beach', 'natural', 'beach'), ('waterfall', 'waterway', 'waterfall'), ('waterfall', 'natural', 'waterfall'), ('peak', 'natural', 'peak'),
        ('cave', 'natural', 'cave_entrance'), ('spring', 'natural', 'spring'), ('spring', 'natural', 'hot_spring'), ('volcano', 'natural', 'volcano'), ('volcano', 'natural', 'mud'),
        ('bay', 'natural', 'bay'), ('cape', 'natural', 'cape'), ('view', 'tourism', 'viewpoint'), ('museum', 'tourism', 'museum'), ('zoo', 'tourism', 'zoo'),
        ('picnic', 'tourism', 'picnic_site'), ('camp', 'tourism', 'camp_site'), ('reserve', 'leisure', 'nature_reserve'), ('reserve', 'boundary', 'national_park'),
        ('reserve', 'boundary', 'protected_area'), ('heritage', 'historic', None), ('lighthouse', 'man_made', 'lighthouse'), ('sight', 'tourism', 'attraction'),
        ('park', 'leisure', 'park'), ('garden', 'leisure', 'garden'), ('sport', 'leisure', 'stadium'), ('sport', 'leisure', 'sports_centre'), ('pool', 'leisure', 'swimming_area'),
        ('ground', 'leisure', 'recreation_ground'), ('ground', 'landuse', 'recreation_ground'), ('ground', 'leisure', 'pitch'), ('marina', 'leisure', 'marina'),
        ('island', 'place', 'island'), ('island', 'place', 'islet'), ('dive', 'sport', 'scuba_diving'), ('water', 'natural', 'water')]
NAMELESS_OK = {'beach', 'waterfall', 'cave', 'view'}      # worth showing even with no name yet
KEEP = ['name', 'alt_name', 'loc_name', 'ele', 'access', 'fee', 'opening_hours', 'website', 'wikidata', 'wikipedia', 'surface', 'sport', 'historic', 'description',
        'operator', 'wheelchair', 'supervised', 'lifeguard', 'intermittent', 'seasonal']
TRAIL = ['name', 'highway', 'route', 'sac_scale', 'trail_visibility', 'surface', 'access', 'distance', 'operator', 'informal', 'bicycle', 'foot']


def kind(t):
    return next((n for n, k, v in KIND if k in t and (v is None or t[k] == v)), None)


def middle(points):
    x, y = [p[0] for p in points], [p[1] for p in points]
    return [round((min(x) + max(x)) / 2, 6), round((min(y) + max(y)) / 2, 6)]


def ring(r):
    return [[round(n.lon, 5), round(n.lat, 5)] for n in r if n.location.valid()]


def read(src):
    places, seen, trails, areas, routes, ways = [], set(), [], [], [], {}

    def place(ident, tags, at):
        k = kind(tags)
        if not k or not (tags.get('name') or k in NAMELESS_OK):
            return
        key = (k, tags.get('name', ''), round(at[0], 3), round(at[1], 3))
        if key in seen:
            return
        seen.add(key)
        places.append({'id': ident, 'k': k, 'at': at, **{x: tags[x] for x in KEEP if x in tags}})

    for o in osmium.FileProcessor(src):                     # which ways belong to a marked route
        if o.is_relation() and o.tags.get('route') in ('hiking', 'foot', 'mtb', 'bicycle'):
            routes.append((o.id, dict(o.tags), [m.ref for m in o.members if m.type == 'w']))
    wanted = {w for _, _, L in routes for w in L}
    for o in osmium.FileProcessor(src).with_locations().with_areas():
        t = dict(o.tags)
        if o.is_node():
            place(f'n{o.id}', t, [round(o.lon, 6), round(o.lat, 6)])
        elif o.is_way():
            pts = [[round(n.lon, 5), round(n.lat, 5)] for n in o.nodes if n.location.valid()]
            if len(pts) < 2:
                continue
            if o.id in wanted:
                ways[o.id] = pts
            if t.get('highway') in ('path', 'track', 'footway', 'bridleway', 'steps') and (t.get('name') or 'sac_scale' in t or t['highway'] == 'path'):
                trails.append({'type': 'Feature', 'id': o.id, 'properties': {x: t[x] for x in TRAIL if x in t}, 'geometry': {'type': 'LineString', 'coordinates': pts}})
            if not o.is_closed():
                place(f'w{o.id}', t, middle(pts))
        elif o.is_area():
            outer = [ring(r) for r in o.outer_rings()]
            outer = [r for r in outer if len(r) > 3]
            if not outer:
                continue
            place(('w' if o.from_way() else 'r') + str(o.orig_id()), t, middle([p for r in outer for p in r]))
            if t.get('boundary') == 'administrative' and t.get('admin_level') in ('4', '5', '6', '7', '8'):
                areas.append({'type': 'Feature', 'id': o.orig_id(), 'properties': {x: t.get(x) for x in ('name', 'admin_level', 'ref', 'ISO3166-2')},
                              'geometry': {'type': 'MultiPolygon', 'coordinates': [[r] for r in outer]}})
    for i, t, L in routes:
        got = [ways[w] for w in L if w in ways]
        if got:
            trails.append({'type': 'Feature', 'id': i, 'properties': {x: t[x] for x in TRAIL if x in t}, 'geometry': {'type': 'MultiLineString', 'coordinates': got}})
    return sorted(places, key=lambda p: (p['k'], p.get('name', '~'))), trails, areas


if __name__ == '__main__':
    src, to = sys.argv[1], sys.argv[2]
    p, t, a = read(src)
    put = lambda n, d: json.dump(d, open(f'{to}/{n}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    put('places', p); put('trails', {'type': 'FeatureCollection', 'features': t}); put('areas', {'type': 'FeatureCollection', 'features': a})
    n = {}
    for x in p:
        n[x['k']] = n.get(x['k'], 0) + 1
    print(len(p), 'places', n); print(len(t), 'trails'); print(len(a), 'areas', sorted((x['properties']['admin_level'], x['properties']['name'] or '') for x in a))
