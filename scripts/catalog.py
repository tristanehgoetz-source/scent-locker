"""Convert Scento CC BY 4.0 exports. Usage: python scripts/catalog.py /path/to/downloads"""
import csv, json, sys, re, unicodedata
from pathlib import Path
root = Path(sys.argv[1])
def normalize(s):
    return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFKD', s.lower()))

materials = {}
for row in csv.DictReader((root/'materials.csv').open(encoding='utf8')):
    materials[normalize(row['name'])] = [row[key] for key in ('name','material_family','smell','origin','url','aliases')]

types = {'extrait':'Extrait','eau-de-parfum':'Eau de Parfum','eau-de-toilette':'Eau de Toilette','parfum':'Parfum','eau-de-cologne':'Eau de Cologne','elixir':'Elixir','':''}
records = []
seen = set()
for line in (root/'perfumes.jsonl').read_text().splitlines():
    r = json.loads(line)
    if r['id'] in {'afnan-supremacy-collectors-edition-2','le-labo-noir-29'}:
        continue
    key = normalize(r['house']), normalize(r['name']), r['concentration']
    assert key not in seen and r['url'].startswith('https://www.scento.com/'), key
    seen.add(key)
    def notes(k):
        return list(dict.fromkeys(materials.get(normalize(n),[n.strip()])[0] for n in r[k]))
    p = dict(id=r['id'],name=r['name'].strip(),brand=r['house'].replace('Dolce&Gabbana','Dolce & Gabbana').strip(),
             type=types[r['concentration'] or ''],family=r['family'],accords=r['character'],notes=notes('notes'),
             top=notes('top_notes'),heart=notes('heart_notes'),base=notes('base_notes'),description=r['description'],
             seasons=r['seasons'],times=r['times_of_day'],perfumer=', '.join(r['perfumers']),source=r['url'],gender='Unknown')
    if r['year']: p['year']=int(r['year'])
    records.append(p)
assert len(set(r['id'] for r in records)) == len(records)
for filename,data in [('catalog',records),('materials',materials)]:
    print(filename,len(data))
    Path('src/'+filename+'.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
