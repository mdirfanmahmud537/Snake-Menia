// Snake Menia Premium — storage helper test (jsdom, Supabase UNCONFIGURED)
// Run: node tests/storage.test.js  (standalone; not yet in tests/run-all.js —
// the test-infra owner registers suites there)
// Repo copy of /tmp/test_storage.js; paths made relative.
// Verifies supabase/storage.js (V5.0 private-bucket rewrite) WITHOUT a live
// backend: file-type rejection, per-bucket size limits, monthly quota
// refusal, EXIF-strip re-encode (canvas) + refusal when canvas is
// unavailable, user-scoped uuid paths (never the user filename), signed-URL
// flow for private buckets vs public URL for avatars, getSignedUrl and
// getUploadUsage shapes. Live Storage RLS is NOT tested here (hosted-only).
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('jsdom');
const REPO = require('path').resolve(__dirname, '..') + '/'; // repo root (this file lives in tests/)
const USER_ID = '11111111-1111-1111-1111-111111111111';

let pass = 0, fail = 0;
function check(name, ok, extra) {
  console.log((ok ? 'PASS' : 'FAIL') + ' — ' + name + (extra ? ' | ' + extra : ''));
  ok ? pass++ : fail++;
}

// Fake supabase client with call recording. usageRows feeds upload_usage.
function makeFakeSb(rec, usageRows) {
  const storageFrom = (bucket) => ({
    upload: async (path, file, opts) => {
      rec.uploads.push({ bucket, path, size: file.size, type: file.type, opts });
      return { error: null };
    },
    createSignedUrl: async (path, ttl) => {
      rec.signed.push({ bucket, path, ttl });
      return { data: { signedUrl: 'https://example.invalid/signed/' + bucket + '/' + path + '?ttl=' + ttl }, error: null };
    },
    getPublicUrl: (path) => {
      rec.publicUrls.push({ bucket, path });
      return { data: { publicUrl: 'https://example.invalid/public/' + bucket + '/' + path } };
    },
    remove: async (paths) => { rec.removed.push({ bucket, paths }); return { error: null }; }
  });
  return {
    storage: { from: storageFrom },
    from: (table) => {
      if (table !== 'upload_usage') throw new Error('unexpected table ' + table);
      return {
        select: () => ({
          gte: async () => ({ data: usageRows || [], error: null })
        })
      };
    }
  };
}

function boot({ canvasStub, usageRows, configured } = {}) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => {
    const msg = String((e && e.message) || e);
    if (/Not implemented: (HTMLCanvasElement|navigation)/.test(msg)) return; // expected in jsdom
    errors.push(msg);
  });
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc
  });
  const { window } = dom;
  const rec = { uploads: [], signed: [], publicUrls: [], removed: [] };
  const fakeSb = makeFakeSb(rec, usageRows);
  window.SnakeMeniaAuth = {
    isConfigured: () => configured !== false,
    loadClient: async () => fakeSb,
    getSession: async () => ({ session: { user: { id: USER_ID } } })
  };
  // URL helpers (jsdom's createObjectURL exists; stub to a fixed value).
  window.URL.createObjectURL = () => 'blob:fake';
  window.URL.revokeObjectURL = () => {};
  if (canvasStub) {
    // Fake canvas: getContext returns a ctx, toBlob hands back a 1-byte blob.
    window.HTMLCanvasElement.prototype.getContext = function () {
      return { drawImage() {} };
    };
    window.HTMLCanvasElement.prototype.toBlob = function (cb, type) {
      cb(new window.Blob(['x'], { type: type || 'image/jpeg' }));
    };
    // Fake Image: fires onload asynchronously with plausible dimensions.
    window.Image = class {
      constructor() { this.naturalWidth = 100; this.naturalHeight = 80; }
      set src(v) { setTimeout(() => { if (this.onload) this.onload(); }, 0); }
    };
  }
  const s = window.document.createElement('script');
  s.textContent = fs.readFileSync(REPO + 'supabase/storage.js', 'utf8');
  window.document.body.appendChild(s);
  return { window, rec, errors };
}

function mkFile(window, size, type, name) {
  // Files carry VALID magic bytes for their declared type: storage.js
  // sniffs the first 12 bytes (JPEG FF D8 FF, PNG signature,
  // WebP RIFF....WEBP) and rejects renamed/corrupt files. A zero-filled
  // "JPEG" is therefore correctly refused — build the prefix explicitly.
  const MAGIC = {
    'image/jpeg': [0xFF, 0xD8, 0xFF, 0xE0],
    'image/png': [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
    'image/webp': [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]
  };
  const bytes = new Uint8Array(size);
  (MAGIC[type] || []).forEach((b, i) => { bytes[i] = b; });
  return new window.File([bytes], name || 'photo.jpg', { type });
}

// A file whose declared type and actual bytes disagree (PNG bytes labelled JPEG).
function mkMismatchedFile(window) {
  const bytes = new Uint8Array(100);
  [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A].forEach((b, i) => { bytes[i] = b; });
  return new window.File([bytes], 'fake.jpg', { type: 'image/jpeg' });
}

async function run() {
  // ---------- stubbed-canvas window: happy paths + validation ----------
  let { window, rec, errors } = boot({ canvasStub: true });
  const Storage = window.SnakeMeniaStorage;
  check('storage.js loads, exports present', !!Storage && typeof Storage.uploadPrivate === 'function'
    && typeof Storage.getSignedUrl === 'function' && typeof Storage.getUploadUsage === 'function');
  check('no jsdom errors on load', errors.length === 0, errors.join('; '));

  // 1. SVG rejected (executables / vector formats never reach the bucket).
  let r = await Storage.uploadPostImage(mkFile(window, 100, 'image/svg+xml', 'evil.svg'));
  check('SVG file rejected', !!r.error && /JPEG, PNG/.test(r.error), r.error);
  check('SVG rejection happened before any upload call', rec.uploads.length === 0);

  // 1b. Content sniffing: PNG bytes labelled as JPEG are refused.
  r = await Storage.uploadPostImage(mkMismatchedFile(window));
  check('renamed file (PNG bytes as image/jpeg) rejected by content check',
    !!r.error && /do not match its declared type/.test(r.error), r.error);
  check('content-mismatch rejection happened before any upload call', rec.uploads.length === 0);

  // 2. Per-bucket size limits: 3 MB is too big for avatars (2 MB) but fine for post-images (5 MB).
  const big3 = mkFile(window, 3 * 1024 * 1024 + 1, 'image/jpeg', 'big.jpg');
  r = await Storage.uploadAvatar(big3);
  check('3 MB avatar rejected (2 MB limit)', !!r.error && /2 MB/.test(r.error), r.error);
  const before = rec.uploads.length;
  r = await Storage.uploadPostImage(big3);
  check('3 MB post image accepted (5 MB limit)', !r.error && !!r.path, r.error || r.path);
  check('post upload recorded once', rec.uploads.length === before + 1);

  // 3. 6 MB post image rejected (> 5 MB).
  r = await Storage.uploadPostImage(mkFile(window, 6 * 1024 * 1024, 'image/jpeg', 'huge.jpg'));
  check('6 MB post image rejected (5 MB limit)', !!r.error && /5 MB/.test(r.error), r.error);

  // 4. Signed-URL path shape: user-scoped uuid path, never the user filename.
  const sneaky = mkFile(window, 100, 'image/jpeg', '../../etc/passwd.jpg');
  r = await Storage.uploadPostImage(sneaky);
  const pathRe = new RegExp('^' + USER_ID + '/post-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}\\.jpg$');
  check('post path is <user-id>/post-<uuid>.jpg', pathRe.test(r.path || ''), r.path);
  check('user filename never appears in the path', !/passwd|\.\./.test(r.path || ''));
  check('private upload returns a signed URL, not a public one',
    /^https:\/\/example\.invalid\/signed\/post-images\//.test(r.url || ''), r.url);
  check('signed URL minted with 3600s TTL', rec.signed.length > 0 && rec.signed[rec.signed.length - 1].ttl === 3600);
  check('EXIF strip: uploaded blob is the 1-byte canvas re-encode, not the original file',
    rec.uploads[rec.uploads.length - 1].size === 1, 'size=' + rec.uploads[rec.uploads.length - 1].size);

  // 5. Avatar upload uses a public URL and never mints a signed URL.
  const signedBefore = rec.signed.length;
  r = await Storage.uploadAvatar(mkFile(window, 100, 'image/png', 'avatar.png'));
  check('avatar upload returns a public URL', /^https:\/\/example\.invalid\/public\/avatars\//.test(r.url || ''), r.url);
  check('avatar upload mints no signed URL', rec.signed.length === signedBefore);

  // 6. getSignedUrl shape.
  r = await Storage.getSignedUrl('post-images', USER_ID + '/post-abc.jpg', 600);
  check('getSignedUrl returns a signed URL', /^https:\/\/example\.invalid\/signed\//.test(r.url || ''), r.url);
  check('getSignedUrl passes the requested TTL', rec.signed[rec.signed.length - 1].ttl === 600);

  // 7. getUploadUsage sums rows and reports quota.
  const u = await Storage.getUploadUsage();
  check('getUploadUsage reports used/quota/remaining', u.used === 0 && u.quota === 50 * 1024 * 1024 && u.remaining === 50 * 1024 * 1024,
    JSON.stringify(u));

  // ---------- quota refusal window ----------
  const q = boot({ canvasStub: true, usageRows: [{ bytes_used: 49 * 1024 * 1024 }] });
  const u2 = await q.window.SnakeMeniaStorage.getUploadUsage();
  check('quota usage sums to 49 MB', u2.used === 49 * 1024 * 1024, 'used=' + u2.used);
  r = await q.window.SnakeMeniaStorage.uploadPostImage(mkFile(q.window, 2 * 1024 * 1024, 'image/jpeg', 'x.jpg'));
  check('upload refused when 49 MB used + 2 MB file exceeds 50 MB quota',
    !!r.error && /quota/i.test(r.error), r.error);
  check('quota refusal happened before any upload call', q.rec.uploads.length === 0);

  // ---------- canvas-unavailable window: refuse, never upload raw ----------
  const n = boot({ canvasStub: false });
  r = await n.window.SnakeMeniaStorage.uploadPostImage(mkFile(n.window, 100, 'image/jpeg', 'x.jpg'));
  check('canvas unavailable: JPEG upload refused with metadata error',
    !!r.error && /metadata/i.test(r.error), r.error);
  check('canvas unavailable: no upload call was made', n.rec.uploads.length === 0);

  // ---------- unconfigured window ----------
  const off = boot({ canvasStub: true, configured: false });
  r = await off.window.SnakeMeniaStorage.uploadPostImage(mkFile(off.window, 100, 'image/jpeg', 'x.jpg'));
  check('unconfigured: upload returns { configured: false }', r.configured === false);
  r = await off.window.SnakeMeniaStorage.getSignedUrl('post-images', 'x/y.jpg');
  check('unconfigured: getSignedUrl returns { configured: false }', r.configured === false);

  console.log(`\nTOTAL: ${pass} passed, ${fail} failed`);
  return { pass, fail };
}

if (require.main === module) run().then(({ fail: f }) => process.exit(f ? 1 : 0));
module.exports = { run };
