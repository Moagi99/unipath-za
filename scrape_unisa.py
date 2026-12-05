import re, html, json, time, urllib.request, urllib.parse

BASE = "https://www.unisa.ac.za"
links = []
for line in open('/tmp/unisa_ug_links.txt', encoding='utf-8', errors='ignore'):
    m = re.search(r'href="([^"]+)"', line)
    if m:
        links.append(m.group(1))

# dedupe by 5-digit qualification code
seen, todo = set(), []
for url in links:
    m = re.search(r'\((\d{5})', url)
    if m and m.group(1) not in seen:
        seen.add(m.group(1))
        todo.append((m.group(1), url))
print(f"{len(links)} links -> {len(todo)} unique qualifications")

def clean(raw):
    t = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', raw, flags=re.S|re.I)
    t = re.sub(r'<[^>]+>', ' ', t)
    return html.unescape(re.sub(r'\s+', ' ', t))

results, failed = [], []
for code, path in todo:
    url = BASE + urllib.parse.quote(path, safe="/()") if path.startswith('/') else urllib.parse.quote(path, safe=":/()")
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        raw = urllib.request.urlopen(req, timeout=30).read().decode('utf-8', 'ignore')
        t = clean(raw)
        meta = re.search(r'Qualification code:\s*([\d\s\-A-Z]+?)\s*NQF level:\s*(\d+)\s*Total credits:\s*(\d+)\s*SAQA ID:\s*(\d+)\s*APS/AS:\s*(\d+)', t)
        i = t.lower().find('qualification admission requirements')
        adm = t[i:i+1500] if i >= 0 else ''
        # cut admission text at the next section header
        adm = re.split(r'Student fees and funding|Apply now', adm)[0].strip()
        slug = path.rstrip('/').split('/')[-1]
        name = re.sub(r'-\(\d{5}.*\)$', '', slug).replace('-', ' ')
        results.append({
            'code': code, 'name': name, 'url': url,
            'nqf': int(meta.group(2)) if meta else None,
            'credits': int(meta.group(3)) if meta else None,
            'saqa_id': meta.group(4) if meta else None,
            'aps': int(meta.group(5)) if meta else None,
            'admission_text': adm,
        })
        print(code, results[-1]['aps'], name)
    except Exception as e:
        failed.append((code, url, str(e)))
        print('FAILED', code, e)
    time.sleep(0.5)

json.dump(results, open('unisa_courses.json', 'w'), indent=2)
print(f"\nSaved {len(results)}, failed {len(failed)}")
print("Missing APS:", [r['code'] for r in results if r['aps'] is None])
