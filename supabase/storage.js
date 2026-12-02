// Snake Menia Premium — Supabase Storage helper (frontend)
// Buckets (see supabase/migrations/006_storage.sql — authoritative — and
// the human-readable mirror supabase/storage_policies.sql):
//   * avatars         — PUBLIC bucket, owner-only write, 2 MB limit.
//   * post-images     — PRIVATE bucket, 5 MB limit. Reads go through
//                       signed URLs (getSignedUrl); there is no public URL.
//   * sighting-photos — PRIVATE bucket, 5 MB limit. Same signed-URL flow.
// Client-side validation only — the real enforcement is the Storage RLS
// policies in 006 (users write only inside their own user-id folder;
// suspended users cannot upload; private buckets have no public SELECT).
// All functions return { configured: false } when Supabase is not configured.
// The service-role key is never used here or anywhere in the frontend.
//
// Privacy notes:
//   * Uploaded paths are "<user-id>/<uuid>.<ext>" — never a user-controlled
//     filename, so no path traversal and no personal data in the path.
//   * Before upload, every image is re-encoded through a <canvas> (JPEG
//     quality 0.85, PNG/WebP lossless-ish re-encode). Re-encoding drops
//     EXIF/GPS/camera metadata. If the browser cannot do the canvas
//     re-encode, the upload is REFUSED with an honest error rather than
//     uploading the raw file with its metadata attached.
//   * Per-user quota: 50 MB per calendar month, tracked in upload_usage
//     (004_ext_schema.sql). The client checks it before uploading, but the
//     authoritative enforcement is a server-side trigger on storage.objects
//     — see SECURITY_REPORT.md for the follow-up DDL (no such trigger
//     exists yet, so until it is applied the client check is best-effort
//     and a determined user could bypass it; the RLS policies still cap
//     file size per file and restrict who can write).
(function () {
  'use strict';

  var LIMITS = {
    'avatars': 2 * 1024 * 1024,        // 2 MB
    'post-images': 5 * 1024 * 1024,    // 5 MB
    'sighting-photos': 5 * 1024 * 1024 // 5 MB
  };
  var MAX_BYTES = 5 * 1024 * 1024; // largest per-file limit across buckets
  var QUOTA_BYTES = 50 * 1024 * 1024; // 50 MB per user per calendar month
  var SIGNED_URL_TTL_SECONDS = 3600; // 1 hour
  var PRIVATE_BUCKETS = ['post-images', 'sighting-photos'];
  var ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  var ALLOWED_EXTS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

  function isPrivateBucket(bucket) {
    return PRIVATE_BUCKETS.indexOf(bucket) !== -1;
  }

  function validateFile(file, bucket) {
    if (!file) return 'No file provided.';
    if (ALLOWED_TYPES.indexOf(file.type) === -1) {
      return 'Only JPEG, PNG and WebP images are allowed (got ' + (file.type || 'unknown type') + ').';
    }
    var limit = LIMITS[bucket] || MAX_BYTES;
    if (file.size > limit) {
      return 'Image is too large (' + (file.size / 1024 / 1024).toFixed(1) + ' MB). Maximum for this upload is ' + (limit / 1024 / 1024) + ' MB.';
    }
    return null;
  }

  // File signatures (magic bytes). WebP is RIFF....WEBP (bytes 8-11).
  // validateFile() above checks the DECLARED type and size; this checks the
  // actual file contents, so a renamed executable cannot pass as a JPEG.
  var MAGIC = {
    'image/jpeg': { offset: 0, bytes: [0xFF, 0xD8, 0xFF] },
    'image/png': { offset: 0, bytes: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A] },
    'image/webp': { offset: 0, bytes: [0x52, 0x49, 0x46, 0x46], extra: { offset: 8, bytes: [0x57, 0x45, 0x42, 0x50] } }
  };

  function signatureMatches(bytes, spec) {
    for (var i = 0; i < spec.bytes.length; i++) {
      if (bytes[spec.offset + i] !== spec.bytes[i]) return false;
    }
    return true;
  }

  // Async: reads the first 12 bytes and verifies they match the declared
  // type's magic bytes. Returns an error string, or null when the content
  // looks right. Returns null (does not block) when the file cannot be read
  // in this browser — the bucket's allowed_mime_types remain the backstop.
  async function validateFileContent(file) {
    if (!file || !file.slice || typeof file.slice(0, 12).arrayBuffer !== 'function') return null;
    var spec = MAGIC[file.type];
    if (!spec) return 'Unsupported image type.';
    try {
      var buf = await file.slice(0, 12).arrayBuffer();
      var bytes = new Uint8Array(buf);
      if (!signatureMatches(bytes, spec)) return 'File contents do not match its declared type (' + file.type + '). The file may be renamed or corrupt.';
      if (spec.extra && !signatureMatches(bytes, spec.extra)) return 'File contents do not match its declared type (WebP).';
      return null;
    } catch (e) {
      return null;
    }
  }

  function extFor(file) {
    if (ALLOWED_EXTS[file.type]) return ALLOWED_EXTS[file.type];
    return 'jpg';
  }

  function uuid() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
    // Fallback for old browsers: not a security token, just a unique path segment.
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  // Re-encode an image through a <canvas> to strip EXIF/GPS/camera
  // metadata. Returns a Promise of a File (or the re-encoded Blob when
  // File is unavailable). Rejects — never resolves with the raw file —
  // when the browser cannot do the re-encode, so metadata is never
  // uploaded by accident.
  function stripMetadata(file) {
    return new Promise(function (resolve, reject) {
      if (typeof document === 'undefined' || typeof Image === 'undefined') {
        reject(new Error('This browser cannot strip photo metadata, so the upload was refused instead of uploading the original file with its GPS/camera data.'));
        return;
      }
      var canvas;
      var ctx = null;
      try {
        canvas = document.createElement('canvas');
        ctx = canvas.getContext && canvas.getContext('2d');
      } catch (e) {
        ctx = null;
      }
      if (!ctx || typeof canvas.toBlob !== 'function') {
        reject(new Error('This browser cannot strip photo metadata, so the upload was refused instead of uploading the original file with its GPS/camera data.'));
        return;
      }
      var objectUrl;
      try {
        objectUrl = URL.createObjectURL(file);
      } catch (e) {
        reject(new Error('This browser cannot strip photo metadata, so the upload was refused instead of uploading the original file with its GPS/camera data.'));
        return;
      }
      var img = new Image();
      img.onload = function () {
        try {
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          ctx.drawImage(img, 0, 0);
          canvas.toBlob(function (blob) {
            try { URL.revokeObjectURL(objectUrl); } catch (e) { /* ignore */ }
            if (!blob) {
              reject(new Error('Photo metadata could not be stripped, so the upload was refused.'));
              return;
            }
            // Preserve a File when the platform supports it; the path is
            // built from the MIME type anyway, never from file.name.
            if (typeof File !== 'undefined') {
              resolve(new File([blob], 'upload.' + extFor(file), { type: blob.type || file.type }));
            } else {
              resolve(blob);
            }
          }, file.type, 0.85);
        } catch (e) {
          try { URL.revokeObjectURL(objectUrl); } catch (err) { /* ignore */ }
          reject(new Error('Photo metadata could not be stripped, so the upload was refused.'));
        }
      };
      img.onerror = function () {
        try { URL.revokeObjectURL(objectUrl); } catch (e) { /* ignore */ }
        reject(new Error('That image file could not be read.'));
      };
      img.src = objectUrl;
    });
  }

  // First day of the current calendar month, as a YYYY-MM-DD date string
  // (upload_usage.period_start is a date; the accounting trigger uses
  // date_trunc('month', ...) — see SECURITY_REPORT.md).
  function currentPeriodStart() {
    var d = new Date();
    var m = d.getMonth() + 1;
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-01';
  }

  // Read this user's upload usage for the current month.
  // Returns { configured, used, quota, remaining } or { configured, error }.
  // The rows only exist once the server-side accounting trigger (follow-up
  // DDL in SECURITY_REPORT.md) has run; with no rows, used is 0 — the
  // client check is best-effort until that trigger exists.
  async function getUploadUsage() {
    var Auth = window.SnakeMeniaAuth;
    if (!Auth || !Auth.isConfigured()) return { configured: false };
    try {
      var sb = await Auth.loadClient();
      var res = await sb.from('upload_usage')
        .select('bytes_used')
        .gte('period_start', currentPeriodStart());
      if (res.error) return { configured: true, error: res.error.message };
      var used = 0;
      (res.data || []).forEach(function (row) { used += (row.bytes_used || 0); });
      return { configured: true, used: used, quota: QUOTA_BYTES, remaining: Math.max(0, QUOTA_BYTES - used) };
    } catch (e) {
      return { configured: true, error: (e && e.message) || 'Could not check upload quota.' };
    }
  }

  // Signed URL for a private-bucket object. The URL itself is the
  // capability: anyone holding it can read that one file until it expires,
  // so never log it, never put it in a service-worker cache, and never
  // store it as the permanent reference — store the storage path
  // ("<user-id>/<uuid>.ext") and mint a fresh signed URL when rendering.
  async function getSignedUrl(bucket, path, expiresInSeconds) {
    var Auth = window.SnakeMeniaAuth;
    if (!Auth || !Auth.isConfigured()) return { configured: false };
    if (!path || typeof path !== 'string') return { configured: true, error: 'No file path given.' };
    try {
      var sb = await Auth.loadClient();
      var res = await sb.storage.from(bucket).createSignedUrl(path, expiresInSeconds || SIGNED_URL_TTL_SECONDS);
      if (res.error) return { configured: true, error: res.error.message };
      return { configured: true, url: res.data ? res.data.signedUrl : null };
    } catch (e) {
      return { configured: true, error: (e && e.message) || 'Could not create a signed URL.' };
    }
  }

  // Private-bucket upload with full client-side checks:
  // type + per-bucket size, monthly quota, EXIF/GPS stripping, then upload
  // to a user-scoped path "<user-id>/<uuid>.<ext>" (never a user filename).
  // Returns { configured, path, url } where url is a 1-hour signed URL for
  // private buckets.
  //
  // STABLE REFERENCE FORMAT (V6.0): store the object as
  //   "storage:<bucket>:<path>"   e.g. "storage:post-images:<user-id>/post-<uuid>.jpg"
  // in post_media.image_url / posts.image_url / sightings.photo_url /
  // profiles.avatar_url (avatars are public, but the same format keeps
  // every reference uniform). NEVER store the signed URL — it expires in
  // an hour. At display time, resolveDisplayUrl() mints a fresh signed URL
  // for private buckets (or returns the public URL for avatars).
  // The "storage:" prefix is also recognised by the orphan cleanup in
  // migration 006 (position() matching on the object name still finds the
  // path inside the reference), and migration 008 (DB agent) will split
  // these into dedicated bucket/path columns — see ADMIN_GUIDE.md.
  // Legacy http(s) URLs (typed into the old composer) still resolve
  // directly, so old posts keep working.
  async function uploadPrivate(bucket, file, folder) {
    var Auth = window.SnakeMeniaAuth;
    if (!Auth || !Auth.isConfigured()) return { configured: false };
    var problem = validateFile(file, bucket);
    if (problem) return { configured: true, error: problem };
    var contentProblem = await validateFileContent(file);
    if (contentProblem) return { configured: true, error: contentProblem };
    try {
      var usage = await getUploadUsage();
      if (usage.error) return { configured: true, error: 'Upload quota could not be checked: ' + usage.error };
      if (typeof usage.used === 'number' && usage.used + file.size > QUOTA_BYTES) {
        return { configured: true, error: 'Monthly upload quota exceeded (' + (QUOTA_BYTES / 1024 / 1024) + ' MB per month; ' + (usage.used / 1024 / 1024).toFixed(1) + ' MB already used).' };
      }
      var clean;
      try {
        clean = await stripMetadata(file);
      } catch (e) {
        return { configured: true, error: (e && e.message) || 'Photo metadata could not be stripped, so the upload was refused.' };
      }
      var sb = await Auth.loadClient();
      var session = await Auth.getSession();
      if (!session || !session.session) return { configured: true, error: 'You must be signed in to upload.' };
      var userId = session.session.user.id;
      var path = userId + '/' + (folder || '') + uuid() + '.' + extFor(file);
      var res = await sb.storage.from(bucket).upload(path, clean, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type
      });
      if (res.error) return { configured: true, error: res.error.message };
      if (isPrivateBucket(bucket)) {
        var signed = await getSignedUrl(bucket, path, SIGNED_URL_TTL_SECONDS);
        if (signed.error) return { configured: true, path: path, url: null, error: 'Uploaded, but a view link could not be created: ' + signed.error };
        return { configured: true, path: path, url: signed.url, private: true };
      }
      var pub = sb.storage.from(bucket).getPublicUrl(path);
      return { configured: true, path: path, url: pub.data ? pub.data.publicUrl : null };
    } catch (e) {
      return { configured: true, error: (e && e.message) || 'Upload failed.' };
    }
  }

  // Avatar upload: public bucket, so a public URL is returned.
  async function uploadAvatar(file) {
    return uploadPrivate('avatars', file, 'avatar-');
  }

  // Post / sighting uploads: private buckets, signed URL returned.
  async function uploadPostImage(file) {
    return uploadPrivate('post-images', file, 'post-');
  }

  async function uploadSightingPhoto(file) {
    return uploadPrivate('sighting-photos', file, 'sighting-');
  }

  // Build a stable storage reference from an upload result:
  // "storage:<bucket>:<path>". Store THIS, never the signed URL.
  function makeStorageRef(bucket, path) {
    return 'storage:' + bucket + ':' + path;
  }

  // Parse a stored reference. Returns { bucket, path } for
  // "storage:<bucket>:<path>", or null for anything else.
  function parseStorageRef(ref) {
    if (!ref || typeof ref !== 'string') return null;
    var m = ref.match(/^storage:([a-z0-9-]+):(.+)$/);
    if (!m) return null;
    return { bucket: m[1], path: m[2] };
  }

  // Resolve a stored image reference to a displayable URL.
  //   * "storage:<bucket>:<path>" → fresh signed URL (private buckets) or
  //     public URL (avatars bucket). Returns { ok:true, url }.
  //   * http(s) URL (legacy, typed into the old composer) → returned as-is
  //     with { ok:true, url, legacy:true }.
  //   * anything else → { ok:false, error } — the caller must not render
  //     it (a bare path is not a URL and would only show a broken image).
  // Never logs or caches the signed URL.
  async function resolveDisplayUrl(ref) {
    var parsed = parseStorageRef(ref);
    if (parsed) {
      if (!isPrivateBucket(parsed.bucket)) {
        var Auth = window.SnakeMeniaAuth;
        if (!Auth || !Auth.isConfigured()) return { ok: false, error: 'not-configured' };
        try {
          var sb = await Auth.loadClient();
          var pub = sb.storage.from(parsed.bucket).getPublicUrl(parsed.path);
          return { ok: true, url: pub.data ? pub.data.publicUrl : null };
        } catch (e) {
          return { ok: false, error: (e && e.message) || 'Could not build a public URL.' };
        }
      }
      var signed = await getSignedUrl(parsed.bucket, parsed.path, SIGNED_URL_TTL_SECONDS);
      if (signed.error) return { ok: false, error: signed.error };
      if (!signed.configured) return { ok: false, error: 'not-configured' };
      return { ok: true, url: signed.url };
    }
    if (typeof ref === 'string' && /^https?:\/\//i.test(ref)) return { ok: true, url: ref, legacy: true };
    return { ok: false, error: 'Not a storage reference or a web URL.' };
  }

  // Delete a file. Users can only delete their own files (enforced by RLS);
  // admins may delete any file for moderation (enforced by RLS).
  // Callers must also delete the referencing row (post_media, sightings
  // photo, avatar_url) or the file becomes an orphan for cleanup.
  async function deleteFile(bucket, path) {
    var Auth = window.SnakeMeniaAuth;
    if (!Auth || !Auth.isConfigured()) return { configured: false };
    try {
      var sb = await Auth.loadClient();
      var res = await sb.storage.from(bucket).remove([path]);
      if (res.error) return { configured: true, error: res.error.message };
      return { configured: true, deleted: true };
    } catch (e) {
      return { configured: true, error: (e && e.message) || 'Delete failed.' };
    }
  }

  window.SnakeMeniaStorage = {
    uploadAvatar: uploadAvatar,
    uploadPostImage: uploadPostImage,
    uploadSightingPhoto: uploadSightingPhoto,
    uploadPrivate: uploadPrivate,
    getSignedUrl: getSignedUrl,
    makeStorageRef: makeStorageRef,
    parseStorageRef: parseStorageRef,
    resolveDisplayUrl: resolveDisplayUrl,
    getUploadUsage: getUploadUsage,
    validateFile: validateFile,
    validateFileContent: validateFileContent,
    deleteFile: deleteFile,
    LIMITS: LIMITS,
    MAX_BYTES: MAX_BYTES,
    QUOTA_BYTES: QUOTA_BYTES,
    ALLOWED_TYPES: ALLOWED_TYPES
  };
})();
