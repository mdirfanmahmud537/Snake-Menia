// Snake Mania Premium — Wildlife community (Supabase-backed, honest when unconfigured)
// No fake posts, no fake users. When Supabase is not configured the feed is
// empty by design and the composer is disabled. When configured, this module
// talks to the real tables: posts, comments, reactions, follows,
// follow_requests, saved_posts, user_blocks, sightings, notifications,
// reports, messages. Roles come from user_roles via Auth.getUserRole() —
// the old role column on profiles was removed by the V4.0 security migration
// and is never queried here.
// Saved posts and blocks live in the DATABASE (saved_posts / user_blocks),
// never in localStorage. Blocking is enforced by Row Level Security: a
// blocked author's posts simply stop coming back from the posts query.
// This file uses no localStorage at all.
// Rate limits: the client keeps 1 post / 30 s and 5 reports / hour timers
// as UX only. Server-side rate limiting exists for quiz submissions and
// sightings (see migrations 002_rls.sql); there is NO server-side limit for
// posts, comments or reports yet — that is a documented follow-up for the
// database work (see COMMUNITY_GUIDE.md). Do not claim otherwise.
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined && text !== null) n.textContent = text; return n; }
  function timeAgo(iso) {
    const d = new Date(iso); if (isNaN(d)) return '';
    const s = Math.floor((Date.now() - d.getTime()) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + 'm ago';
    if (s < 86400) return Math.floor(s / 3600) + 'h ago';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  const SPECIES = (typeof SNAKES !== 'undefined') ? SNAKES : [];
  const byId = {};
  SPECIES.forEach(function (s) { byId[s.id] = s; });

  // Country name -> ISO 3166-1 alpha-2 code (lowercase, as in countries.code).
  // Generated from supabase/seed/001_reference.sql; all 95 data.js country names map 1:1.
  // The sightings table FK requires a code, not a name — never insert the display name.
  const COUNTRY_CODE = {
    "Afghanistan": "af",
    "Algeria": "dz",
    "Angola": "ao",
    "Argentina": "ar",
    "Armenia": "am",
    "Australia": "au",
    "Bahamas": "bs",
    "Bangladesh": "bd",
    "Belize": "bz",
    "Bhutan": "bt",
    "Bolivia": "bo",
    "Botswana": "bw",
    "Brazil": "br",
    "Cambodia": "kh",
    "Cameroon": "cm",
    "Canada": "ca",
    "China": "cn",
    "Colombia": "co",
    "Costa Rica": "cr",
    "Cuba": "cu",
    "DR Congo": "cd",
    "Dominican Republic": "do",
    "Ecuador": "ec",
    "Egypt": "eg",
    "Ethiopia": "et",
    "France": "fr",
    "French Guiana": "gf",
    "Georgia": "ge",
    "Germany": "de",
    "Ghana": "gh",
    "Greece": "gr",
    "Guatemala": "gt",
    "Guyana": "gy",
    "Honduras": "hn",
    "India": "in",
    "Indonesia": "id",
    "Iran": "ir",
    "Israel": "il",
    "Italy": "it",
    "Jamaica": "jm",
    "Japan": "jp",
    "Jordan": "jo",
    "Kazakhstan": "kz",
    "Kenya": "ke",
    "Kyrgyzstan": "kg",
    "Laos": "la",
    "Libya": "ly",
    "Madagascar": "mg",
    "Malaysia": "my",
    "Mexico": "mx",
    "Morocco": "ma",
    "Mozambique": "mz",
    "Myanmar": "mm",
    "Namibia": "na",
    "Nepal": "np",
    "New Caledonia": "nc",
    "Nicaragua": "ni",
    "Nigeria": "ng",
    "Oman": "om",
    "Pakistan": "pk",
    "Palestine": "ps",
    "Panama": "pa",
    "Papua New Guinea": "pg",
    "Paraguay": "py",
    "Peru": "pe",
    "Philippines": "ph",
    "Portugal": "pt",
    "Puerto Rico": "pr",
    "Russia": "ru",
    "Saudi Arabia": "sa",
    "Singapore": "sg",
    "South Africa": "za",
    "South Korea": "kr",
    "Spain": "es",
    "Sri Lanka": "lk",
    "Suriname": "sr",
    "Taiwan": "tw",
    "Tajikistan": "tj",
    "Tanzania": "tz",
    "Thailand": "th",
    "Timor-Leste": "tl",
    "Tunisia": "tn",
    "Turkey": "tr",
    "Turkmenistan": "tm",
    "Uganda": "ug",
    "United Arab Emirates": "ae",
    "United Kingdom": "gb",
    "United States": "us",
    "Uruguay": "uy",
    "Uzbekistan": "uz",
    "Venezuela": "ve",
    "Vietnam": "vn",
    "Yemen": "ye",
    "Zambia": "zm",
    "Zimbabwe": "zw"
  };

  let toastTimer = null;
  function toast(msg) {
    const t = $('toast'); if (!t) return;
    t.textContent = msg; t.hidden = false; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); t.hidden = true; }, 2600);
  }

  // Turn a Supabase/RLS error into an honest, human message. Never swallow
  // the real error: the detail is kept in the message unless it is a known
  // rate-limit / permission case with a clearer wording.
  function friendlyError(err, action) {
    if (!err) return 'Unknown error.';
    const msg = String(err.message || err);
    const code = String(err.code || '');
    const status = err.status;
    if (status === 429 || /rate limit/i.test(msg) || /too many/i.test(msg)) {
      return "You're posting too quickly — try again in a bit.";
    }
    if (code === '42501' || /row-level security|permission denied|not allowed/i.test(msg)) {
      return 'Not allowed (' + (action || 'action') + '). This can be a block, a suspension, or a permission rule — the database refused it, not this browser.';
    }
    return msg;
  }

  // ---------- Real image uploads (V6.0 Phase B) ----------
  // Replaces the old "paste an image URL" inputs in the composer and the
  // sighting form. The widget uploads the file to a private Supabase
  // Storage bucket (EXIF/GPS stripped, magic-byte + type + size + quota
  // checks in supabase/storage.js) and keeps the STABLE reference
  // "storage:<bucket>:<path>" — never a signed URL (those expire in an
  // hour; a fresh one is minted at display time via
  // Storage.resolveDisplayUrl). The reference is stored in
  // posts.image_url (+ a post_media row) and sightings.photo_url.
  //
  // PROGRESS HONESTY: supabase-js storage upload has no progress callback
  // and no cancellation token, so the bar is INDETERMINATE (no fake
  // percentage) and "Cancel" means: discard the result, and if the upload
  // already finished, delete the uploaded object from storage. An upload
  // abandoned without posting is cleaned up by the 7-day orphan cleanup
  // (migration 006) — nothing is silently kept forever.
  //
  // createUploadWidget(inputEl, bucket, uploadFn, label) replaces the
  // given <input> with the widget and returns
  // { getRef(), reset(), isUploading() }. The label of the replaced input
  // is retitled from "… URL" to "… PHOTO" for the same reason.
  function createUploadWidget(inputEl, bucket, uploadFn, label) {
    var Storage = window.SnakeMeniaStorage || null;
    var state = { ref: null, path: null, previewUrl: null, uploading: false, cancelled: false, uploadToken: 0 };

    var wrap = el('div', 'upload-widget');
    var drop = el('div', 'upload-drop');
    drop.setAttribute('tabindex', '0');
    drop.setAttribute('role', 'button');
    drop.setAttribute('aria-label', label + ' — Drop a photo here or click to choose');
    drop.append(el('span', 'upload-drop-icon', '+'));
    drop.append(el('span', null, 'Drop a photo here or click to choose'));
    var hint = el('p', 'upload-hint', 'JPEG, PNG or WebP, up to 5 MB. Location data is stripped before upload. Only upload photos you have the right to share.');
    var fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/jpeg,image/png,image/webp';
    fileInput.hidden = true;
    fileInput.setAttribute('aria-label', label);

    var previewBox = el('div', 'upload-preview');
    previewBox.hidden = true;
    var previewImg = document.createElement('img');
    previewImg.alt = 'Photo preview';
    var removeBtn = el('button', 'btn btn-outline btn-small', 'Remove photo');
    removeBtn.type = 'button';
    previewBox.append(previewImg, removeBtn);

    var progressBox = el('div', 'upload-progress');
    progressBox.hidden = true;
    var bar = el('div', 'upload-bar');
    var barFill = el('i', 'upload-bar-fill');
    bar.append(barFill);
    var progressText = el('span', 'upload-status', 'Uploading…');
    var cancelBtn = el('button', 'btn btn-outline btn-small', 'Cancel upload');
    cancelBtn.type = 'button';
    progressBox.append(bar, progressText, cancelBtn);

    var status = el('p', 'upload-status-text');
    status.hidden = true;

    wrap.append(drop, fileInput, hint, previewBox, progressBox, status);
    if (inputEl && inputEl.parentNode) {
      inputEl.parentNode.replaceChild(wrap, inputEl);
      var lbl = document.querySelector('label[for="' + inputEl.id + '"]');
      if (lbl) lbl.textContent = label.toUpperCase() + ' (OPTIONAL)';
    }

    function setStatus(msg, isError) {
      status.hidden = !msg;
      status.textContent = msg || '';
      status.classList.toggle('upload-error', !!isError);
    }
    function setUploading(on) {
      state.uploading = on;
      progressBox.hidden = !on;
      drop.classList.toggle('upload-disabled', on);
      // NOTE: Remove stays enabled while uploading on purpose — it is the
      // escape hatch when an upload hangs (see abortUpload). The drop zone
      // stays disabled so a second file cannot start mid-upload.
    }
    // Abort an in-flight upload RIGHT NOW: mark it cancelled, hide the
    // progress UI, clear the preview and re-enable the widget. The token is
    // deliberately NOT bumped here, so when the abandoned upload eventually
    // settles the cancelled-branch below still runs and deletes the object
    // if it finished uploading; a newer pick bumps the token first and the
    // late result is then discarded (an object that slipped through is
    // covered by the 7-day orphan cleanup, migration 006). Without this,
    // Cancel only set a flag and waited for the promise — and Remove was
    // disabled while uploading — so a hung upload left the widget stuck on
    // "Uploading…" forever with no way out.
    function abortUpload(message) {
      state.cancelled = true;
      setUploading(false);
      clearPreview();
      setStatus(message || 'Upload cancelled. The photo was not attached.');
    }
    function clearPreview() {
      if (state.previewUrl) { try { URL.revokeObjectURL(state.previewUrl); } catch (e) {} state.previewUrl = null; }
      previewImg.removeAttribute('src');
      previewBox.hidden = true;
    }
    async function deleteUploadedObject() {
      if (!Storage || !state.path) return;
      try { await Storage.deleteFile(bucket, state.path); } catch (e) { /* best-effort: orphan cleanup covers it */ }
    }
    function resetWidget() {
      state.uploadToken++;
      state.ref = null; state.path = null; state.cancelled = false;
      setUploading(false);
      clearPreview();
      setStatus('');
      fileInput.value = '';
    }

    async function startUpload(file) {
      if (!file) return;
      if (!Storage || !window.SnakeMeniaAuth || !window.SnakeMeniaAuth.isConfigured()) {
        setStatus('Photo upload needs a connected account. Sign in and connect Supabase first.', true);
        return;
      }
      if (typeof uploadFn !== 'function') {
        setStatus('Photo upload is not available — the storage module did not load.', true);
        return;
      }
      // Local preview immediately (object URL — nothing uploaded yet).
      clearPreview();
      try { state.previewUrl = URL.createObjectURL(file); previewImg.src = state.previewUrl; } catch (e) {}
      previewBox.hidden = false;
      state.ref = null; state.path = null;
      state.cancelled = false;
      var token = ++state.uploadToken;
      setUploading(true);
      setStatus('');
      progressText.textContent = 'Uploading… (no percentage — the storage client reports no progress)';
      var res;
      // The storage client can hang forever (e.g. its library never loads,
      // or the network stalls mid-upload) — without a timeout the widget
      // would sit on "Uploading…" indefinitely with the composer blocked.
      // Race the upload against a timeout (60s; window.SnakeMeniaUploadTimeoutMs
      // overrides it for tests). On timeout the in-flight upload is
      // invalidated (token bump) so a late result is discarded instead of
      // silently attaching a photo the user was told had failed.
      var timeoutMs = (typeof window !== 'undefined' && typeof window.SnakeMeniaUploadTimeoutMs === 'number' && window.SnakeMeniaUploadTimeoutMs > 0)
        ? window.SnakeMeniaUploadTimeoutMs : 60000;
      try {
        res = await Promise.race([
          uploadFn(file),
          new Promise(function (_, reject) {
            setTimeout(function () { reject(new Error('UPLOAD_TIMEOUT')); }, timeoutMs);
          })
        ]);
      } catch (e) {
        if (e && e.message === 'UPLOAD_TIMEOUT') {
          // A stale timeout must never clobber a newer upload (a reset or
          // re-pick bumps the token first) or overwrite a Cancel — the
          // user pressed Cancel, the status stays "cancelled", not
          // "timed out". Without this guard the 1.5s test timeout could
          // fire between the Cancel click and the status read and flip
          // the message, and could even invalidate a re-picked upload.
          if (token !== state.uploadToken) return;
          state.uploadToken++;
          setUploading(false);
          clearPreview();
          if (!state.cancelled) setStatus('Upload timed out — the photo was not attached. Please try again.', true);
          return;
        }
        res = { configured: true, error: (e && e.message) || 'Upload failed.' };
      }
      if (token !== state.uploadToken) return; // superseded by a reset / newer pick
      setUploading(false);
      if (state.cancelled) {
        // Cancel was pressed while the upload was in flight: the upload
        // may have completed anyway — delete the object and discard.
        if (res && res.path) { state.path = res.path; await deleteUploadedObject(); }
        state.ref = null; state.path = null;
        clearPreview();
        setStatus('Upload cancelled. The photo was not attached.');
        return;
      }
      if (!res || !res.configured) { setStatus('Photo upload is not available — Supabase is not connected.', true); clearPreview(); return; }
      if (res.error) { setStatus('Upload failed: ' + res.error, true); clearPreview(); return; }
      if (!res.path) { setStatus('Upload finished but no file reference was returned.', true); clearPreview(); return; }
      state.path = res.path;
      state.ref = Storage.makeStorageRef(bucket, res.path);
      progressText.textContent = 'Uploaded.';
      setStatus('');
    }

    drop.addEventListener('click', function () { if (!state.uploading) fileInput.click(); });
    drop.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && !state.uploading) { e.preventDefault(); fileInput.click(); }
    });
    drop.addEventListener('dragover', function (e) { e.preventDefault(); if (!state.uploading) drop.classList.add('upload-dragover'); });
    drop.addEventListener('dragleave', function () { drop.classList.remove('upload-dragover'); });
    drop.addEventListener('drop', function (e) {
      e.preventDefault();
      drop.classList.remove('upload-dragover');
      if (state.uploading) return;
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) startUpload(f);
    });
    fileInput.addEventListener('change', function () {
      var f = fileInput.files && fileInput.files[0];
      if (f) startUpload(f);
      fileInput.value = '';
    });
    removeBtn.addEventListener('click', async function () {
      // Remove works while an upload is in flight too: it aborts the upload
      // and clears the preview instead of being disabled (the old code
      // disabled it, so a hung upload could not be removed at all).
      if (state.uploading) { abortUpload('Photo removed.'); return; }
      if (state.path) await deleteUploadedObject();
      resetWidget();
      setStatus('Photo removed.');
    });
    cancelBtn.addEventListener('click', function () {
      if (!state.uploading) return;
      // Cancel takes effect immediately (the old code only set a flag and
      // waited for the upload promise, so a hung upload ignored Cancel).
      abortUpload('Upload cancelled. The photo was not attached.');
    });
    // A back/forward-cache restore resurrects the widget DOM exactly as it
    // was — including a stuck "Uploading…" state whose network request may
    // never resume. Reset an in-flight upload on restore so the composer
    // can never come back stuck.
    window.addEventListener('pageshow', function (e) {
      if (e.persisted && state.uploading) abortUpload('Upload interrupted — the photo was not attached. Please try again.');
    });

    return {
      getRef: function () { return state.ref; },
      isUploading: function () { return state.uploading; },
      reset: resetWidget
    };
  }

  // ---------- CommunityStore: real Supabase when configured ----------
  const Store = {
    sb: null,
    user: null,
    profile: null,
    role: 'user',
    configured: false,
    blockedIds: new Set(),
    async init() {
      const Auth = window.SnakeMeniaAuth;
      this.configured = !!(Auth && Auth.isConfigured());
      if (!this.configured) return false;
      try {
        this.sb = await Auth.loadClient();
        const sess = await Auth.getSession();
        if (sess && sess.session) {
          this.user = sess.session.user;
          const res = await this.sb.from('profiles').select('id,username,display_name,is_public').eq('id', this.user.id).maybeSingle();
          if (!res.error && res.data) this.profile = res.data;
          // Roles live in user_roles (never the removed profiles column).
          try { const rr = await Auth.getUserRole(this.user.id); this.role = (rr && rr.role) || 'user'; } catch (e) { this.role = 'user'; }
          try { const b = await this.listBlockedIds(); this.blockedIds = new Set(b); } catch (e) { this.blockedIds = new Set(); }
        }
        return true;
      } catch (e) { return false; }
    },
    isMod() { return this.role === 'moderator' || this.role === 'admin'; },

    // ----- posts -----
    // No client-side visibility filter: RLS enforces who sees what
    // (public / followers-only / private, migration 013). Filtering here
    // would only hide posts the server already allows.
    // The profiles embeds are qualified with the explicit FK constraint
    // name (profiles!posts_user_id_fkey(...)) because PostgREST rejects a
    // bare profiles(...) embed when more than one relationship exists
    // between the tables ("Could not embed because more than one
    // relationship was found for 'posts' and 'profiles'") — the live
    // database carries an extra posts→profiles FK that the bare embed
    // cannot disambiguate. Never drop the !<fkey> qualifier.
    async listPosts(limit, offset) {
      const res = await this.sb.from('posts')
        .select('id,user_id,content,image_url,visibility,created_at,profiles!posts_user_id_fkey(display_name,username,is_verified_contributor)')
        .order('created_at', { ascending: false })
        .range(offset || 0, (offset || 0) + (limit || 30) - 1);
      if (res.error) throw res.error;
      return res.data || [];
    },
    async getPost(id) {
      const res = await this.sb.from('posts')
        .select('id,user_id,content,image_url,visibility,created_at,profiles!posts_user_id_fkey(display_name,username,is_verified_contributor)')
        .eq('id', id).maybeSingle();
      if (res.error) throw res.error;
      return res.data || null;
    },
    async createPost(content, imageUrl, visibility) {
      // Visibility: 'public' | 'followers' | 'private' (migration 013).
      // Followers-only is visible to the author's followers; private to
      // the author (and moderators) only. RLS enforces it server-side.
      // imageUrl is a STABLE storage reference "storage:<bucket>:<path>"
      // (see createUploadWidget) — never a signed URL. It is stored on
      // posts.image_url and, best-effort, as a post_media row so the
      // parent-post-aware media table carries the same reference.
      const vis = (visibility === 'followers' || visibility === 'private') ? visibility : 'public';
      const res = await this.sb.from('posts').insert({ user_id: this.user.id, content: content, image_url: imageUrl || null, visibility: vis }).select('id').single();
      if (res.error) throw res.error;
      if (imageUrl && res.data && res.data.id) {
        try {
          await this.sb.from('post_media').insert({ post_id: res.data.id, image_url: imageUrl });
        } catch (e) { /* posts.image_url is the source of truth; the media row is a bonus */ }
      }
      return res.data;
    },
    async updatePost(id, content) {
      const res = await this.sb.from('posts').update({ content: content }).eq('id', id).eq('user_id', this.user.id);
      if (res.error) throw res.error;
    },
    async deletePost(id) {
      const res = await this.sb.from('posts').delete().eq('id', id).eq('user_id', this.user.id);
      if (res.error) throw res.error;
    },

    // ----- comments (one reply level: a reply's parent must be a
    // top-level comment — enforced by the guard_comment_parent trigger,
    // migration 013) -----
    async listComments(postId) {
      const res = await this.sb.from('comments')
        .select('id,user_id,content,parent_comment_id,created_at,profiles!comments_user_id_fkey(display_name,username,is_verified_contributor)')
        .eq('post_id', postId).order('created_at', { ascending: true });
      if (res.error) throw res.error;
      return res.data || [];
    },
    async addComment(postId, content, parentId) {
      const row = { post_id: postId, user_id: this.user.id, content: content };
      if (parentId) row.parent_comment_id = parentId;
      const res = await this.sb.from('comments').insert(row);
      if (res.error) throw res.error;
    },
    async deleteComment(id) {
      const res = await this.sb.from('comments').delete().eq('id', id).eq('user_id', this.user.id);
      if (res.error) throw res.error;
    },

    // ----- reactions (types enforced by CHECK: like, love, wow, learned) -----
    async listReactions(postId) {
      const res = await this.sb.from('reactions').select('user_id,type').eq('post_id', postId);
      if (res.error) throw res.error;
      return res.data || [];
    },
    async toggleReaction(postId, type) {
      const mine = await this.sb.from('reactions').select('type').eq('post_id', postId).eq('user_id', this.user.id).maybeSingle();
      if (mine.error) throw mine.error;
      if (mine.data && mine.data.type === type) {
        const res = await this.sb.from('reactions').delete().eq('post_id', postId).eq('user_id', this.user.id);
        if (res.error) throw res.error;
        return null;
      }
      if (mine.data) {
        const del = await this.sb.from('reactions').delete().eq('post_id', postId).eq('user_id', this.user.id);
        if (del.error) throw del.error;
      }
      const res = await this.sb.from('reactions').insert({ post_id: postId, user_id: this.user.id, type: type });
      if (res.error) throw res.error;
      return type;
    },

    // ----- users, follows, follow requests -----
    // Search returns public profiles only (the RLS policy hides private
    // profiles from everyone except their owner). The viewer's own row is
    // added by the caller from the already-loaded profile.
    async searchUsers(q) {
      const res = await this.sb.from('profiles')
        .select('id,username,display_name,is_public')
        .eq('is_public', true)
        .or('display_name.ilike.%' + q + '%,username.ilike.%' + q + '%')
        .limit(10);
      if (res.error) throw res.error;
      return res.data || [];
    },
    async getProfilePublic(targetId) {
      // Returns null when the target is private: RLS hides the row.
      // Callers treat "not readable" as private.
      const res = await this.sb.from('profiles').select('id,username,display_name,is_public').eq('id', targetId).maybeSingle();
      if (res.error) throw res.error;
      return res.data || null;
    },
    async getProfilesByIds(ids) {
      if (!ids.length) return [];
      const res = await this.sb.from('profiles').select('id,username,display_name,is_public').in('id', ids);
      if (res.error) throw res.error;
      return res.data || [];
    },
    async isFollowing(targetId) {
      const res = await this.sb.from('follows').select('following_id').eq('follower_id', this.user.id).eq('following_id', targetId).maybeSingle();
      return !!(res.data);
    },
    async followState(targetId) {
      if (await this.isFollowing(targetId)) return 'following';
      const rq = await this.sb.from('follow_requests').select('id').eq('requester_id', this.user.id).eq('target_id', targetId).eq('status', 'pending').maybeSingle();
      if (rq.data) return 'requested';
      return 'none';
    },
    async follow(targetId) {
      const prof = await this.getProfilePublic(targetId);
      if (prof && prof.is_public) {
        const res = await this.sb.from('follows').insert({ follower_id: this.user.id, following_id: targetId });
        if (res.error) throw res.error;
        return { kind: 'follow' };
      }
      // Private profile (or not readable via RLS): send a follow request.
      // Accepting is the target's choice; the DB trigger creates the
      // follow row when the request is accepted.
      const res = await this.sb.from('follow_requests').insert({ requester_id: this.user.id, target_id: targetId, status: 'pending' });
      if (res.error) throw res.error;
      return { kind: 'request' };
    },
    async unfollow(targetId) {
      const res = await this.sb.from('follows').delete().eq('follower_id', this.user.id).eq('following_id', targetId);
      if (res.error) throw res.error;
    },
    async listIncomingRequests() {
      const res = await this.sb.from('follow_requests').select('id,requester_id,created_at').eq('target_id', this.user.id).eq('status', 'pending').order('created_at', { ascending: false });
      if (res.error) throw res.error;
      return res.data || [];
    },
    async listOutgoingRequests() {
      const res = await this.sb.from('follow_requests').select('id,target_id,created_at').eq('requester_id', this.user.id).eq('status', 'pending').order('created_at', { ascending: false });
      if (res.error) throw res.error;
      return res.data || [];
    },
    async respondRequest(id, accept) {
      const res = await this.sb.from('follow_requests').update({ status: accept ? 'accepted' : 'rejected' }).eq('id', id).eq('target_id', this.user.id);
      if (res.error) throw res.error;
    },
    async cancelRequest(id) {
      const res = await this.sb.from('follow_requests').delete().eq('id', id).eq('requester_id', this.user.id);
      if (res.error) throw res.error;
    },

    // ----- saved posts (database, not localStorage) -----
    async isSaved(postId) {
      const res = await this.sb.from('saved_posts').select('post_id').eq('user_id', this.user.id).eq('post_id', postId).maybeSingle();
      return !!(res.data);
    },
    async listSavedIds() {
      const res = await this.sb.from('saved_posts').select('post_id').eq('user_id', this.user.id);
      if (res.error) throw res.error;
      return (res.data || []).map(function (r) { return r.post_id; });
    },
    async savePost(postId) {
      const res = await this.sb.from('saved_posts').insert({ user_id: this.user.id, post_id: postId });
      if (res.error) throw res.error;
    },
    async unsavePost(postId) {
      const res = await this.sb.from('saved_posts').delete().eq('user_id', this.user.id).eq('post_id', postId);
      if (res.error) throw res.error;
    },
    async listSavedPosts() {
      const ids = await this.listSavedIds();
      if (!ids.length) return [];
      const res = await this.sb.from('posts').select('id,user_id,content,image_url,created_at,profiles!posts_user_id_fkey(display_name,username)').in('id', ids).order('created_at', { ascending: false });
      if (res.error) throw res.error;
      return res.data || [];
    },

    // ----- blocks (database; RLS enforces, the UI only reflects it) -----
    async listBlockedIds() {
      const res = await this.sb.from('user_blocks').select('blocked_id').eq('blocker_id', this.user.id);
      if (res.error) throw res.error;
      return (res.data || []).map(function (r) { return r.blocked_id; });
    },
    async listBlocked() {
      const ids = await this.listBlockedIds();
      if (!ids.length) return [];
      return this.getProfilesByIds(ids);
    },
    async blockUser(targetId) {
      const res = await this.sb.from('user_blocks').insert({ blocker_id: this.user.id, blocked_id: targetId });
      if (res.error) throw res.error;
      this.blockedIds.add(targetId);
    },
    async unblockUser(targetId) {
      const res = await this.sb.from('user_blocks').delete().eq('blocker_id', this.user.id).eq('blocked_id', targetId);
      if (res.error) throw res.error;
      this.blockedIds.delete(targetId);
    },

    // ----- notifications -----
    async listNotifications() {
      const res = await this.sb.from('notifications').select('*').eq('user_id', this.user.id).order('created_at', { ascending: false }).limit(30);
      if (res.error) throw res.error;
      return res.data || [];
    },
    async markNotificationsRead() {
      await this.sb.from('notifications').update({ is_read: true }).eq('user_id', this.user.id).eq('is_read', false);
    },

    // ----- reports & moderation -----
    async report(targetType, targetId, reason) {
      const res = await this.sb.from('reports').insert({ reporter_id: this.user.id, target_type: targetType, target_id: String(targetId), reason: reason });
      if (res.error) throw res.error;
    },
    async listOpenReports() {
      const res = await this.sb.from('reports').select('*').eq('status', 'open').order('created_at', { ascending: false }).limit(30);
      if (res.error) throw res.error;
      return res.data || [];
    },
    async resolveReport(id, status) {
      const res = await this.sb.from('reports').update({ status: status, resolved_by: this.user.id, resolved_at: new Date().toISOString() }).eq('id', id);
      if (res.error) throw res.error;
    },

    // ----- sightings (country level only — the form has no lat/lng fields,
    // and this insert never sends coordinates) -----
    async submitSighting(speciesId, countryName, seenDate, notes, photoUrl) {
      const code = COUNTRY_CODE[countryName];
      if (!code) throw new Error('Unknown country "' + countryName + '" — cannot submit the sighting.');
      // observed_date (migration 013) carries the date seen; notes stay
      // exactly what the user typed.
      const res = await this.sb.from('sightings').insert({
        user_id: this.user.id, species_id: speciesId, country_code: code,
        observed_date: seenDate || null,
        notes: notes || null, photo_url: photoUrl || null, status: 'pending'
      });
      if (res.error) throw res.error;
    },
    async listApprovedSightings() {
      const res = await this.sb.from('public_sightings').select('*').order('created_at', { ascending: false }).limit(20);
      if (res.error) throw res.error;
      return res.data || [];
    },

    // ----- messages (unread badge only; the full inbox lives in messages.js) -----
    async unreadMessageCount() {
      const res = await this.sb.from('messages').select('id', { count: 'exact', head: true }).eq('receiver_id', this.user.id).eq('is_read', false);
      if (res.error) throw res.error;
      return res.count || 0;
    }
  };

  // ---------- client-side rate limits (UX only — see header note) ----------
  let lastPostAt = 0;
  const reportTimes = [];
  function canPost() { return Date.now() - lastPostAt >= 30000; }
  function canReport() {
    const hourAgo = Date.now() - 3600000;
    while (reportTimes.length && reportTimes[0] < hourAgo) reportTimes.shift();
    return reportTimes.length < 5;
  }

  function displayNameOf(p) {
    if (!p) return 'Member';
    return p.display_name || p.username || 'Member';
  }
  // Verified-contributor badge (migration 013): set by moderators only.
  function verifiedBadge(p) {
    if (!p || !p.is_verified_contributor) return null;
    const b = el('span', 'verified-badge', '✓ Verified');
    b.title = 'Verified contributor';
    return b;
  }
  function postIdFromHash() {
    const m = (location.hash || '').match(/^#post\/([0-9a-f-]{36})$/i);
    return m ? m[1] : null;
  }

  // ---------- rendering ----------
  const FEED_PAGE = 30;
  let feedOffset = 0;
  let feedDone = false;
  let feedLoading = false;
  let savedSet = new Set();

  function setFeedLoading(on) {
    feedLoading = on;
    const l = $('feedLoading'); if (l) l.hidden = !on;
    const b = $('loadMoreBtn'); if (b) b.disabled = on;
  }
  function updateLoadMore() {
    const b = $('loadMoreBtn'); if (!b) return;
    b.hidden = feedDone || !!postIdFromHash();
  }

  async function renderFeed(reset) {
    const list = $('feedList');
    if (reset) { list.replaceChildren(); feedOffset = 0; feedDone = false; savedSet = new Set(); }
    if (!Store.configured || !Store.sb) { $('feedEmpty').hidden = false; $('feedEmpty').textContent = 'No posts yet — connect Supabase to enable the community.'; updateLoadMore(); return; }
    if (feedLoading || feedDone) return;
    setFeedLoading(true);
    $('feedEmpty').hidden = true;
    try {
      if (Store.user && reset) {
        try { savedSet = new Set(await Store.listSavedIds()); } catch (e) { savedSet = new Set(); }
      }
      const posts = await Store.listPosts(FEED_PAGE, feedOffset);
      // RLS already hides blocked authors and private profiles; no
      // client-side filtering is applied (hiding in the browser is not
      // security, and the query results are the enforcement).
      if (posts.length < FEED_PAGE) feedDone = true;
      feedOffset += posts.length;
      $('feedEmpty').hidden = feedOffset > 0;
      if (!feedOffset) $('feedEmpty').textContent = 'No posts yet — be the first to share a sighting.';
      for (const p of posts) list.append(await buildPostEl(p));
    } catch (e) {
      $('feedEmpty').hidden = false;
      $('feedEmpty').textContent = 'Could not load posts (' + friendlyError(e, 'loading posts') + ').';
    } finally {
      setFeedLoading(false);
      updateLoadMore();
    }
  }

  async function renderSinglePost(id) {
    const list = $('feedList'); list.replaceChildren();
    feedDone = true; updateLoadMore();
    $('feedEmpty').hidden = true;
    setFeedLoading(true);
    try {
      if (Store.user) { try { savedSet = new Set(await Store.listSavedIds()); } catch (e) { savedSet = new Set(); } }
      const p = await Store.getPost(id);
      if (!p) {
        $('feedEmpty').hidden = false;
        $('feedEmpty').textContent = 'This post is not available. It may have been deleted, or its author may have blocked you (the database hides it).';
        return;
      }
      const back = el('button', 'btn btn-outline btn-small', '← Back to feed');
      back.type = 'button';
      back.style.marginBottom = '14px';
      back.addEventListener('click', function () { history.replaceState(null, '', location.pathname); renderFeed(true); });
      list.append(back);
      list.append(await buildPostEl(p));
    } catch (e) {
      $('feedEmpty').hidden = false;
      $('feedEmpty').textContent = 'Could not load this post (' + friendlyError(e, 'loading the post') + ').';
    } finally {
      setFeedLoading(false);
    }
  }

  const REACTION_TYPES = [
    { type: 'like', label: 'Like', mark: '<svg class="icon icon-heart" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.5 5 8 5c1.7 0 3.2.9 4 2.2C12.8 5.9 14.3 5 16 5c2.5 0 4.5 2 4.5 4.6 0 3.7-3.5 6.9-8.5 10.9z"/></svg>' },
    { type: 'love', label: 'Love', mark: '<svg class="icon icon-heart" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 7 5.5 5 8 5c1.7 0 3.2.9 4 2.2C12.8 5.9 14.3 5 16 5c2.5 0 4.5 2 4.5 4.6 0 3.7-3.5 6.9-8.5 10.9z"/></svg>' },
    { type: 'learned', label: 'Learned', mark: '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg>' }
  ];

  async function buildPostEl(p) {
    const card = el('article', 'post');
    const head = el('div', 'post-head');
    const avatar = el('span', 'post-avatar', (displayNameOf(p.profiles).trim()[0] || '?').toUpperCase());
    const meta = el('div', null);
    const authorEl = el('div', 'post-author', displayNameOf(p.profiles));
    const authorBadge = verifiedBadge(p.profiles);
    if (authorBadge) authorEl.append(document.createTextNode(' '), authorBadge);
    meta.append(authorEl);
    meta.append(el('div', 'post-time', timeAgo(p.created_at) + (p.visibility && p.visibility !== 'public' ? ' · ' + p.visibility : '')));
    head.append(avatar, meta);
    card.append(head);
    card.append(el('p', 'post-body', p.content));
    if (p.image_url) {
      // Storage references ("storage:<bucket>:<path>") resolve to a fresh
      // signed URL at display time — a stored signed URL would have
      // expired. Legacy http(s) URLs (typed into the old composer) render
      // directly. Anything else is skipped, never a broken image.
      const img = document.createElement('img');
      img.className = 'post-img'; img.alt = 'Image shared with the post'; img.loading = 'lazy';
      img.onerror = function () { img.remove(); };
      const Storage = window.SnakeMeniaStorage;
      if (Storage && Storage.resolveDisplayUrl) {
        const r = await Storage.resolveDisplayUrl(p.image_url);
        if (r.ok && r.url) { img.src = r.url; card.append(img); }
      } else if (/^https?:\/\//i.test(p.image_url)) {
        img.src = p.image_url; card.append(img);
      }
    }
    const actions = el('div', 'post-actions');
    const reactions = await Store.listReactions(p.id).catch(function () { return []; });
    const counts = {};
    reactions.forEach(function (r) { counts[r.type] = (counts[r.type] || 0) + 1; });
    const myType = Store.user ? (reactions.find(function (r) { return r.user_id === Store.user.id; }) || {}).type : null;
    REACTION_TYPES.forEach(function (rt) {
      const btn = el('button', 'btn btn-outline btn-small' + (myType === rt.type ? ' active' : ''));
      btn.innerHTML = rt.mark + ' ' + rt.label + (counts[rt.type] ? ' ' + counts[rt.type] : '');
      btn.type = 'button';
      btn.addEventListener('click', async function () {
        if (!Store.user) { toast('Sign in to react.'); return; }
        try { await Store.toggleReaction(p.id, rt.type); refreshFeedView(); } catch (e) { toast('Could not react: ' + friendlyError(e, 'reacting')); }
      });
      actions.append(btn);
    });
    const isSaved = savedSet.has(p.id);
    const saveBtn = el('button', 'btn btn-outline btn-small', isSaved ? '★ Saved' : '☆ Save');
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', async function () {
      if (!Store.user) { toast('Sign in to save posts.'); return; }
      try {
        if (savedSet.has(p.id)) { await Store.unsavePost(p.id); savedSet.delete(p.id); }
        else { await Store.savePost(p.id); savedSet.add(p.id); }
        renderSaved(); refreshFeedView();
      } catch (e) { toast('Could not save: ' + friendlyError(e, 'saving')); }
    });
    actions.append(saveBtn);
    const linkBtn = el('button', 'btn btn-outline btn-small', 'Copy link');
    linkBtn.type = 'button';
    linkBtn.addEventListener('click', async function () {
      const url = location.origin + location.pathname + '#post/' + p.id;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(url); toast('Post link copied.'); }
        else throw new Error('clipboard unavailable');
      } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = url; document.body.append(ta); ta.select();
        try { document.execCommand('copy'); toast('Post link copied.'); } catch (e2) { window.prompt('Copy this post link:', url); }
        ta.remove();
      }
    });
    actions.append(linkBtn);
    const reportBtn = el('button', 'btn btn-outline btn-small', 'Report');
    reportBtn.type = 'button';
    reportBtn.addEventListener('click', async function () {
      if (!Store.user) { toast('Sign in to report.'); return; }
      if (!canReport()) { toast('Report limit reached (5 per hour). Please try later.'); return; }
      const reason = window.prompt('Why are you reporting this post?');
      if (!reason || !reason.trim()) return;
      try {
        await Store.report('post', p.id, reason.trim().slice(0, 500));
        reportTimes.push(Date.now());
        toast('Report submitted for moderation.');
      } catch (e) { toast('Could not report: ' + friendlyError(e, 'reporting')); }
    });
    actions.append(reportBtn);
    if (Store.user && p.user_id !== Store.user.id) {
      const blockBtn = el('button', 'btn btn-outline btn-small', 'Block user');
      blockBtn.type = 'button';
      blockBtn.addEventListener('click', async function () {
        if (!window.confirm('Block this user? Their posts will be hidden for you — enforced by the database, not just this browser.')) return;
        try {
          await Store.blockUser(p.user_id);
          renderBlocked(); refreshFeedView();
          toast('User blocked.');
        } catch (e) { toast('Could not block: ' + friendlyError(e, 'blocking')); }
      });
      actions.append(blockBtn);
    }
    if (Store.user && p.user_id === Store.user.id) {
      const editBtn = el('button', 'btn btn-outline btn-small', 'Edit');
      editBtn.type = 'button';
      editBtn.addEventListener('click', async function () {
        const next = window.prompt('Edit your post:', p.content);
        if (next === null || !next.trim() || next === p.content) return;
        try { await Store.updatePost(p.id, next.trim().slice(0, 2000)); refreshFeedView(); } catch (e) { toast('Could not edit: ' + friendlyError(e, 'editing')); }
      });
      const delBtn = el('button', 'btn btn-outline btn-small', 'Delete');
      delBtn.type = 'button';
      delBtn.addEventListener('click', async function () {
        if (!window.confirm('Delete your post?')) return;
        try {
          await Store.deletePost(p.id);
          if (postIdFromHash()) { history.replaceState(null, '', location.pathname); }
          renderFeed(true);
        } catch (e) { toast('Could not delete: ' + friendlyError(e, 'deleting')); }
      });
      actions.append(editBtn, delBtn);
    }
    card.append(actions);
    // comments (one reply level; replies render indented under their
    // parent — see guard_comment_parent, migration 013)
    const commentsWrap = el('div', null);
    try {
      const comments = await Store.listComments(p.id);
      const byParent = {};
      const tops = [];
      comments.forEach(function (c) {
        if (c.parent_comment_id) { (byParent[c.parent_comment_id] = byParent[c.parent_comment_id] || []).push(c); }
        else tops.push(c);
      });
      function renderComment(c, isReply) {
        const cEl = el('div', 'comment' + (isReply ? ' comment-reply' : ''));
        const b = el('b', null, displayNameOf(c.profiles));
        cEl.append(b);
        const badge = verifiedBadge(c.profiles);
        if (badge) cEl.append(document.createTextNode(' '), badge);
        const t = el('span', 'c-time', timeAgo(c.created_at));
        const body = el('span', null, ' ' + c.content);
        cEl.append(t, document.createElement('br'), body);
        if (Store.user && c.user_id === Store.user.id) {
          const dc = el('button', 'btn btn-outline btn-small', 'Delete');
          dc.type = 'button'; dc.style.marginLeft = '8px';
          dc.addEventListener('click', async function () {
            if (!window.confirm('Delete your comment?')) return;
            try { await Store.deleteComment(c.id); refreshFeedView(); } catch (e) { toast('Could not delete: ' + friendlyError(e, 'deleting')); }
          });
          cEl.append(dc);
        } else if (Store.user) {
          const rc = el('button', 'btn btn-outline btn-small', 'Report');
          rc.type = 'button'; rc.style.marginLeft = '8px';
          rc.addEventListener('click', async function () {
            if (!canReport()) { toast('Report limit reached (5 per hour). Please try later.'); return; }
            const reason = window.prompt('Why are you reporting this comment?');
            if (!reason || !reason.trim()) return;
            try { await Store.report('comment', c.id, reason.trim().slice(0, 500)); reportTimes.push(Date.now()); toast('Report submitted for moderation.'); }
            catch (e) { toast('Could not report: ' + friendlyError(e, 'reporting')); }
          });
          cEl.append(rc);
        }
        if (Store.user && !isReply && !Store.blockedIds.has(p.user_id)) {
          const rp = el('button', 'btn btn-outline btn-small', 'Reply');
          rp.type = 'button'; rp.style.marginLeft = '8px';
          rp.addEventListener('click', function () {
            let form = cEl.querySelector('.reply-form');
            if (form) { form.remove(); return; }
            form = document.createElement('form');
            form.className = 'reply-form';
            form.style.marginTop = '6px';
            const input = document.createElement('input');
            input.type = 'text'; input.maxLength = 1000; input.placeholder = 'Write a reply…';
            input.className = 'field'; input.style.marginBottom = '6px';
            const btn = el('button', 'btn btn-outline btn-small', 'Reply');
            btn.type = 'submit';
            form.append(input, btn);
            form.addEventListener('submit', async function (ev) {
              ev.preventDefault();
              const text = input.value.trim();
              if (!text) return;
              try { await Store.addComment(p.id, text, c.id); refreshFeedView(); } catch (e2) { toast('Could not reply: ' + friendlyError(e2, 'commenting')); }
            });
            cEl.append(form);
            input.focus();
          });
          cEl.append(rp);
        }
        return cEl;
      }
      tops.forEach(function (c) {
        commentsWrap.append(renderComment(c, false));
        (byParent[c.id] || []).forEach(function (r) { commentsWrap.append(renderComment(r, true)); });
      });
    } catch (e) { /* comments are optional; feed still renders */ }
    if (Store.user) {
      if (Store.blockedIds.has(p.user_id)) {
        const note = el('p', 'empty-note', 'You blocked this user. Unblock them from the Blocked users list to comment or react.');
        note.style.marginTop = '10px';
        commentsWrap.append(note);
      } else {
        const form = document.createElement('form');
        form.style.marginTop = '10px';
        const input = document.createElement('input');
        input.type = 'text'; input.maxLength = 1000; input.placeholder = 'Write a comment…';
        input.className = 'field'; input.style.marginBottom = '6px';
        const btn = el('button', 'btn btn-outline btn-small', 'Comment');
        btn.type = 'submit';
        form.append(input, btn);
        form.addEventListener('submit', async function (ev) {
          ev.preventDefault();
          const text = input.value.trim();
          if (!text) return;
          try { await Store.addComment(p.id, text); refreshFeedView(); } catch (e2) { toast('Could not comment: ' + friendlyError(e2, 'commenting')); }
        });
        commentsWrap.append(form);
      }
    }
    card.append(commentsWrap);
    return card;
  }

  function refreshFeedView() {
    const id = postIdFromHash();
    if (id) renderSinglePost(id); else renderFeed(true);
  }

  async function renderSaved() {
    const list = $('savedPostsList'); list.replaceChildren();
    if (!Store.configured || !Store.sb || !Store.user) {
      list.append(el('p', 'empty-note', 'Sign in and connect Supabase to see saved posts.'));
      return;
    }
    try {
      const posts = await Store.listSavedPosts();
      if (!posts.length) { list.append(el('p', 'empty-note', 'No saved posts yet.')); return; }
      posts.forEach(function (p) {
        const row = el('div', 'list-row');
        const link = document.createElement('a');
        link.href = '#post/' + p.id;
        link.textContent = displayNameOf(p.profiles) + ': ' + p.content.slice(0, 60) + (p.content.length > 60 ? '…' : '');
        link.style.color = 'inherit'; link.style.textDecoration = 'none';
        row.append(link);
        const rm = el('button', 'btn btn-outline btn-small', 'Remove');
        rm.type = 'button';
        rm.addEventListener('click', async function () {
          try { await Store.unsavePost(p.id); savedSet.delete(p.id); renderSaved(); refreshFeedView(); }
          catch (e) { toast('Could not remove: ' + friendlyError(e, 'removing')); }
        });
        row.append(rm);
        list.append(row);
      });
    } catch (e) {
      list.append(el('p', 'empty-note', 'Could not load saved posts (' + friendlyError(e, 'loading saved posts') + ').'));
    }
  }

  async function renderBlocked() {
    const list = $('blockedList'); list.replaceChildren();
    if (!Store.configured || !Store.sb || !Store.user) {
      list.append(el('p', 'empty-note', 'Sign in to manage blocked users.'));
      return;
    }
    try {
      const users = await Store.listBlocked();
      if (!users.length) { list.append(el('p', 'empty-note', 'Nobody blocked.')); return; }
      users.forEach(function (u) {
        const row = el('div', 'list-row');
        row.append(el('span', null, displayNameOf(u) + (u.username ? ' (@' + u.username + ')' : '')));
        const btn = el('button', 'btn btn-outline btn-small', 'Unblock');
        btn.type = 'button';
        btn.addEventListener('click', async function () {
          try { await Store.unblockUser(u.id); renderBlocked(); refreshFeedView(); toast('User unblocked.'); }
          catch (e) { toast('Could not unblock: ' + friendlyError(e, 'unblocking')); }
        });
        row.append(btn);
        list.append(row);
      });
    } catch (e) {
      list.append(el('p', 'empty-note', 'Could not load blocked users (' + friendlyError(e, 'loading blocked users') + ').'));
    }
  }

  async function renderRequests() {
    const inList = $('incomingRequests'); const outList = $('outgoingRequests');
    if (!inList || !outList) return;
    inList.replaceChildren(); outList.replaceChildren();
    if (!Store.configured || !Store.sb || !Store.user) {
      inList.append(el('p', 'empty-note', 'Sign in to see follow requests.'));
      return;
    }
    try {
      const incoming = await Store.listIncomingRequests();
      if (!incoming.length) { inList.append(el('p', 'empty-note', 'No pending follow requests.')); }
      else {
        const profiles = await Store.getProfilesByIds(incoming.map(function (r) { return r.requester_id; }));
        const byUserId = {}; profiles.forEach(function (p) { byUserId[p.id] = p; });
        incoming.forEach(function (r) {
          const row = el('div', 'list-row');
          row.append(el('span', null, displayNameOf(byUserId[r.requester_id]) + ' wants to follow you · ' + timeAgo(r.created_at)));
          const ok = el('button', 'btn btn-outline btn-small', 'Accept');
          ok.type = 'button';
          ok.addEventListener('click', async function () {
            try { await Store.respondRequest(r.id, true); renderRequests(); toast('Follow request accepted.'); }
            catch (e) { toast('Could not accept: ' + friendlyError(e, 'accepting')); }
          });
          const no = el('button', 'btn btn-outline btn-small', 'Decline');
          no.type = 'button';
          no.addEventListener('click', async function () {
            try { await Store.respondRequest(r.id, false); renderRequests(); }
            catch (e) { toast('Could not decline: ' + friendlyError(e, 'declining')); }
          });
          row.append(ok, no);
          inList.append(row);
        });
      }
      const outgoing = await Store.listOutgoingRequests();
      if (!outgoing.length) { outList.append(el('p', 'empty-note', 'No follow requests waiting for an answer.')); }
      else {
        const profiles = await Store.getProfilesByIds(outgoing.map(function (r) { return r.target_id; }));
        const byUserId = {}; profiles.forEach(function (p) { byUserId[p.id] = p; });
        outgoing.forEach(function (r) {
          const row = el('div', 'list-row');
          row.append(el('span', null, 'Waiting on ' + displayNameOf(byUserId[r.target_id]) + ' · ' + timeAgo(r.created_at)));
          const cancel = el('button', 'btn btn-outline btn-small', 'Cancel');
          cancel.type = 'button';
          cancel.addEventListener('click', async function () {
            try { await Store.cancelRequest(r.id); renderRequests(); }
            catch (e) { toast('Could not cancel: ' + friendlyError(e, 'cancelling')); }
          });
          row.append(cancel);
          outList.append(row);
        });
      }
    } catch (e) {
      inList.append(el('p', 'empty-note', 'Could not load requests (' + friendlyError(e, 'loading requests') + ').'));
    }
  }

  async function renderSightings() {
    const list = $('sightingsList'); list.replaceChildren();
    if (!Store.configured || !Store.sb) { $('sightingsEmpty').hidden = false; return; }
    try {
      const rows = await Store.listApprovedSightings();
      $('sightingsEmpty').hidden = rows.length > 0;
      rows.forEach(function (r) {
        const item = el('div', 'list-row');
        const s = r.species_id ? byId[r.species_id] : null;
        item.append(el('span', null, (s ? s.name : 'Unknown species') + ' · ' + (r.country_code || '') + (r.observed_date ? ' · seen ' + r.observed_date : '') + ' · ' + timeAgo(r.created_at)));
        list.append(item);
      });
    } catch (e) {
      $('sightingsEmpty').hidden = false;
      $('sightingsEmpty').textContent = 'Could not load sightings (' + friendlyError(e, 'loading sightings') + ').';
    }
  }

  async function renderNotifications() {
    const list = $('notificationsList'); list.replaceChildren();
    if (!Store.configured || !Store.sb || !Store.user) { $('notificationsEmpty').hidden = false; return; }
    try {
      const rows = await Store.listNotifications();
      $('notificationsEmpty').hidden = rows.length > 0;
      rows.forEach(function (n) {
        const item = el('div', 'list-row');
        item.append(el('span', null, (n.title || '') + (n.body ? ' — ' + n.body : '')));
        item.append(el('span', 'count', timeAgo(n.created_at)));
        list.append(item);
      });
      await Store.markNotificationsRead().catch(function () {});
    } catch (e) {
      $('notificationsEmpty').hidden = false;
      $('notificationsEmpty').textContent = 'Could not load notifications (' + friendlyError(e, 'loading notifications') + ').';
    }
  }

  async function updateMessagesBadge() {
    const badge = $('messagesUnreadBadge');
    if (!badge) return;
    badge.hidden = true;
    if (!Store.configured || !Store.sb || !Store.user) return;
    try {
      const n = await Store.unreadMessageCount();
      if (n > 0) { badge.hidden = false; badge.textContent = n > 99 ? '99+' : String(n); }
      const card = $('messagesUnreadCount');
      if (card) card.textContent = n > 0 ? n + ' unread message' + (n === 1 ? '' : 's') + ' — open your inbox.' : 'No unread messages.';
    } catch (e) { /* badge is a nicety; the inbox still works */ }
  }

  async function renderModeration() {
    const section = $('moderationSection');
    if (!Store.isMod()) { section.hidden = true; return; }
    section.hidden = false;
    const list = $('moderationList'); list.replaceChildren();
    try {
      const reports = await Store.listOpenReports();
      if (!reports.length) { list.append(el('p', 'empty-note', 'No open reports.')); return; }
      reports.forEach(function (r) {
        const row = el('div', 'list-row');
        row.append(el('span', null, r.target_type + ' · ' + String(r.target_id).slice(0, 12) + '… — ' + r.reason));
        const resolveBtn = el('button', 'btn btn-outline btn-small', 'Resolve');
        resolveBtn.type = 'button';
        resolveBtn.addEventListener('click', async function () {
          try { await Store.resolveReport(r.id, 'resolved'); renderModeration(); toast('Report resolved.'); } catch (e) { toast('Could not resolve: ' + friendlyError(e, 'resolving')); }
        });
        const dismissBtn = el('button', 'btn btn-outline btn-small', 'Dismiss');
        dismissBtn.type = 'button';
        dismissBtn.addEventListener('click', async function () {
          try { await Store.resolveReport(r.id, 'dismissed'); renderModeration(); } catch (e) { toast('Could not dismiss: ' + friendlyError(e, 'dismissing')); }
        });
        row.append(resolveBtn, dismissBtn);
        list.append(row);
      });
    } catch (e) {
      list.append(el('p', 'empty-note', 'Could not load reports (' + friendlyError(e, 'loading reports') + ').'));
    }
  }

  // ---------- init ----------
  function init() {
    const menuBtn = $('menuToggle');
    if (menuBtn) menuBtn.addEventListener('click', function () {
      const nav = $('mainNav'); const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      
    });

    document.querySelectorAll('.tab-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
        document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
        btn.classList.add('active');
        $('tab-' + btn.dataset.tab).classList.add('active');
        if (btn.dataset.tab === 'notifications') renderNotifications();
        if (btn.dataset.tab === 'sightings') renderSightings();
        if (btn.dataset.tab === 'requests') renderRequests();
        if (btn.dataset.tab === 'messages') updateMessagesBadge();
      });
    });

    const loadMoreBtn = $('loadMoreBtn');
    if (loadMoreBtn) loadMoreBtn.addEventListener('click', function () { renderFeed(false); });

    const markAllReadBtn = $('markAllReadBtn');
    if (markAllReadBtn) markAllReadBtn.addEventListener('click', async function () {
      try { await Store.markNotificationsRead(); renderNotifications(); toast('All notifications marked as read.'); }
      catch (e) { toast('Could not update: ' + friendlyError(e, 'marking read')); }
    });

    // Sighting form selects
    const speciesSel = $('sightingSpecies');
    SPECIES.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (s) {
      const o = el('option', null, s.name + ' (' + s.scientific + ')'); o.value = s.id; speciesSel.append(o);
    });
    const countrySel = $('sightingCountry');
    Object.keys(COUNTRY_CODE).sort().forEach(function (c) { const o = el('option', null, c); o.value = c; countrySel.append(o); });
    $('sightingDate').value = new Date().toISOString().slice(0, 10);

    // Real photo uploads (V6.0 Phase B): the old "paste an image URL"
    // inputs are replaced by upload widgets (file picker + drag-and-drop
    // + preview + indeterminate progress + cancel). The widgets are built
    // here so they exist before the submit handlers below read them.
    var postImageWidget = null;
    var sightingPhotoWidget = null;
    var StorageApi = window.SnakeMeniaStorage || null;
    if ($('postImageUrl')) {
      postImageWidget = createUploadWidget($('postImageUrl'), 'post-images', StorageApi ? StorageApi.uploadPostImage : null, 'Photo');
    }
    if ($('sightingPhoto')) {
      sightingPhotoWidget = createUploadWidget($('sightingPhoto'), 'sighting-photos', StorageApi ? StorageApi.uploadSightingPhoto : null, 'Photo');
    }

    // Visibility selector (V7.0, migration 013): injected into the
    // composer form via JS — the form itself lives in community.html.
    // 'followers' = followers only; 'private' = only me (and moderators).
    var visSel = null;
    if ($('composerForm')) {
      visSel = document.createElement('select');
      visSel.id = 'postVisibility';
      visSel.className = 'field';
      visSel.setAttribute('aria-label', 'Who can see this post');
      [['public', 'Public — everyone'], ['followers', 'Followers only'], ['private', 'Only me']].forEach(function (pair) {
        const o = document.createElement('option');
        o.value = pair[0]; o.textContent = pair[1];
        visSel.append(o);
      });
      $('composerForm').append(visSel);
    }

    $('composerForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!Store.user) { toast('Sign in to post.'); return; }
      if (!canPost()) { toast('Please wait a moment before posting again (1 post per 30 seconds).'); return; }
      if (postImageWidget && postImageWidget.isUploading()) { toast('Your photo is still uploading — please wait a moment.'); return; }
      const content = $('postText').value.trim();
      const imageUrl = postImageWidget ? postImageWidget.getRef() : null;
      const visibility = visSel ? visSel.value : 'public';
      if (!content || content.length > 2000) return;
      try {
        await Store.createPost(content, imageUrl, visibility);
        lastPostAt = Date.now();
        $('postText').value = '';
        if (postImageWidget) postImageWidget.reset();
        renderFeed(true);
        toast('Posted to the community.');
      } catch (err) { toast('Could not post: ' + friendlyError(err, 'posting')); }
    });

    $('sightingForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!Store.user) { toast('Sign in to submit a sighting.'); return; }
      if (sightingPhotoWidget && sightingPhotoWidget.isUploading()) { toast('Your photo is still uploading — please wait a moment.'); return; }
      const speciesId = $('sightingSpecies').value;
      const country = $('sightingCountry').value;
      const seenDate = $('sightingDate').value;
      const notes = $('sightingNotes').value.trim();
      const photo = sightingPhotoWidget ? sightingPhotoWidget.getRef() : null;
      try {
        await Store.submitSighting(speciesId, country, seenDate, notes, photo);
        $('sightingNotes').value = '';
        if (sightingPhotoWidget) sightingPhotoWidget.reset();
        $('sightingStatusNote').textContent = 'submitted — pending review';
        toast('Sighting submitted for expert review.');
      } catch (err) { toast('Could not submit: ' + friendlyError(err, 'submitting')); }
    });

    let searchTimer = null;
    $('userSearch').addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(async function () {
        const q = $('userSearch').value.trim();
        const box = $('userSearchResults'); box.replaceChildren();
        if (!Store.configured || !Store.sb || q.length < 2) return;
        try {
          const users = await Store.searchUsers(q);
          // The viewer's own row is always shown when the query matches it,
          // even if the viewer's profile is private (search only returns
          // public profiles).
          if (Store.profile) {
            const mine = (Store.profile.display_name || '') + ' ' + (Store.profile.username || '');
            if (mine.toLowerCase().indexOf(q.toLowerCase()) !== -1 && !users.some(function (u) { return u.id === Store.profile.id; })) {
              users.unshift({ id: Store.profile.id, username: Store.profile.username, display_name: Store.profile.display_name, is_public: Store.profile.is_public, self: true });
            }
          }
          if (!users.length) { box.append(el('p', 'empty-note', 'No users found.')); return; }
          for (const u of users) {
            const row = el('div', 'list-row');
            row.append(el('span', null, displayNameOf(u) + (u.username ? ' (@' + u.username + ')' : '') + (u.self ? ' — you' : '')));
            if (Store.user && !u.self) {
              const state = await Store.followState(u.id).catch(function () { return 'none'; });
              const btn = el('button', 'btn btn-outline btn-small', state === 'following' ? 'Unfollow' : state === 'requested' ? 'Requested' : 'Follow');
              btn.type = 'button';
              if (state === 'requested') btn.disabled = true;
              btn.addEventListener('click', async function () {
                try {
                  if (state === 'following') { await Store.unfollow(u.id); btn.textContent = 'Follow'; }
                  else {
                    const r = await Store.follow(u.id);
                    if (r.kind === 'request') { btn.textContent = 'Requested'; btn.disabled = true; toast('Follow request sent.'); }
                    else { btn.textContent = 'Unfollow'; toast('Following.'); }
                  }
                } catch (err) { toast('Could not update follow: ' + friendlyError(err, 'following')); }
              });
              row.append(btn);
              const msgLink = document.createElement('a');
              msgLink.href = 'messages.html?peer=' + encodeURIComponent(u.id);
              msgLink.className = 'btn btn-outline btn-small';
              msgLink.textContent = 'Message';
              msgLink.style.textDecoration = 'none';
              row.append(msgLink);
            }
            box.append(row);
          }
        } catch (err) { box.append(el('p', 'empty-note', 'Search failed (' + friendlyError(err, 'searching') + ').')); }
      }, 300);
    });

    renderSaved();
    renderBlocked();

    window.addEventListener('hashchange', function () {
      const id = postIdFromHash();
      if (id) renderSinglePost(id);
      else if (Store.configured) renderFeed(true);
    });

    // Supabase bootstrap
    (async function () {
      const ok = await Store.init();
      if (!ok || !Store.configured) return; // notice already explains the state
      const notice = $('communityNotice');
      notice.classList.add('ok');
      notice.innerHTML = '';
      notice.append(el('b', null, 'Community connected. '), document.createTextNode('Posts, comments, reactions, follows and sightings are stored in Supabase.'));
      if (Store.user) {
        const auth = $('authNotice');
        auth.hidden = false;
        auth.textContent = 'Signed in as ' + (Store.user.email || 'member') + (Store.role !== 'user' ? ' · role: ' + Store.role : '') + '.';
        $('postSubmitBtn').disabled = false;
        $('sightingSubmitBtn').disabled = false;
        $('composerHint').textContent = 'Posting as ' + displayNameOf(Store.profile) + '. Posts are public to the community. Be kind, cite sources, and never share precise locations of endangered species.';
        renderModeration();
        renderSaved();
        renderBlocked();
        updateMessagesBadge();
      } else {
        $('composerHint').textContent = 'Supabase is connected, but you are not signed in. Sign in from the encyclopedia to post.';
      }
      const singleId = postIdFromHash();
      if (singleId) renderSinglePost(singleId); else renderFeed(true);
      renderSightings();

      // Refresh only when the signed-in state actually changes (sign-in/out in
      // another tab). INITIAL_SESSION / TOKEN_REFRESHED must not reload.
      // Unsubscribed on pagehide.
      var wasSignedIn = !!Store.user;
      var communityUnsub = window.SnakeMeniaAuth.onAuthChange(function (session) {
        if (!!session !== wasSignedIn) window.location.reload();
      });
      window.addEventListener('pagehide', function () { if (communityUnsub) { communityUnsub(); communityUnsub = null; } });
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
