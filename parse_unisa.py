import json, re

data = json.load(open('unisa_courses.json'))

def parse(t):
    # NSC clause: from first NSC mention to the SC alternative
    i = t.find('National Senior Certificate')
    if i < 0:
        return {}
    clause = t[i:i+800]
    clause = re.split(r', or (a |A )?(Senior Certificate|a Level|Level 4|National Certificate \(Vocational\))', clause)[0]

    out = {}
    m = re.search(r'\((Degree|Diploma|Higher Certificate) endorsement\)|with (Degree|Diploma) endorsement', clause)
    if m:
        out['endorsement'] = (m.group(1) or m.group(2)).lower()

    m = re.search(r'(\d+)% (?:in|for) (?:the language of teaching and learning|English)', clause)
    if m:
        out['language_pct'] = int(m.group(1))

    # rating of 4 = 50-59% band, used by engineering diplomas
    if 'rating of 4' in clause:
        out['maths_pct'] = 50
        out['physical_science_pct'] = 50
        out['language_pct'] = out.get('language_pct', 50)
        return out

    m = re.search(r'(\d+)% (?:in|for) Mathematics(?! Literacy)', clause)
    if m:
        out['maths_pct'] = int(m.group(1))
    m = re.search(r'(\d+)% (?:in|for) Mathematical Literacy|(\d+)% (?:in|for) Mathematics Literacy', clause)
    if m:
        out['maths_lit_pct'] = int(m.group(1) or m.group(2))
    m = re.search(r'(\d+)% (?:in|for) Physical Science', clause)
    if m:
        out['physical_science_pct'] = int(m.group(1))
    if 'Music as one of the subjects' in clause:
        out['extra'] = 'Music subject required'
    if 'portfolio' in clause:
        out['extra'] = 'Portfolio required'
    return out

for r in data:
    r['requirements'] = parse(r['admission_text'])

json.dump(data, open('unisa_courses.json', 'w'), indent=2)

from collections import Counter
keys = Counter()
for r in data:
    for k in r['requirements']:
        keys[k] += 1
print(keys)
print('\nNo language_pct:')
for r in data:
    if 'language_pct' not in r['requirements']:
        print(r['code'], r['name'], r['requirements'])
print('\nSample with maths:')
for r in data:
    if 'maths_pct' in r['requirements']:
        print(r['code'], r['name'][:50], r['requirements'])
        break
