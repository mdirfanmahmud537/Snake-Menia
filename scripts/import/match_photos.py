#!/usr/bin/env python3
"""Snake Menia — photo enrichment matcher.

Finds verified, freely licensed photos for photo-less snake species.

Sources (preference order when several match): Wikimedia Commons, Openverse,
GBIF, iNaturalist. Execution order is Commons -> iNaturalist -> GBIF ->
Openverse: Openverse's anonymous rate limit (20/min, ~200/day) makes it the
slowest, so it runs last on the residual set only.

Acceptance rules (strict — a photo is used only when BOTH hold):
  * Identification: the image is confirmed to depict the exact species.
    - Commons: file sits in the exact species category (Tier A), or its
      title contains the binomial AND it sits in the genus category (Tier B).
    - iNaturalist: research-grade observation whose taxon.name is exactly
      the binomial at species rank.
    - GBIF: occurrence whose `species` field is exactly the binomial and
      which carries a StillImage.
    - Openverse: title or tags contain the exact binomial (weakest — Tier C).
  * Licence: CC0 / Public domain / CC BY / CC BY-SA (any version). CC BY-NC
    is accepted ONLY flagged as noncommercial-only. ND, all-rights-reserved,
    unknown or missing licences are rejected.

Never: AI-generated images, a different species' photo, unverified IDs or
licences, placeholders presented as photos.

Usage:
  python3 scripts/import/match_photos.py --phase commons [--limit N]
  python3 scripts/import/match_photos.py --phase inat [--limit N]
  python3 scripts/import/match_photos.py --phase gbif [--limit N]
  python3 scripts/import/match_photos.py --phase openverse [--limit N]
  python3 scripts/import/match_photos.py --phase validate   # HEAD-check accepted URLs
  python3 scripts/import/match_photos.py --phase build      # rebuild matched/rejected JSON from progress
  python3 scripts/import/match_photos.py --phase all        # commons -> inat -> gbif -> openverse

Progress is checkpointed per species to scripts/import/output/photos/
progress.jsonl, so any phase can be stopped and resumed safely.
"""
import argparse
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
QUEUE_PATH = os.path.join(
    os.path.dirname(os.path.abspath(__file__)), 'output', '4252-import',
    'enrichment_queue.json')
OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'output', 'photos')
PROGRESS_PATH = os.path.join(OUT_DIR, 'progress.jsonl')
MATCHED_PATH = os.path.join(OUT_DIR, 'matched.json')
REJECTED_PATH = os.path.join(OUT_DIR, 'rejected.json')

UA = ('SnakeMenia-PhotoEnrichment/1.0 '
      '(https://mdirfanmahmud537.github.io/Snake-Menia/; '
      'contact: mdirfanmahmud537@gmail.com)')

# canonical licence -> (accepted, noncommercial_only)
LICENCES = {
    'cc0': ('CC0', False),
    'cc 0': ('CC0', False),
    'public domain': ('Public domain', False),
    'cc by': ('CC BY', False),
    'cc by-sa': ('CC BY-SA', False),
    'cc by-nc': ('CC BY-NC', True),
    'cc by-nc-sa': ('CC BY-NC-SA', True),
}
REJECT_LICENCES = ('nd', 'all rights reserved', 'copyrighted', 'unknown', '')


def norm_licence(raw):
    """Return (canonical, noncommercial_only) or None if not acceptable."""
    if not raw:
        return None
    s = raw.strip().lower()
    s = re.sub(r'^(cc|creative commons)\s+', 'cc ', s)
    s = s.replace('cc-by', 'cc by').replace('cc-by-', 'cc by-')
    # pull a version number if present
    m = re.search(r'(\d+(?:\.\d+)?)', s)
    version = m.group(1) if m else ''
    for key, (canon, nc) in LICENCES.items():
        if s.startswith(key) or key in s:
            if 'nd' in s.split(key, 1)[-1][:4] and 'nc' not in s:
                return None
            if 'nd' in s:
                return None
            if canon in ('CC BY', 'CC BY-SA', 'CC BY-NC', 'CC BY-NC-SA') and version:
                return ('%s %s' % (canon, version), nc)
            return (canon, nc)
    return None


def strip_html(text):
    return re.sub(r'<[^>]+>', '', html.unescape(text or '')).strip()


def http_get_json(url, timeout=30, retries=3):
    """GET JSON with backoff. Returns parsed JSON, or raises RateLimited."""
    last = None
    for attempt in range(retries):
        req = urllib.request.Request(url, headers={'User-Agent': UA,
                                                  'Accept': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode('utf-8', 'replace'))
        except urllib.error.HTTPError as e:
            last = e
            if e.code == 429:
                wait = 10 * (attempt + 1)
                print('  429 on %s — waiting %ss' % (url[:90], wait), flush=True)
                time.sleep(wait)
                continue
            if e.code in (500, 502, 503, 504):
                time.sleep(4 * (attempt + 1))
                continue
            raise
        except (urllib.error.URLError, TimeoutError) as e:
            last = e
            time.sleep(4 * (attempt + 1))
    raise RuntimeError('GET failed after %d retries: %s (%s)' % (retries, url[:90], last))


def load_queue():
    with open(QUEUE_PATH) as f:
        q = json.load(f)
    species = [{'slug': s['slug'], 'scientific_name': s['scientific_name'],
                'family': s.get('family', ''), 'rd_photos': s.get('rd_photos', 0)}
               for s in q['photos']['queue']]
    # + the 2 photo-less curated species
    species.append({'slug': 'flowerpot-snake', 'scientific_name': 'Indotyphlops pammeces',
                    'family': 'Typhlopidae', 'rd_photos': 0, 'curated': True})
    species.append({'slug': 'silver-boa', 'scientific_name': 'Chilabothrus argentum',
                    'family': 'Boidae', 'rd_photos': 0, 'curated': True})
    return species


def load_progress():
    done = {}
    if os.path.exists(PROGRESS_PATH):
        with open(PROGRESS_PATH) as f:
            for line in f:
                line = line.strip()
                if not line:
                    continue
                try:
                    rec = json.loads(line)
                    if 'slug' not in rec:
                        continue
                    done[rec['slug']] = rec
                except json.JSONDecodeError:
                    continue
    return done


def append_progress(rec):
    with open(PROGRESS_PATH, 'a') as f:
        f.write(json.dumps(rec, ensure_ascii=False) + '\n')


# ---------------- Wikimedia Commons ----------------

def commons_search(binomial):
    """Return list of candidate file dicts from Commons search."""
    q = '"%s" filetype:bitmap' % binomial
    params = {
        'action': 'query', 'generator': 'search',
        'gsrsearch': q, 'gsrnamespace': '6', 'gsrlimit': '10',
        'prop': 'imageinfo|categories', 'iiprop': 'url|extmetadata|size',
        'iiurlwidth': '1200', 'cllimit': '500',
        'format': 'json', 'formatversion': '2',
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    data = http_get_json(url)
    pages = (data.get('query') or {}).get('pages') or []
    return [p for p in pages if p.get('imageinfo')]


def commons_match(sp):
    binomial = sp['scientific_name']
    genus = binomial.split()[0]
    try:
        pages = commons_search(binomial)
    except Exception as e:
        return {'status': 'error', 'phase': 'commons', 'reason': 'api error: %s' % e}
    if not pages:
        return {'status': 'rejected', 'phase': 'commons', 'reason': 'no Commons results'}
    title_re = re.compile(re.escape(binomial), re.IGNORECASE)
    best_b = None
    for p in pages:
        title = p.get('title', '')
        if re.search(r'\b(map|range|distribution)\b', title, re.IGNORECASE):
            continue
        ii = (p.get('imageinfo') or [{}])[0]
        meta = ii.get('extmetadata') or {}
        lic_raw = ((meta.get('LicenseShortName') or {}).get('value') or '')
        lic = norm_licence(strip_html(lic_raw))
        if lic is None:
            continue
        cats = [c.get('title', '') for c in (p.get('categories') or [])]
        cat_species = any(c.lower() == ('category:' + binomial.lower()) for c in cats)
        cat_genus = any(c.lower() == ('category:' + genus.lower()) for c in cats)
        artist = strip_html(((meta.get('Artist') or {}).get('value') or ''))
        credit = 'Wikimedia Commons / %s (%s)' % (artist or 'Wikimedia Commons', lic[0]) \
            if artist else 'Wikimedia Commons (%s)' % lic[0]
        rec = {
            'url': ii.get('url', '').split('?')[0],
            'thumb_url': (ii.get('thumburl') or '').split('?')[0],
            'license': lic[0], 'noncommercial_only': lic[1],
            'credit': credit,
            'source_url': 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(
                title.replace(' ', '_')),
            'source': 'wikimedia-commons',
            'file_title': title,
        }
        if cat_species:
            rec['tier'] = 'A'
            return {'status': 'accepted', 'phase': 'commons', 'photo': rec,
                    'reason': 'in exact species category'}
        if title_re.search(title) and cat_genus and best_b is None:
            rec['tier'] = 'B'
            best_b = rec
    if best_b:
        return {'status': 'accepted', 'phase': 'commons', 'photo': best_b,
                'reason': 'title names species + in genus category'}
    return {'status': 'rejected', 'phase': 'commons',
            'reason': 'results found but none verified (no species/genus category, licence blocked, or map)'}


# ---------------- iNaturalist ----------------

def inat_match(sp):
    binomial = sp['scientific_name']
    params = {
        'taxon_name': binomial, 'quality_grade': 'research',
        'photos': 'true', 'per_page': '5', 'order': 'desc',
        'order_by': 'observed_on',
    }
    url = 'https://api.inaturalist.org/v1/observations?' + urllib.parse.urlencode(params)
    try:
        data = http_get_json(url)
    except Exception as e:
        return {'status': 'error', 'phase': 'inat', 'reason': 'api error: %s' % e}
    for obs in data.get('results') or []:
        taxon = obs.get('taxon') or {}
        if (taxon.get('name') or '').lower() != binomial.lower():
            continue
        if (taxon.get('rank') or '') != 'species':
            continue
        for ph in obs.get('photos') or []:
            lic = norm_licence(ph.get('license_code') or '')
            if lic is None:
                continue
            # iNaturalist license codes carry no version; iNaturalist's
            # licences are the 4.0 suite — record the version explicitly so
            # the seed matches the 'CC BY 4.0' format used elsewhere.
            if lic[0] in ('CC BY', 'CC BY-SA', 'CC BY-NC', 'CC BY-NC-SA'):
                lic = (lic[0] + ' 4.0', lic[1])
            photo_url = ph.get('original_url') or ph.get('url')
            if not photo_url:
                continue
            # The API's `url` is the 75px square thumbnail — too small for a
            # species profile. iNaturalist S3 photo URLs support size
            # variants (square/small/medium/large/original); use `large`
            # (1024px). If the URL has no size segment, keep it as-is.
            photo_url = re.sub(r'/(square|small|medium)\.(jpg|jpeg|png)$',
                               r'/large.\2', photo_url, flags=re.IGNORECASE)
            user = (obs.get('user') or {}).get('login') or 'iNaturalist'
            rec = {
                'url': photo_url,
                'license': lic[0], 'noncommercial_only': lic[1],
                'credit': 'iNaturalist / %s (%s)' % (user, lic[0]),
                'source_url': obs.get('uri') or ('https://www.inaturalist.org/observations/%s'
                                                  % obs.get('id')),
                'source': 'inaturalist',
                'tier': 'A',
            }
            return {'status': 'accepted', 'phase': 'inat', 'photo': rec,
                    'reason': 'research-grade observation, taxon verified'}
    return {'status': 'rejected', 'phase': 'inat',
            'reason': 'no research-grade observation with acceptable licence'}


# ---------------- GBIF ----------------

def gbif_match(sp):
    binomial = sp['scientific_name']
    params = {'scientificName': binomial, 'mediaType': 'StillImage', 'limit': '5'}
    url = 'https://api.gbif.org/v1/occurrence/search?' + urllib.parse.urlencode(params)
    try:
        data = http_get_json(url)
    except Exception as e:
        return {'status': 'error', 'phase': 'gbif', 'reason': 'api error: %s' % e}
    for occ in data.get('results') or []:
        if (occ.get('species') or '').lower() != binomial.lower():
            continue
        for m in occ.get('media') or []:
            if (m.get('type') or '') != 'StillImage':
                continue
            lic_uri = m.get('license') or ''
            lic = norm_licence(lic_uri.replace('https://creativecommons.org/licenses/', 'cc ')
                                .replace('https://creativecommons.org/publicdomain/zero/1.0/', 'cc0')
                                .replace('/', ' '))
            if lic is None:
                continue
            img = m.get('identifier')
            if not img:
                continue
            credit = occ.get('recordedBy') or occ.get('institutionCode') or 'GBIF'
            rec = {
                'url': img,
                'license': lic[0], 'noncommercial_only': lic[1],
                'credit': 'GBIF / %s (%s)' % (credit, lic[0]),
                'source_url': 'https://www.gbif.org/occurrence/%s' % occ.get('key'),
                'source': 'gbif',
                'tier': 'A',
            }
            return {'status': 'accepted', 'phase': 'gbif', 'photo': rec,
                    'reason': 'GBIF occurrence identified to species with image'}
    return {'status': 'rejected', 'phase': 'gbif',
            'reason': 'no occurrence with species ID + acceptable licence'}


# ---------------- Openverse ----------------

def openverse_match(sp):
    binomial = sp['scientific_name']
    params = {'q': binomial, 'license': 'by,by-sa,cc0,by-nc',
              'license_type': 'all', 'page_size': '5'}
    url = 'https://api.openverse.org/v1/images/?' + urllib.parse.urlencode(params)
    try:
        data = http_get_json(url)
    except Exception as e:
        return {'status': 'error', 'phase': 'openverse', 'reason': 'api error: %s' % e}
    for r in data.get('results') or []:
        title = r.get('title') or ''
        tags = ' '.join((t.get('name') or '') for t in (r.get('tags') or []))
        if binomial.lower() not in title.lower() and binomial.lower() not in tags.lower():
            continue
        lic = norm_licence('%s %s' % (r.get('license') or '', r.get('license_version') or ''))
        if lic is None:
            continue
        rec = {
            'url': r.get('url'),
            'license': lic[0], 'noncommercial_only': lic[1],
            'credit': '%s / %s (%s)' % (r.get('source') or 'Openverse',
                                        r.get('creator') or 'unknown', lic[0]),
            'source_url': r.get('foreign_landing_url') or r.get('url'),
            'source': 'openverse',
            'tier': 'C',
        }
        return {'status': 'accepted', 'phase': 'openverse', 'photo': rec,
                'reason': 'title/tags name the species exactly'}
    return {'status': 'rejected', 'phase': 'openverse',
            'reason': 'no result naming the species with acceptable licence'}


PHASES = {
    'commons': (commons_match, 4, 0.0),
    'inat': (inat_match, 1, 0.7),
    'gbif': (gbif_match, 2, 0.3),
    'openverse': (openverse_match, 1, 3.1),
}


def run_phase(phase, species, done, limit=None, workers=None, delay=None):
    fn, def_workers, def_delay = PHASES[phase]
    workers = workers or def_workers
    delay = def_delay if delay is None else delay
    todo = [s for s in species
            if s['slug'] not in done or done[s['slug']].get('status') != 'accepted']
    if phase == 'openverse':
        # Prioritise species the Reptile Database holds photos for — they are
        # most likely to have an Openverse result. Anonymous cap is ~200/day
        # and ~60 were already used by today's earlier sample, so cap at 140.
        todo.sort(key=lambda s: -s.get('rd_photos', 0))
    if limit:
        todo = todo[:limit]
    print('phase %s: %d species to check (workers=%d, delay=%.1fs)'
          % (phase, len(todo), workers, delay), flush=True)
    accepted = rejected = errors = 0
    # Openverse anonymous daily cap (~200/day): hard stop. ~60 were already
    # used by today's earlier sample, so cap this run at 140.
    cap = 140 if phase == 'openverse' else None
    made = [0]

    def work(sp):
        if cap is not None and made[0] >= cap:
            return sp, {'slug': sp['slug'], 'scientific_name': sp['scientific_name'],
                        'family': sp.get('family', ''), 'status': 'skipped',
                        'phase': phase,
                        'reason': 'openverse anonymous daily cap reached'}
        made[0] += 1
        if delay:
            time.sleep(delay)
        try:
            res = fn(sp)
        except Exception as e:
            res = {'status': 'error', 'phase': phase, 'reason': 'exception: %s' % e}
        rec = {'slug': sp['slug'], 'scientific_name': sp['scientific_name'],
               'family': sp.get('family', ''), 'curated': sp.get('curated', False)}
        rec.update(res)
        return sp, rec

    with ThreadPoolExecutor(max_workers=workers) as ex:
        for sp, rec in ex.map(work, todo):
            if rec['status'] == 'accepted':
                accepted += 1
            elif rec['status'] == 'rejected':
                rejected += 1
            elif rec['status'] == 'skipped':
                pass
            else:
                errors += 1
            done[sp['slug']] = rec
            append_progress(rec)
            n = accepted + rejected + errors
            if n % 100 == 0:
                print('  %s: %d done (%d accepted, %d rejected, %d errors)'
                      % (phase, n, accepted, rejected, errors), flush=True)
    print('phase %s done: %d accepted, %d rejected, %d errors'
          % (phase, accepted, rejected, errors), flush=True)
    return accepted, rejected, errors


def build_outputs():
    done = load_progress()
    matched = {}
    rejected = []
    for slug, rec in sorted(done.items()):
        if rec.get('status') == 'accepted' and rec.get('photo'):
            matched[slug] = {
                'slug': slug,
                'scientific_name': rec['scientific_name'],
                'family': rec.get('family', ''),
                'curated': rec.get('curated', False),
                'source': rec['photo'].get('source'),
                'tier': rec['photo'].get('tier'),
                'url': rec['photo'].get('url'),
                'thumb_url': rec['photo'].get('thumb_url'),
                'license': rec['photo'].get('license'),
                'noncommercial_only': rec['photo'].get('noncommercial_only', False),
                'credit': rec['photo'].get('credit'),
                'source_url': rec['photo'].get('source_url'),
                'reason': rec.get('reason'),
            }
        elif rec.get('status') in ('rejected', 'error'):
            rejected.append({
                'slug': slug, 'scientific_name': rec['scientific_name'],
                'family': rec.get('family', ''), 'phase': rec.get('phase'),
                'status': rec.get('status'), 'reason': rec.get('reason'),
            })
    with open(MATCHED_PATH, 'w') as f:
        json.dump(matched, f, indent=1, ensure_ascii=False)
    with open(REJECTED_PATH, 'w') as f:
        json.dump(rejected, f, indent=1, ensure_ascii=False)
    print('matched: %d, rejected/error logged: %d' % (len(matched), len(rejected)))
    return matched, rejected


def validate_urls(matched, workers=4):
    """HEAD each accepted URL.
    Only 404/410 count as dead and drop the match. 429/5xx/timeouts are
    rate-limiting or transient — those matches stay, marked unvalidated,
    and are reported separately (never dropped on a rate limit)."""
    def head(item):
        slug, m = item
        req = urllib.request.Request(m['url'], method='HEAD',
                                     headers={'User-Agent': UA})
        time.sleep(0.25)
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                return slug, resp.status
        except urllib.error.HTTPError as e:
            return slug, e.code
        except Exception as e:
            return slug, str(e)
    bad, unvalidated = [], []
    with ThreadPoolExecutor(max_workers=workers) as ex:
        for slug, status in ex.map(head, matched.items()):
            if status == 200:
                continue
            if status in (404, 410):
                bad.append((slug, status))
            else:
                unvalidated.append((slug, status))
    print('URL validation: %d ok, %d dead, %d unvalidated (rate-limited/transient)'
          % (len(matched) - len(bad) - len(unvalidated), len(bad), len(unvalidated)))
    for slug, status in bad:
        print('  DEAD %s %s -> %s' % (slug, matched[slug]['url'][:100], status))
        with open(PROGRESS_PATH, 'a') as f:
            f.write(json.dumps({'slug': slug,
                                'scientific_name': matched[slug]['scientific_name'],
                                'family': matched[slug].get('family', ''),
                                'status': 'rejected', 'phase': 'validate',
                                'reason': 'URL dead (HTTP %s)' % status}) + '\n')
    for slug, status in unvalidated[:20]:
        print('  UNVALIDATED %s -> %s' % (slug, status))
    return bad, unvalidated


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--phase', required=True,
                    choices=['commons', 'inat', 'gbif', 'openverse', 'all',
                             'validate', 'build'])
    ap.add_argument('--limit', type=int, default=None)
    ap.add_argument('--workers', type=int, default=None)
    ap.add_argument('--delay', type=float, default=None)
    args = ap.parse_args()

    os.makedirs(OUT_DIR, exist_ok=True)
    species = load_queue()
    done = load_progress()
    print('queue: %d species, %d already in progress log' % (len(species), len(done)), flush=True)

    if args.phase == 'build':
        build_outputs()
        return
    if args.phase == 'validate':
        matched, _ = build_outputs()
        validate_urls(matched)
        build_outputs()
        return
    phases = ['commons', 'inat', 'gbif', 'openverse'] if args.phase == 'all' else [args.phase]
    for ph in phases:
        run_phase(ph, species, done, limit=args.limit,
                  workers=args.workers, delay=args.delay)
        build_outputs()


if __name__ == '__main__':
    main()
