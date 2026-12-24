# makes tests/all-events.json from the real events file:  python3 tests/tools-events.py /path/to/escapaid-events.json
import json,uuid,sys
d=json.load(open(sys.argv[1])); A={'Curepe':'East-West Corridor','Chaguaramas':'Port of Spain and west','Port of Spain':'Port of Spain and west','Maraval':'Port of Spain and west','San Fernando':'South','Chaguanas':'Central'}
K='title date category link end_date note price starts venue area closes_on organiser'.split()
json.dump([dict(id=str(uuid.uuid5(uuid.NAMESPACE_URL,e['title']+e['date'])),status='published',region=A.get(e.get('area')),tags=e.get('tags',[]),checked_at=(e.get('checked') or '2026-12-17')+'T10:00:00Z',**{k:e.get(k) for k in K}) for e in d['events']],open(__file__.replace('tools-events.py','all-events.json'),'w'),ensure_ascii=False)
