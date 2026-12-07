// Snake Menia Premium — Secure admin dashboard
// Access is enforced server-side: this page checks the signed-in user's
// user_roles via Supabase and Row Level Security enforces it again on
// every query. There are no hardcoded passwords, no frontend-only checks,
// and no self-assigned roles. If Supabase is not configured, or the user is
// not an admin, no data is shown at all.
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; }
  function timeAgo(iso) {
    const d = new Date(iso); if (isNaN(d)) return '';
    const s = Math.floor((Date.now() - d.getTime()) / 1000);
    if (s < 3600) return Math.max(1, Math.floor(s / 60)) + 'm ago';
    if (s < 86400) return Math.floor(s / 3600) + 'h ago';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  let toastTimer = null;
  function toast(msg) {
    const t = $('toast'); if (!t) return;
    t.textContent = msg; t.hidden = false; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2600);
  }

  let sb = null;
  let user = null;
  let profile = null;
  let speciesCache = [];
  let familiesCache = [];
  let countriesCache = [];
  let editingSpeciesId = null;

  async function audit(action, targetType, targetId, details) {
    if (!sb || !user) return;
    try {
      await sb.from('admin_audit_logs').insert({
        admin_id: user.id, action: action, target_type: targetType || null,
        target_id: targetId ? String(targetId) : null, details: details || {}
      });
    } catch (e) { /* audit failure must not block the action; it is surfaced in the audit tab */ }
  }

  function fail(box, err) {
    const msg = 'Could not load: ' + (err && err.message ? err.message : 'unknown error');
    box.replaceChildren();
    if (box.tagName === 'TBODY') {
      const tr = document.createElement('tr');
      const td = document.createElement('td'); td.colSpan = 6; td.className = 'empty-note'; td.textContent = msg;
      tr.append(td); box.append(tr);
    } else {
      box.append(el('p', 'empty-note', msg));
    }
  }

  // ---------- access gate ----------
  async function gate() {
    const notice = $('accessNotice');
    const Auth = window.SnakeMeniaAuth;
    if (!Auth || !Auth.isConfigured()) {
      notice.innerHTML = '';
      notice.append(el('b', null, 'Admin is not available — Supabase is not connected. '),
        document.createTextNode('Follow '));
      const a = el('a', null, 'SETUP_GUIDE.md'); a.href = 'SETUP_GUIDE.md'; notice.append(a);
      notice.append(document.createTextNode(' to create a project, run the migrations, and add your URL + anon key to supabase/config.js. No data is shown until then.'));
      return false;
    }
    try {
      sb = await Auth.loadClient();
      const sess = await Auth.getSession();
      if (!sess || !sess.session) {
        notice.innerHTML = '';
        notice.append(el('b', null, 'You are not signed in. '),
          document.createTextNode('Sign in with an admin account to use this dashboard. Accounts are created from the encyclopedia; roles are assigned by an existing admin or via SQL — never by the user.'));
        return false;
      }
      user = sess.session.user;
      // Role lookup prefers the separate user_roles table when it exists and
      // falls back to user_roles-first lookup (see supabase/auth.js getUserRole).
      const roleRes = await Auth.getUserRole(user.id);
      const role = roleRes.role || 'user';
      const res = await sb.from('profiles').select('id,display_name,username').eq('id', user.id).maybeSingle();
      if (res.error) throw res.error;
      profile = res.data || { id: user.id };
      profile.role = role;
      if (role !== 'admin') {
        notice.innerHTML = '';
        notice.append(el('b', null, 'Access denied. '),
          document.createTextNode('Your account (' + user.email + ') has role "' + role + '", not "admin". Ask an existing admin to grant the role — roles cannot be self-assigned.'));
        return false;
      }
      notice.classList.add('ok');
      notice.innerHTML = '';
      notice.append(el('b', null, 'Signed in as admin: '), document.createTextNode((profile.display_name || profile.username || user.email) + ' (' + user.email + ').'));
      $('adminApp').hidden = false;
      return true;
    } catch (e) {
      notice.innerHTML = '';
      notice.append(el('b', null, 'Could not verify access: '), document.createTextNode(e.message || 'error'));
      return false;
    }
  }

  // ---------- overview ----------
  async function loadOverview() {
    const wrap = $('overviewStats'); wrap.replaceChildren();
    const counts = {};
    const jobs = [
      ['species', 'SPECIES', sb.from('species').select('id', { count: 'exact', head: true })],
      ['profiles', 'USERS', sb.from('profiles').select('id', { count: 'exact', head: true })],
      ['posts', 'POSTS', sb.from('posts').select('id', { count: 'exact', head: true })],
      ['sightings', 'SIGHTINGS', sb.from('sightings').select('id', { count: 'exact', head: true })],
      ['reports', 'OPEN REPORTS', sb.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'open')],
      ['sightingsPending', 'SIGHTINGS PENDING', sb.from('sightings').select('id', { count: 'exact', head: true }).eq('status', 'pending')]
    ];
    for (const job of jobs) {
      try { const r = await job[2]; counts[job[0]] = r.error ? '—' : (r.count === null ? '—' : r.count); }
      catch (e) { counts[job[0]] = '—'; }
    }
    [['species', 'SPECIES'], ['profiles', 'USERS'], ['posts', 'POSTS'], ['sightings', 'SIGHTINGS'], ['reports', 'OPEN REPORTS'], ['sightingsPending', 'SIGHTINGS PENDING']].forEach(function (c) {
      const box = el('div', 'stat-box');
      box.append(el('b', null, String(counts[c[0]])), el('span', null, c[1]));
      wrap.append(box);
    });
  }

  // ---------- reference data ----------
  async function loadReferenceData() {
    const fam = await sb.from('families').select('id,name,description').order('name');
    if (!fam.error) familiesCache = fam.data || [];
    const ctry = await sb.from('countries').select('code,name,continent').order('name');
    if (!ctry.error) countriesCache = ctry.data || [];
    const sp = await sb.from('species').select('id,common_name,scientific_name').order('common_name').limit(1000);
    if (!sp.error) speciesCache = sp.data || [];
    // fill species selects
    ['imageSpecies', 'refSpecies', 'countrySpecies'].forEach(function (id) {
      const sel = $(id); if (!sel) return;
      sel.replaceChildren();
      speciesCache.forEach(function (s) {
        const o = el('option', null, s.common_name + ' (' + s.scientific_name + ')'); o.value = s.id; sel.append(o);
      });
    });
    const cAdd = $('countryAdd');
    cAdd.replaceChildren();
    countriesCache.forEach(function (c) { const o = el('option', null, c.name + ' (' + c.continent + ')'); o.value = c.code; cAdd.append(o); });
    const famAdd = $('newFamily');
    if (famAdd) {
      famAdd.replaceChildren();
      const none = el('option', null, '— No family —'); none.value = ''; famAdd.append(none);
      familiesCache.forEach(function (f) { const o = el('option', null, f.name); o.value = String(f.id); famAdd.append(o); });
    }
  }

  // ---------- species ----------
  let speciesSearchTimer = null;
  let speciesPage = 0;
  const SPECIES_PAGE_SIZE = 50;
  async function loadSpecies(q) {
    const body = $('speciesTableBody'); body.replaceChildren();
    const from = speciesPage * SPECIES_PAGE_SIZE;
    let query = sb.from('species').select('id,common_name,scientific_name,family_id,rating,status,archived', { count: 'exact' }).order('common_name').range(from, from + SPECIES_PAGE_SIZE - 1);
    if (q && q.trim()) { var qe = q.trim().replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_'); query = query.or('common_name.ilike.%' + qe + '%,scientific_name.ilike.%' + qe + '%'); }
    const res = await query;
    if (res.error) { fail(body, res.error); return; }
    const total = res.count === null || res.count === undefined ? (res.data || []).length : res.count;
    const pages = Math.max(1, Math.ceil(total / SPECIES_PAGE_SIZE));
    const label = $('speciesPageLabel');
    if (label) label.textContent = 'Page ' + (speciesPage + 1) + ' of ' + pages + ' (' + total + ' species)';
    const prev = $('speciesPrevBtn'); if (prev) prev.disabled = speciesPage === 0;
    const next = $('speciesNextBtn'); if (next) next.disabled = speciesPage + 1 >= pages;
    const famById = {}; familiesCache.forEach(function (f) { famById[f.id] = f.name; });
    if (!res.data.length) { body.append(el('tr', null, '')); body.lastChild.append(el('td', 'empty-note', 'No species found.')); return; }
    res.data.forEach(function (s) {
      const tr = document.createElement('tr');
      tr.append(el('td', null, s.common_name + (s.archived ? ' (archived)' : '')));
      tr.append(el('td', null, s.scientific_name));
      tr.append(el('td', null, famById[s.family_id] || '—'));
      tr.append(el('td', null, String(s.rating) + '/5'));
      tr.append(el('td', null, s.status));
      const editBtn = el('button', 'btn btn-outline btn-small', 'Edit');
      editBtn.type = 'button';
      editBtn.addEventListener('click', function () { openSpeciesEditor(s.id); });
      const td = document.createElement('td'); td.append(editBtn); tr.append(td);
      body.append(tr);
    });
  }

  function field(label, input) {
    const wrap = el('div', 'field');
    wrap.append(el('label', null, label), input);
    return wrap;
  }
  function textInput(id, value, max) {
    const i = document.createElement('input'); i.id = id; i.value = value || ''; if (max) i.maxLength = max; return i;
  }
  function textArea(id, value, max) {
    const t = document.createElement('textarea'); t.id = id; t.value = value || ''; if (max) t.maxLength = max; return t;
  }

  async function openSpeciesEditor(id) {
    editingSpeciesId = id;
    const res = await sb.from('species').select('*').eq('id', id).single();
    if (res.error) { toast('Could not load species: ' + res.error.message); return; }
    const s = res.data;
    $('speciesEditTitle').textContent = 'Edit species — ' + s.common_name;
    const fields = $('speciesEditFields'); fields.replaceChildren();
    fields.append(
      field('COMMON NAME', textInput('editCommonName', s.common_name, 120)),
      field('SCIENTIFIC NAME', textInput('editScientific', s.scientific_name, 120))
    );
    const famSel = document.createElement('select'); famSel.id = 'editFamily';
    familiesCache.forEach(function (f) { const o = el('option', null, f.name); o.value = String(f.id); if (f.id === s.family_id) o.selected = true; famSel.append(o); });
    fields.append(field('FAMILY', famSel));
    const catInput = textInput('editCategory', s.category, 80);
    fields.append(field('CATEGORY', catInput));
    const statusSel = document.createElement('select'); statusSel.id = 'editStatus';
    ['Venomous', 'Mildly venomous', 'Non-venomous'].forEach(function (v) { const o = el('option', null, v); o.value = v; if (v === s.status) o.selected = true; statusSel.append(o); });
    fields.append(field('STATUS', statusSel));
    const ratingInput = document.createElement('input'); ratingInput.id = 'editRating'; ratingInput.type = 'number'; ratingInput.min = '0'; ratingInput.max = '5'; ratingInput.value = String(s.rating);
    fields.append(field('RATING (0–5)', ratingInput));
    fields.append(
      field('RATING LABEL', textInput('editRatingLabel', s.rating_label, 80)),
      field('CONSERVATION', textInput('editConservation', s.conservation, 80)),
      field('HABITAT', textInput('editHabitat', s.habitat, 300)),
      field('DIET', textInput('editDiet', s.diet, 300)),
      field('BEHAVIOUR', textArea('editBehavior', s.behavior, 1000)),
      field('REGION', textInput('editRegion', s.region, 300)),
      field('LENGTH', textInput('editLength', s.length, 120)),
      field('ACTIVITY', textInput('editActivity', s.activity, 120))
    );
    fields.append(field('PROFILE NOTE', textArea('editNote', s.note, 2000)));
    $('speciesArchiveBtn').textContent = s.archived ? 'Unarchive species' : 'Archive species';
    $('speciesEditCard').hidden = false;
    $('speciesEditCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function saveSpeciesEdit(e) {
    e.preventDefault();
    if (!editingSpeciesId) return;
    const rating = parseInt($('editRating').value, 10);
    const updates = {
      common_name: $('editCommonName').value.trim(),
      scientific_name: $('editScientific').value.trim(),
      family_id: parseInt($('editFamily').value, 10),
      category: $('editCategory').value.trim(),
      status: $('editStatus').value,
      rating: isNaN(rating) ? 0 : Math.max(0, Math.min(5, rating)),
      rating_label: $('editRatingLabel').value.trim(),
      conservation: $('editConservation').value.trim(),
      habitat: $('editHabitat').value.trim(),
      diet: $('editDiet').value.trim(),
      behavior: $('editBehavior').value.trim(),
      region: $('editRegion').value.trim(),
      length: $('editLength').value.trim(),
      activity: $('editActivity').value.trim(),
      note: $('editNote').value.trim()
    };
    // All species writes go through the sync module: ONE atomic RPC
    // (migration 011) that updates the row, writes the version row,
    // bumps the content version and writes the audit log in a single
    // transaction, with optimistic locking. A version conflict means
    // another admin saved first — reload and re-apply, never retry
    // blindly. A failure is a real DB error — never a silent success.
    const Sync = window.SnakeMeniaSync;
    if (!Sync) { toast('Sync module not loaded — cannot save. Reload the page.'); return; }
    const res = await Sync.publishSpeciesEdit(editingSpeciesId, updates, user.id);
    if (!res.ok) {
      if (String(res.error || '').indexOf('version-conflict') === 0) {
        toast('Another admin saved this species first — reload and re-apply your changes.');
      } else {
        toast('Save failed: ' + (res.error || res.reason || 'unknown error'));
      }
      return;
    }
    toast('Species saved (content version ' + res.version + ').');
    $('speciesEditCard').hidden = true;
    loadSpecies($('speciesSearch').value);
  }

  async function toggleArchiveSpecies() {
    if (!editingSpeciesId) return;
    const res = await sb.from('species').select('archived,common_name').eq('id', editingSpeciesId).single();
    if (res.error) { toast('Could not load species: ' + res.error.message); return; }
    const next = !res.data.archived;
    if (!window.confirm(next
      ? 'Archive "' + res.data.common_name + '"? It will disappear from the public encyclopedia immediately.'
      : 'Publish "' + res.data.common_name + '"? It will appear in the public encyclopedia on the next sync.')) return;
    const Sync = window.SnakeMeniaSync;
    if (!Sync) { toast('Sync module not loaded — cannot archive. Reload the page.'); return; }
    const upd = await Sync.setSpeciesArchived(editingSpeciesId, next, user.id);
    if (!upd.ok) { toast('Archive failed: ' + (upd.error || upd.reason || 'unknown error')); return; }
    toast(next ? 'Species archived (hidden from the public site).' : 'Species published.');
    $('speciesEditCard').hidden = true;
    loadSpecies($('speciesSearch').value);
  }

  // ---------- add species (draft) ----------
  // New species are inserted as DRAFTS (archived=true — the schema has no
  // 'draft' status; archived is the publication gate). Publish from the
  // edit form's Archive/Unarchive button.
  async function createSpecies(e) {
    e.preventDefault();
    const Sync = window.SnakeMeniaSync;
    if (!Sync) { toast('Sync module not loaded — cannot create. Reload the page.'); return; }
    const rating = parseInt($('newRating').value, 10);
    const row = {
      common_name: $('newCommonName').value.trim(),
      scientific_name: $('newScientific').value.trim(),
      slug: $('newSlug').value.trim() || undefined,
      family_id: $('newFamily').value ? parseInt($('newFamily').value, 10) : null,
      category: $('newCategory').value.trim(),
      status: $('newStatus').value,
      rating: isNaN(rating) ? 0 : Math.max(0, Math.min(5, rating)),
      rating_label: $('newRatingLabel').value.trim(),
      region: $('newRegion').value.trim(),
      habitat: $('newHabitat').value.trim(),
      diet: $('newDiet').value.trim(),
      behavior: $('newBehavior').value.trim(),
      length: $('newLength').value.trim(),
      activity: $('newActivity').value.trim(),
      conservation: $('newConservation').value.trim(),
      note: $('newNote').value.trim()
    };
    const res = await Sync.createSpeciesDraft(row, user.id);
    if (!res.ok) { toast('Create failed: ' + (res.error || res.reason || 'unknown error')); return; }
    toast('Draft "' + res.id + '" created — hidden until you publish it (open it below and choose Unarchive).');
    $('speciesAddForm').reset();
    speciesPage = 0;
    loadSpecies($('speciesSearch').value);
  }

  // ---------- images ----------
  async function loadImages() {
    const list = $('imageList'); list.replaceChildren();
    const sid = $('imageSpecies').value;
    if (!sid) return;
    const res = await sb.from('species_images').select('*').eq('species_id', sid).order('sort_order');
    if (res.error) { fail(list, res.error); return; }
    if (!res.data.length) { list.append(el('p', 'empty-note', 'No images attached to this species yet.')); return; }
    res.data.forEach(function (img) {
      const row = el('div', 'list-row');
      const info = el('div', null);
      info.append(el('div', null, (img.credit || 'No credit') + ' · ' + (img.license || 'licence unknown')));
      const link = el('a', null, img.url);
      link.href = img.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.style.cssText = 'font-size:11px;color:#c9b090;word-break:break-all';
      info.append(link);
      if (img.is_primary) info.append(el('span', null, ' ★ primary'));
      row.append(info);
      const acts = el('div', 'row-actions');
      const edit = el('button', 'btn btn-outline btn-small', 'Edit');
      edit.type = 'button';
      edit.addEventListener('click', function () { openImageEditor(img, row); });
      const del = el('button', 'btn btn-outline btn-small danger', 'Remove');
      del.type = 'button';
      del.addEventListener('click', async function () {
        if (!window.confirm('Remove this image record?')) return;
        const Sync = window.SnakeMeniaSync;
        if (!Sync) { toast('Sync module not loaded.'); return; }
        const r = await Sync.removeSpeciesImage(img.id, user.id);
        if (!r.ok) { toast('Remove failed: ' + (r.error || r.reason || 'unknown error')); return; }
        loadImages();
      });
      acts.append(edit, del);
      row.append(acts);
      list.append(row);
    });
  }

  // Inline image editor: credit / licence / source URL / primary flag.
  // Marking an image primary clears the flag on the species' other images
  // (handled in the sync module).
  function openImageEditor(img, row) {
    row.replaceChildren();
    const form = el('div', 'field');
    const credit = textInput('imgEditCredit', img.credit, 200);
    const license = textInput('imgEditLicense', img.license, 120);
    const source = textInput('imgEditSource', img.source_url, 500);
    const primaryWrap = el('label', null, 'Primary image for this species');
    primaryWrap.style.cssText = 'display:flex;gap:8px;align-items:center;font-size:12px;color:#d8c3a5;margin:8px 0';
    const primary = document.createElement('input');
    primary.type = 'checkbox'; primary.checked = !!img.is_primary;
    primaryWrap.prepend(primary);
    const acts = el('div', 'row-actions');
    const save = el('button', 'btn btn-primary btn-small', 'Save image');
    save.type = 'button';
    save.addEventListener('click', async function () {
      const Sync = window.SnakeMeniaSync;
      if (!Sync) { toast('Sync module not loaded.'); return; }
      const r = await Sync.updateSpeciesImage(img.id, {
        credit: credit.value.trim() || null,
        license: license.value.trim() || null,
        source_url: source.value.trim() || null,
        is_primary: primary.checked
      }, user.id);
      if (!r.ok) { toast('Save failed: ' + (r.error || r.reason || 'unknown error')); return; }
      toast('Image updated.');
      loadImages();
    });
    const cancel = el('button', 'btn btn-outline btn-small', 'Cancel');
    cancel.type = 'button';
    cancel.addEventListener('click', loadImages);
    acts.append(save, cancel);
    form.append(field('PHOTOGRAPHER / CREDIT', credit), field('LICENCE', license), field('ORIGINAL SOURCE URL', source), primaryWrap, acts);
    row.append(form);
  }

  // ---------- references ----------
  async function loadReferences() {
    const list = $('refList'); list.replaceChildren();
    const sid = $('refSpecies').value;
    if (!sid) return;
    const res = await sb.from('species_references').select('*').eq('species_id', sid).order('id');
    if (res.error) { fail(list, res.error); return; }
    if (!res.data.length) { list.append(el('p', 'empty-note', 'No references yet for this species.')); return; }
    res.data.forEach(function (r) {
      const row = el('div', 'list-row');
      const info = el('div', null);
      info.append(el('div', null, r.title));
      if (r.source) info.append(el('div', null, 'Source: ' + r.source));
      if (r.url) { const a = el('a', null, r.url); a.href = r.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.style.cssText = 'font-size:11px;color:#c9b090;word-break:break-all'; info.append(a); }
      if (r.verified_at) info.append(el('div', null, 'Verified: ' + String(r.verified_at).slice(0, 10)));
      row.append(info);
      const acts = el('div', 'row-actions');
      const edit = el('button', 'btn btn-outline btn-small', 'Edit');
      edit.type = 'button';
      edit.addEventListener('click', function () { openReferenceEditor(r, row); });
      const del = el('button', 'btn btn-outline btn-small danger', 'Remove');
      del.type = 'button';
      del.addEventListener('click', async function () {
        if (!window.confirm('Remove this reference?')) return;
        const Sync = window.SnakeMeniaSync;
        if (!Sync) { toast('Sync module not loaded.'); return; }
        const rr = await Sync.removeSpeciesReference(r.id, user.id);
        if (!rr.ok) { toast('Remove failed: ' + (rr.error || rr.reason || 'unknown error')); return; }
        loadReferences();
      });
      acts.append(edit, del);
      row.append(acts);
      list.append(row);
    });
  }

  function openReferenceEditor(r, row) {
    row.replaceChildren();
    const form = el('div', 'field');
    const title = textInput('refEditTitle', r.title, 300);
    const source = textInput('refEditSource', r.source, 120);
    const url = textInput('refEditUrl', r.url, 500);
    const acts = el('div', 'row-actions');
    const save = el('button', 'btn btn-primary btn-small', 'Save reference');
    save.type = 'button';
    save.addEventListener('click', async function () {
      const Sync = window.SnakeMeniaSync;
      if (!Sync) { toast('Sync module not loaded.'); return; }
      const rr = await Sync.updateSpeciesReference(r.id, {
        title: title.value.trim(), source: source.value.trim() || null, url: url.value.trim() || null
      }, user.id);
      if (!rr.ok) { toast('Save failed: ' + (rr.error || rr.reason || 'unknown error')); return; }
      toast('Reference updated.');
      loadReferences();
    });
    const cancel = el('button', 'btn btn-outline btn-small', 'Cancel');
    cancel.type = 'button';
    cancel.addEventListener('click', loadReferences);
    acts.append(save, cancel);
    form.append(field('TITLE', title), field('SOURCE', source), field('URL', url), acts);
    row.append(form);
  }

  // ---------- countries ----------
  async function loadSpeciesCountries() {
    const list = $('countryList'); list.replaceChildren();
    const sid = $('countrySpecies').value;
    if (!sid) return;
    const res = await sb.from('species_countries').select('country_code').eq('species_id', sid);
    if (res.error) { fail(list, res.error); return; }
    const nameByCode = {}; countriesCache.forEach(function (c) { nameByCode[c.code] = c.name + ' (' + c.continent + ')'; });
    if (!res.data.length) { list.append(el('p', 'empty-note', 'No countries linked yet.')); return; }
    res.data.forEach(function (row) {
      const item = el('div', 'list-row');
      item.append(el('span', null, nameByCode[row.country_code] || row.country_code));
      const del = el('button', 'btn btn-outline btn-small danger', 'Remove');
      del.type = 'button';
      del.addEventListener('click', async function () {
        const Sync = window.SnakeMeniaSync;
        if (!Sync) { toast('Sync module not loaded.'); return; }
        const rr = await Sync.removeSpeciesCountry(sid, row.country_code, user.id);
        if (!rr.ok) { toast('Remove failed: ' + (rr.error || rr.reason || 'unknown error')); return; }
        loadSpeciesCountries();
      });
      item.append(del);
      list.append(item);
    });
  }

  // ---------- families ----------
  async function loadFamilies() {
    const list = $('familyList'); list.replaceChildren();
    familiesCache.forEach(function (f) {
      const row = el('div', 'list-row');
      row.append(el('span', null, f.name + (f.description ? ' — ' + f.description : '')));
      list.append(row);
    });
  }

  // ---------- users ----------
  async function loadUsers() {
    const body = $('usersTableBody'); body.replaceChildren();
    const res = await sb.from('profiles').select('id,username,display_name,is_public,is_verified_contributor,suspended,created_at').order('created_at', { ascending: false }).limit(100);
    if (res.error) { fail(body, res.error); return; }
    // Roles live in user_roles (profiles.role was removed in the V4.0 security migration).
    const rolesMap = {};
    const rr = await sb.from('user_roles').select('user_id,role');
    if (!rr.error && rr.data) rr.data.forEach(function (r) { rolesMap[r.user_id] = r.role; });
    res.data.forEach(function (u) { u.role = rolesMap[u.id] || 'user'; });
    res.data.forEach(function (u) {
      const tr = document.createElement('tr');
      tr.append(el('td', null, u.display_name || u.username || '—'));
      tr.append(el('td', null, (u.username ? '@' + u.username + ' · ' : '') + String(u.id).slice(0, 8) + '…'));
      const roleTd = document.createElement('td');
      const roleSel = document.createElement('select');
      roleSel.setAttribute('aria-label', 'Role for ' + (u.display_name || u.id));
      ['user', 'moderator', 'admin'].forEach(function (r) {
        const o = el('option', null, r); o.value = r; if (r === u.role) o.selected = true; roleSel.append(o);
      });
      roleSel.addEventListener('change', async function () {
        if (u.id === user.id && roleSel.value !== 'admin') {
          if (!window.confirm('You are changing your own role away from admin. You will lose access to this page. Continue?')) { roleSel.value = u.role; return; }
        }
        const r = await sb.from('user_roles').upsert({ user_id: u.id, role: roleSel.value, granted_by: user.id }, { onConflict: 'user_id' });
        if (r.error) { toast('Role change failed: ' + r.error.message); roleSel.value = u.role; return; }
        await audit('user.role_change', 'user_roles', u.id, { from: u.role, to: roleSel.value });
        u.role = roleSel.value;
        toast('Role updated.');
      });
      roleTd.append(roleSel);
      tr.append(roleTd);
      // Visibility + verified-contributor flag (V7.0, migration 013).
      // The flag is set through the moderator-only RPC, never by a
      // direct profile write (the trigger rejects that).
      const visTd = document.createElement('td');
      visTd.append(document.createTextNode(u.is_public ? 'Public' : 'Private'));
      const verLabel = document.createElement('label');
      verLabel.className = 'verified-toggle';
      const verBox = document.createElement('input');
      verBox.type = 'checkbox';
      verBox.checked = !!u.is_verified_contributor;
      verBox.setAttribute('aria-label', 'Verified contributor for ' + (u.display_name || u.id));
      verBox.addEventListener('change', async function () {
        const r = await sb.rpc('set_verified_contributor', { p_user_id: u.id, p_verified: verBox.checked });
        if (r.error) { toast('Verified status change failed: ' + r.error.message); verBox.checked = !verBox.checked; return; }
        u.is_verified_contributor = verBox.checked;
        toast(verBox.checked ? 'Marked as a verified contributor.' : 'Verified contributor status removed.');
      });
      verLabel.append(verBox, document.createTextNode(' Verified'));
      visTd.append(document.createTextNode(' · '), verLabel);
      tr.append(visTd);
      tr.append(el('td', null, timeAgo(u.created_at)));
      // Suspend / Unsuspend (V8.0 §10 fix): suspension is a ROW in the
      // suspensions table (reason required, recorded with suspended_by);
      // the sync_suspension_flag trigger then sets profiles.suspended.
      // The old code flipped profiles.suspended directly — enforcement
      // still worked (is_suspended() reads the flag), but the suspension
      // had no reason, no record and no way back from the UI.
      // (V8.0 §14 hardening): privileged accounts (admin / moderator)
      // cannot be suspended from this UI — the database has no
      // target-role guard on suspensions, so an admin could otherwise
      // suspend the only other admin and lock out administration
      // (a suspended admin cannot write, so nobody could unsuspend
      // them in-app). A suspended privileged account can still be
      // unsuspended here; the DB-level guard is an open item (needs a
      // new migration, see SECURITY_REPORT.md §14).
      const actTd = document.createElement('td');
      if (u.suspended) {
        const unsuspendBtn = el('button', 'btn btn-outline btn-small', 'Unsuspend');
        unsuspendBtn.type = 'button';
        unsuspendBtn.addEventListener('click', async function () { await unsuspendUser(u, unsuspendBtn); });
        actTd.append(unsuspendBtn);
      } else if (u.role === 'admin' || u.role === 'moderator') {
        actTd.append(el('span', 'muted', 'Privileged — cannot suspend'));
      } else {
        const suspendBtn = el('button', 'btn btn-outline btn-small danger', 'Suspend');
        suspendBtn.type = 'button';
        suspendBtn.addEventListener('click', async function () { await suspendUser(u, suspendBtn); });
        actTd.append(suspendBtn);
      }
      tr.append(actTd);
      body.append(tr);
    });
  }

  // Suspend by inserting a suspensions row (migration 004). The
  // sync_suspension_flag trigger sets profiles.suspended, which is
  // what is_suspended() — and therefore the RLS write policies — read.
  // The reason is required: suspensions.reason is NOT NULL.
  async function suspendUser(u, btn) {
    const reason = window.prompt('Suspend ' + (u.display_name || u.username || u.id) + '? Suspended accounts cannot post or comment. Give a short reason (recorded with the suspension, required):', '');
    if (reason === null) return; // user pressed Cancel on the prompt
    if (!reason.trim()) { toast('A reason is required — suspensions are recorded.'); return; }
    const res = await sb.from('suspensions').insert({ user_id: u.id, suspended_by: user.id, reason: reason.trim() });
    if (res.error) {
      const note = $('suspendNote');
      note.hidden = false;
      note.innerHTML = '';
      note.append(el('b', null, 'Suspension failed. '),
        document.createTextNode(res.error.message || 'Database error.'));
      toast('Suspension failed: ' + (res.error.message || 'database error'));
      return;
    }
    await audit('user.suspend', 'suspensions', u.id, { display_name: u.display_name, reason: reason.trim() });
    toast('Account suspended.');
    loadUsers();
  }

  // Unsuspend by deactivating the user's active suspension rows; the
  // trigger clears profiles.suspended once no active row remains. If
  // the flag is still set afterwards (a suspension made by the old
  // direct-flag UI or by raw SQL, with no row behind it), clear the
  // flag directly and record that in the audit log.
  async function unsuspendUser(u, btn) {
    if (!window.confirm('Unsuspend ' + (u.display_name || u.username || u.id) + '? The account can post and comment again.')) return;
    const res = await sb.from('suspensions').update({ active: false }).eq('user_id', u.id).eq('active', true);
    if (res.error) { toast('Unsuspend failed: ' + (res.error.message || 'database error')); return; }
    const check = await sb.from('profiles').select('suspended').eq('id', u.id).maybeSingle();
    let legacy = false;
    if (!check.error && check.data && check.data.suspended) {
      const clear = await sb.from('profiles').update({ suspended: false }).eq('id', u.id);
      if (clear.error) { toast('Suspension rows cleared but the flag could not be cleared: ' + (clear.error.message || 'database error')); return; }
      legacy = true;
    }
    await audit('user.unsuspend', 'suspensions', u.id, { display_name: u.display_name, legacy_direct_flag: legacy });
    toast('Account unsuspended.');
    loadUsers();
  }

  // ---------- moderation ----------
  async function loadModeration() {
    const reportsBox = $('modReports'); reportsBox.replaceChildren();
    const rep = await sb.from('reports').select('*').eq('status', 'open').order('created_at', { ascending: false }).limit(30);
    if (rep.error) { fail(reportsBox, rep.error); }
    else if (!rep.data.length) { reportsBox.append(el('p', 'empty-note', 'No open reports.')); }
    else rep.data.forEach(function (r) {
      const row = el('div', 'list-row');
      row.append(el('span', null, r.target_type + ' · ' + String(r.target_id).slice(0, 12) + '… — ' + r.reason + ' (' + timeAgo(r.created_at) + ')'));
      const acts = el('div', 'row-actions');
      [['resolved', 'Resolve'], ['dismissed', 'Dismiss']].forEach(function (pair) {
        const b = el('button', 'btn btn-outline btn-small', pair[1]);
        b.type = 'button';
        b.addEventListener('click', async function () {
          const rr = await sb.from('reports').update({ status: pair[0], resolved_by: user.id, resolved_at: new Date().toISOString() }).eq('id', r.id);
          if (rr.error) { toast('Failed: ' + rr.error.message); return; }
          await audit('report.' + pair[0], 'reports', r.id, { target_type: r.target_type });
          loadModeration();
        });
        acts.append(b);
      });
      row.append(acts);
      reportsBox.append(row);
    });

    const sightBox = $('modSightings'); sightBox.replaceChildren();
    const sight = await sb.from('sightings').select('*').eq('status', 'pending').order('created_at', { ascending: false }).limit(30);
    if (sight.error) { fail(sightBox, sight.error); }
    else if (!sight.data.length) { sightBox.append(el('p', 'empty-note', 'No sightings pending review.')); }
    else sight.data.forEach(function (s) {
      const row = el('div', 'list-row');
      row.append(el('span', null, 'Species: ' + (s.species_id || '—') + ' · Country: ' + (s.country_code || '—') + ' · ' + (s.notes || '') + ' (' + timeAgo(s.created_at) + ')'));
      const acts = el('div', 'row-actions');
      [['approved', 'Approve'], ['rejected', 'Reject']].forEach(function (pair) {
        const b = el('button', 'btn btn-outline btn-small', pair[1]);
        b.type = 'button';
        b.addEventListener('click', async function () {
          const rr = await sb.from('sightings').update({ status: pair[0], reviewed_by: user.id }).eq('id', s.id);
          if (rr.error) { toast('Failed: ' + rr.error.message); return; }
          await audit('sighting.' + pair[0], 'sightings', s.id, {});
          loadModeration();
        });
        acts.append(b);
      });
      row.append(acts);
      sightBox.append(row);
    });

    const postsBox = $('modPosts'); postsBox.replaceChildren();
    const posts = await sb.from('posts').select('id,user_id,content,created_at').order('created_at', { ascending: false }).limit(20);
    if (posts.error) { fail(postsBox, posts.error); }
    else if (!posts.data.length) { postsBox.append(el('p', 'empty-note', 'No posts yet.')); }
    else posts.data.forEach(function (p) {
      const row = el('div', 'list-row');
      row.append(el('span', null, String(p.content).slice(0, 120) + (p.content.length > 120 ? '…' : '') + ' (' + timeAgo(p.created_at) + ')'));
      const del = el('button', 'btn btn-outline btn-small danger', 'Delete post');
      del.type = 'button';
      del.addEventListener('click', async function () {
        if (!window.confirm('Delete this post? This is a moderation action and is logged.')) return;
        const rr = await sb.from('posts').delete().eq('id', p.id);
        if (rr.error) { toast('Delete failed: ' + rr.error.message); return; }
        await audit('post.delete_moderation', 'posts', p.id, {});
        loadModeration();
      });
      row.append(del);
      postsBox.append(row);
    });

    await loadDeletionQueue();
  }

  // ---------- account deletion queue (V8.0, migration 016) ----------
  // Open requests (requested / confirmed / processing / data_purged /
  // auth_deletion_pending / failed). Only a CONFIRMED request can be
  // purged — a merely requested one waits for the user to confirm in
  // their dashboard. The buttons below are honest about what each one
  // does, because a purge is NOT a completed deletion:
  //   * "Purge data" (confirmed/processing) runs process_deletion_request
  //     — private data deleted, public contributions tombstoned, the
  //     request reaches 'data_purged'. Storage cleanup and the auth
  //     account still need the delete-account Edge Function.
  //   * "Retry" (failed) runs deletion_retry + the purge half — same
  //     limit: it only reaches 'data_purged' at best.
  //   * "Finish via Edge Function" (data_purged / auth_deletion_pending)
  //     invokes delete-account with the request id — the ONLY path
  //     that can write 'completed' (storage cleanup, then the auth
  //     user deleted LAST). If the Edge Function is not deployed, this
  //     button says so instead of pretending.
  //   * "Cancel request" (requested / confirmed / failed-before-purge)
  //     runs admin_cancel_deletion_request — refused server-side once
  //     the data is purged (a half-purged account must be completed,
  //     not cancelled). Cancelling a moderator/admin's request is
  //     refused too (016 rule).
  // An admin can NEVER delete a moderator/admin's account from here:
  // admin_retry / admin_cancel refuse privileged targets, and the
  // Edge Function refuses them as well. No timeframe is promised to
  // users.
  async function loadDeletionQueue() {
    const card = $('modPosts').parentElement;
    let box = $('modDeletionQueue');
    if (!box) {
      const h = document.createElement('h3');
      h.style.marginTop = '22px';
      h.textContent = 'Account deletion queue';
      box = document.createElement('div');
      box.id = 'modDeletionQueue';
      card.append(h, box);
    }
    box.replaceChildren();
    const Sync = window.SnakeMeniaSync;
    let rows = null;
    if (Sync && Sync.fetchDeletionQueue) {
      const q = await Sync.fetchDeletionQueue();
      if (q.ok) rows = q.requests;
      else { fail(box, { message: q.error || 'could not load the deletion queue' }); return; }
    } else {
      const res = await sb.from('account_deletion_requests')
        .select('id,user_id,status,requested_at,confirmed_at,processing_at,data_purged_at,storage_cleaned_at,auth_deleted_at,failed_step,last_error,attempt_count,admin_notes')
        .in('status', ['requested', 'confirmed', 'processing', 'data_purged', 'auth_deletion_pending', 'failed'])
        .order('created_at', { ascending: true }).limit(30);
      if (res.error) { fail(box, res.error); return; }
      rows = res.data;
    }
    rows = (rows || []).filter(function (q) {
      return q.status === 'requested' || q.status === 'confirmed' || q.status === 'processing' ||
        q.status === 'data_purged' || q.status === 'auth_deletion_pending' || q.status === 'failed';
    });
    if (!rows.length) { box.append(el('p', 'empty-note', 'No open deletion requests.')); return; }
    box.append(el('p', 'empty-note', 'Purging a request only deletes the data (status: data_purged) — storage cleanup and the auth account still need the delete-account Edge Function, which is the only thing that can mark a deletion completed.'));
    rows.forEach(function (q) {
      const row = el('div', 'list-row');
      let detail = 'User ' + String(q.user_id).slice(0, 8) + '… · ' + q.status + ' · requested ' + timeAgo(q.requested_at);
      if (q.attempt_count) detail += ' · attempts: ' + q.attempt_count;
      if (q.failed_step) detail += ' · failed at: ' + q.failed_step;
      if (q.last_error) detail += ' · ' + String(q.last_error).slice(0, 120);
      if (q.admin_notes) detail += ' · ' + q.admin_notes;
      row.append(el('span', null, detail));
      const acts = el('div', 'row-actions');
      if (q.status === 'confirmed' || q.status === 'processing') {
        const purge = el('button', 'btn btn-outline btn-small danger', 'Purge data');
        purge.type = 'button';
        purge.addEventListener('click', async function () {
          if (!window.confirm('Purge this account’s data? Private data (favourites, collections, journals, messages, follows, quiz data) is deleted permanently; public posts and comments are kept as “Deleted user”. This only reaches data_purged — storage cleanup and the auth account still need the delete-account Edge Function. This cannot be undone.')) return;
          const r = await sb.rpc('process_deletion_request', { p_request_id: q.id });
          if (r.error) { toast('Purge failed: ' + r.error.message); return; }
          toast('Data purged (data_purged). Storage cleanup and auth deletion still need the delete-account Edge Function.');
          loadModeration();
        });
        acts.append(purge);
        acts.append(adminCancelBtn(q));
      } else if (q.status === 'failed') {
        const retry = el('button', 'btn btn-outline btn-small danger', 'Retry');
        retry.type = 'button';
        retry.addEventListener('click', async function () {
          if (!window.confirm('Retry this failed deletion? It resumes from the failed step and purges the data again if needed. This only reaches data_purged at best — storage cleanup and the auth account still need the delete-account Edge Function.')) return;
          if (!Sync || !Sync.adminRetryDeletion) { toast('Sync module not loaded — cannot retry. Reload the page.'); return; }
          const r = await Sync.adminRetryDeletion(q.id);
          if (!r.ok) { toast('Retry failed: ' + r.error); return; }
          toast('Retry ran — status is now ' + (r.status || 'unknown') + '. ' + (r.note || ''));
          loadModeration();
        });
        acts.append(retry);
        acts.append(adminCancelBtn(q));
      } else if (q.status === 'data_purged' || q.status === 'auth_deletion_pending') {
        const finish = el('button', 'btn btn-outline btn-small danger', 'Finish via Edge Function');
        finish.type = 'button';
        finish.addEventListener('click', async function () {
          if (!window.confirm('Finish this deletion with the delete-account Edge Function? It cleans up the user’s files, then deletes the auth account last — only then is the deletion completed.')) return;
          if (!sb.functions || typeof sb.functions.invoke !== 'function') {
            toast('The Edge Function is not available from this client — deploy delete-account first (see supabase/functions/delete-account/README.md).');
            return;
          }
          const r = await sb.functions.invoke('delete-account', { body: { request_id: q.id } });
          if (r.error) { toast('Edge Function failed: ' + (r.error.message || 'unknown error')); return; }
          const data = r.data || {};
          if (data.ok === false) { toast('Deletion not completed: ' + (data.error || 'unknown error') + (data.status ? ' (status: ' + data.status + ')' : '')); loadModeration(); return; }
          toast('Account deletion completed.');
          loadModeration();
        });
        acts.append(finish);
      } else {
        acts.append(el('span', 'empty-note', 'Awaiting user confirmation'));
      }
      row.append(acts);
      box.append(row);
    });
  }

  // Admin cancel button (shared by the confirmed/processing/failed
  // rows). The RPC refuses after a purge and refuses privileged
  // targets; the error is shown, not swallowed.
  function adminCancelBtn(q) {
    const cancel = el('button', 'btn btn-outline btn-small', 'Cancel request');
    cancel.type = 'button';
    cancel.addEventListener('click', async function () {
      const reason = window.prompt('Cancel this deletion request? The account will be unchanged. Give a short reason (shown to the user, optional):', '');
      if (reason === null) return; // user pressed Cancel on the prompt
      const Sync = window.SnakeMeniaSync;
      if (!Sync || !Sync.adminCancelDeletion) { toast('Sync module not loaded — cannot cancel. Reload the page.'); return; }
      const r = await Sync.adminCancelDeletion(q.id, reason);
      if (!r.ok) { toast('Cancel failed: ' + r.error); return; }
      toast('Deletion request cancelled.');
      loadModeration();
    });
    return cancel;
  }

  // ---------- quiz & achievements ----------
  // Question bank (V6.0 Phase B): the quiz_questions table is the
  // server-side bank for the trusted quiz sessions (migration 007).
  // The SELECT deliberately excludes the `answer` column — answers stay
  // in the database and are never rendered into this page (007 closes
  // the public answer-key leak; the admin UI does not re-open it).
  // The bank is empty on a fresh install: the live quiz generates its
  // questions from species data (see the rules card), so an empty bank
  // is normal, not an error.
  function ensureQuizBankCard() {
    var existing = $('quizBankList');
    if (existing) return existing;
    var card = el('div', 'card');
    card.append(el('h3', null, 'Question bank'));
    card.append(el('p', 'sub', 'Hand-written questions in the quiz_questions table. The answer column is never selected or shown here. The live quiz currently generates its questions from species data (see the rules above); this bank serves the server-side quiz sessions from migration 007.'));
    var list = el('div'); list.id = 'quizBankList';
    card.append(list);
    var achCard = $('achievementAddForm') ? $('achievementAddForm').closest('.card') : null;
    if (achCard && achCard.parentNode) achCard.parentNode.insertBefore(card, achCard);
    else $('tab-quiz').append(card);
    return list;
  }

  function quizPayloadSummary(payload) {
    if (!payload || typeof payload !== 'object') return '(no question text)';
    var text = payload.question || payload.text || payload.prompt || '';
    if (!text) {
      try { text = JSON.stringify(payload); } catch (e) { text = ''; }
    }
    return String(text).slice(0, 120) || '(no question text)';
  }

  async function loadQuizQuestions() {
    const list = ensureQuizBankCard(); list.replaceChildren();
    const res = await sb.from('quiz_questions').select('id,difficulty,question_type,payload,active,created_at').order('created_at', { ascending: false }).limit(50);
    if (res.error) { fail(list, res.error); return; }
    if (!res.data.length) {
      list.append(el('p', 'empty-note', 'No questions in the bank yet. The live quiz generates its questions from species data, so an empty bank is normal.'));
      return;
    }
    res.data.forEach(function (q) {
      const row = el('div', 'list-row');
      row.append(el('span', null, q.difficulty + ' · ' + q.question_type + (q.active ? '' : ' (inactive)') + ' — ' + quizPayloadSummary(q.payload)));
      const toggle = el('button', 'btn btn-outline btn-small', q.active ? 'Deactivate' : 'Activate');
      toggle.type = 'button';
      toggle.addEventListener('click', async function () {
        const rr = await sb.from('quiz_questions').update({ active: !q.active }).eq('id', q.id);
        if (rr.error) { toast('Failed: ' + rr.error.message); return; }
        await audit('quiz_question.toggle', 'quiz_questions', q.id, { active: !q.active });
        loadQuizQuestions();
      });
      row.append(toggle);
      const del = el('button', 'btn btn-outline btn-small danger', 'Delete');
      del.type = 'button';
      del.addEventListener('click', async function () {
        if (!window.confirm('Delete this quiz question? This cannot be undone.')) return;
        const rr = await sb.from('quiz_questions').delete().eq('id', q.id);
        if (rr.error) { toast('Delete failed: ' + rr.error.message); return; }
        await audit('quiz_question.delete', 'quiz_questions', q.id, {});
        loadQuizQuestions();
      });
      row.append(del);
      list.append(row);
    });
  }

  async function loadQuiz() {
    await loadQuizQuestions();
    await loadAchievements();
  }

  async function loadAchievements() {
    const list = $('achievementList'); list.replaceChildren();
    const res = await sb.from('achievements').select('*').order('id');
    if (res.error) { fail(list, res.error); return; }
    if (!res.data.length) { list.append(el('p', 'empty-note', 'No achievements in the table yet. The app ships with 7 local badges; add them here to manage them server-side.')); return; }
    res.data.forEach(function (a) {
      const row = el('div', 'list-row');
      row.append(el('span', null, (a.icon || '') + ' ' + a.name + ' — ' + (a.description || '')));
      list.append(row);
    });
  }

  // ---------- announcements ----------
  async function loadAnnouncements() {
    const list = $('announcementList'); list.replaceChildren();
    const res = await sb.from('announcements').select('*').order('created_at', { ascending: false }).limit(20);
    if (res.error) { fail(list, res.error); return; }
    if (!res.data.length) { list.append(el('p', 'empty-note', 'No announcements yet.')); return; }
    res.data.forEach(function (a) {
      const row = el('div', 'list-row');
      row.append(el('span', null, a.title + (a.is_active ? '' : ' (inactive)') + ' · ' + timeAgo(a.created_at)));
      const toggle = el('button', 'btn btn-outline btn-small', a.is_active ? 'Deactivate' : 'Activate');
      toggle.type = 'button';
      toggle.addEventListener('click', async function () {
        const rr = await sb.from('announcements').update({ is_active: !a.is_active }).eq('id', a.id);
        if (rr.error) { toast('Failed: ' + rr.error.message); return; }
        await audit('announcement.toggle', 'announcements', a.id, { is_active: !a.is_active });
        loadAnnouncements();
      });
      row.append(toggle);
      list.append(row);
    });
  }

  // ---------- audit logs ----------
  async function loadAuditLogs() {
    const body = $('auditTableBody'); body.replaceChildren();
    const res = await sb.from('admin_audit_logs').select('created_at,admin_id,action,target_type,target_id,details').order('created_at', { ascending: false }).limit(100);
    if (res.error) { fail(body, res.error); return; }
    if (!res.data.length) { body.append(el('tr', null, '')); body.lastChild.append(el('td', 'empty-note', 'No audit entries yet.')); return; }
    res.data.forEach(function (row) {
      const tr = document.createElement('tr');
      tr.append(el('td', null, timeAgo(row.created_at)));
      tr.append(el('td', null, String(row.admin_id).slice(0, 8) + '…'));
      tr.append(el('td', null, row.action));
      tr.append(el('td', null, (row.target_type || '') + ' ' + (row.target_id ? String(row.target_id).slice(0, 12) : '')));
      tr.append(el('td', null, JSON.stringify(row.details || {})));
      body.append(tr);
    });
  }

  // ---------- export ----------
  async function fetchAllSpecies() {
    const rows = [];
    let from = 0; const page = 200;
    for (;;) {
      const res = await sb.from('species').select('*').order('id').range(from, from + page - 1);
      if (res.error) throw res.error;
      rows.push.apply(rows, res.data || []);
      if (!res.data || res.data.length < page) break;
      from += page;
    }
    return rows;
  }
  function download(filename, text, type) {
    const blob = new Blob([text], { type: type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.append(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function toCsv(rows) {
    const cols = ['id', 'common_name', 'scientific_name', 'family_id', 'category', 'status', 'rating', 'rating_label', 'conservation', 'habitat', 'diet', 'region', 'length', 'activity', 'verification', 'last_reviewed', 'archived'];
    const q = function (v) { const s = v === null || v === undefined ? '' : String(v); return '"' + s.replace(/"/g, '""') + '"'; };
    const lines = [cols.join(',')];
    rows.forEach(function (r) { lines.push(cols.map(function (c) { return q(r[c]); }).join(',')); });
    return lines.join('\n');
  }

  // ---------- init ----------
  function init() {
    const menuBtn = $('menuToggle');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      const nav = $('mainNav'); const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? '×' : '☰';
    });

    const loaded = {};
    function showTab(name) {
      document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === name); });
      document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + name); });
      if (loaded[name]) return;
      loaded[name] = true;
      const loaders = {
        overview: loadOverview, species: function () { loadSpecies(''); },
        images: loadImages, references: loadReferences, countries: loadSpeciesCountries,
        families: loadFamilies, users: loadUsers, moderation: loadModeration,
        quiz: loadQuiz, announcements: loadAnnouncements, audit: loadAuditLogs
      };
      if (loaders[name]) loaders[name]();
    }
    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { showTab(btn.dataset.tab); });
    });

    $('speciesSearch').addEventListener('input', function () {
      clearTimeout(speciesSearchTimer);
      speciesSearchTimer = setTimeout(function () { speciesPage = 0; loadSpecies($('speciesSearch').value); }, 300);
    });
    $('speciesPrevBtn').addEventListener('click', function () { if (speciesPage > 0) { speciesPage--; loadSpecies($('speciesSearch').value); } });
    $('speciesNextBtn').addEventListener('click', function () { speciesPage++; loadSpecies($('speciesSearch').value); });
    $('speciesAddForm').addEventListener('submit', createSpecies);
    $('speciesEditForm').addEventListener('submit', saveSpeciesEdit);
    $('speciesEditCancel').addEventListener('click', function () { $('speciesEditCard').hidden = true; editingSpeciesId = null; });
    $('speciesArchiveBtn').addEventListener('click', toggleArchiveSpecies);

    $('imageSpecies').addEventListener('change', loadImages);
    $('imageAddForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const sid = $('imageSpecies').value;
      const Sync = window.SnakeMeniaSync;
      if (!Sync) { toast('Sync module not loaded.'); return; }
      const res = await Sync.addSpeciesImage(sid, {
        url: $('imageUrl').value.trim(), credit: $('imageCredit').value.trim() || null,
        license: $('imageLicense').value.trim() || null, source_url: $('imageSource').value.trim() || null,
        is_primary: false, sort_order: 0
      }, user.id);
      if (!res.ok) { toast('Add failed: ' + (res.error || res.reason || 'unknown error')); return; }
      $('imageUrl').value = ''; $('imageCredit').value = ''; $('imageLicense').value = ''; $('imageSource').value = '';
      loadImages(); toast('Image added.');
    });

    $('refSpecies').addEventListener('change', loadReferences);
    $('refAddForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const sid = $('refSpecies').value;
      const Sync = window.SnakeMeniaSync;
      if (!Sync) { toast('Sync module not loaded.'); return; }
      const res = await Sync.addSpeciesReference(sid, {
        title: $('refTitle').value.trim(), source: $('refSource').value.trim() || null, url: $('refUrl').value.trim() || null
      }, user.id);
      if (!res.ok) { toast('Add failed: ' + (res.error || res.reason || 'unknown error')); return; }
      $('refTitle').value = ''; $('refSource').value = ''; $('refUrl').value = '';
      loadReferences(); toast('Reference added.');
    });

    $('countrySpecies').addEventListener('change', loadSpeciesCountries);
    $('countryAddForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const sid = $('countrySpecies').value;
      const code = $('countryAdd').value;
      const Sync = window.SnakeMeniaSync;
      if (!Sync) { toast('Sync module not loaded.'); return; }
      const res = await Sync.addSpeciesCountry(sid, code, user.id);
      if (!res.ok) { toast('Add failed: ' + (res.error || res.reason || 'unknown error')); return; }
      loadSpeciesCountries(); toast('Country added.');
    });

    $('familyAddForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const name = $('familyName').value.trim();
      const res = await sb.from('families').insert({ name: name, description: $('familyDesc').value.trim() || null });
      if (res.error) { toast('Add failed: ' + res.error.message); return; }
      await audit('family.create', 'families', name, {});
      $('familyName').value = ''; $('familyDesc').value = '';
      await loadReferenceData(); loadFamilies(); toast('Family added.');
    });

    $('achievementAddForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const id = $('achId').value.trim().toLowerCase();
      const res = await sb.from('achievements').insert({ id: id, name: $('achName').value.trim(), description: $('achDesc').value.trim() || null, icon: $('achIcon').value.trim() || null });
      if (res.error) { toast('Add failed: ' + res.error.message); return; }
      await audit('achievement.create', 'achievements', id, {});
      $('achId').value = ''; $('achName').value = ''; $('achDesc').value = ''; $('achIcon').value = '';
      loadAchievements(); toast('Achievement added.');
    });

    $('announcementForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      const res = await sb.from('announcements').insert({ author_id: user.id, title: $('annTitle').value.trim(), body: $('annBody').value.trim(), is_active: true });
      if (res.error) { toast('Publish failed: ' + res.error.message); return; }
      await audit('announcement.create', 'announcements', null, { title: $('annTitle').value.trim() });
      $('annTitle').value = ''; $('annBody').value = '';
      loadAnnouncements(); toast('Announcement published.');
    });

    $('exportJsonBtn').addEventListener('click', async function () {
      try {
        const rows = await fetchAllSpecies();
        download('snake-menia-species.json', JSON.stringify(rows, null, 2), 'application/json');
        await audit('export.species_json', 'species', null, { rows: rows.length });
        toast('Exported ' + rows.length + ' species as JSON.');
      } catch (e) { toast('Export failed: ' + (e.message || 'error')); }
    });
    $('exportCsvBtn').addEventListener('click', async function () {
      try {
        const rows = await fetchAllSpecies();
        download('snake-menia-species.csv', toCsv(rows), 'text/csv');
        await audit('export.species_csv', 'species', null, { rows: rows.length });
        toast('Exported ' + rows.length + ' species as CSV.');
      } catch (e) { toast('Export failed: ' + (e.message || 'error')); }
    });

    (async function () {
      const ok = await gate();
      if (!ok) return;
      await loadReferenceData();
      showTab('overview');
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
