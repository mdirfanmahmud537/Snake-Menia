// Snake Menia Premium — community + messaging tests (jsdom, Supabase UNCONFIGURED)
// Run: node tests/community.test.js  (standalone; also in tests/run-all.js)
// Repo copy of /tmp/test_community.js; paths made relative, wrapped as an
// exportable run() in the repo collector convention.
// Verifies honest disabled states, DB-backed saved posts / blocks (no
// localStorage social state), no removed-column references, and the
// messages page. Live community flows are NOT tested here (hosted-only).
'use strict';

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
let pass = 0;
let fail = 0;
const failures = [];
function check(name, ok, detail) {
  if (ok) { pass++; console.log('PASS  ' + name); }
  else { fail++; failures.push(name + (detail ? ' — ' + detail : '')); console.log('FAIL  ' + name + (detail ? ' — ' + detail : '')); }
}

const communityJs = fs.readFileSync(path.join(ROOT, 'community.js'), 'utf8');
const messagesJs = fs.readFileSync(path.join(ROOT, 'messages.js'), 'utf8');
const communityHtml = fs.readFileSync(path.join(ROOT, 'community.html'), 'utf8');
const messagesHtml = fs.readFileSync(path.join(ROOT, 'messages.html'), 'utf8');
const storageJs = fs.readFileSync(path.join(ROOT, 'supabase/storage.js'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

// Fake species for the sighting selects (data.js is not loaded here).
const SNAKES_STUB = 'window.SNAKES = [' +
  '{id:"king-cobra",name:"King Cobra",scientific:"Ophiophagus hannah",countries:["Bangladesh","India"]},' +
  '{id:"indian-cobra",name:"Indian Cobra",scientific:"Naja naja",countries:["Bangladesh","India","Pakistan"]}' +
  '];';

function loadPage(html, scriptSrc, stub) {
  const dom = new JSDOM(html, {
    url: 'http://localhost/community.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true
  });
  const { window } = dom;
  // Any network attempt is a test failure: unconfigured mode must not fetch.
  window.fetch = function () { throw new Error('unexpected fetch in unconfigured mode'); };
  window.eval(stub || '');
  window.eval(scriptSrc);
  return dom;
}

async function run() {
  pass = 0; fail = 0; failures.length = 0;
  // ---------- community page, unconfigured ----------
  const dom = loadPage(communityHtml, communityJs, SNAKES_STUB);
  const { window } = dom;
  const doc = window.document;
  await new Promise(function (r) { setTimeout(r, 50); }); // let init settle

  check('community: notice says Supabase not connected',
    /not connected yet/i.test(doc.getElementById('communityNotice').textContent));
  check('community: composer submit disabled when unconfigured',
    doc.getElementById('postSubmitBtn').disabled === true);
  check('community: sighting submit disabled when unconfigured',
    doc.getElementById('sightingSubmitBtn').disabled === true);
  check('community: feed shows honest empty state',
    doc.getElementById('feedEmpty').hidden === false &&
    /No posts yet/i.test(doc.getElementById('feedEmpty').textContent));
  check('community: sighting species select populated from data',
    doc.getElementById('sightingSpecies').options.length === 2);
  check('community: sighting country select populated (all 95 countries)',
    doc.getElementById('sightingCountry').options.length === 95);
  check('community: messages tab links to messages.html',
    !!doc.querySelector('#tab-messages a[href="messages.html"]'));
  check('community: requests tab + panels exist',
    !!doc.querySelector('[data-tab="requests"]') &&
    !!doc.getElementById('incomingRequests') && !!doc.getElementById('outgoingRequests'));
  check('community: blocked-users manager exists',
    !!doc.getElementById('blockedList'));
  check('community: load-more pagination controls exist',
    !!doc.getElementById('loadMoreBtn') && !!doc.getElementById('feedLoading'));
  check('community: mark-all-read button exists',
    !!doc.getElementById('markAllReadBtn'));
  check('community: unread messages badge element exists',
    !!doc.getElementById('messagesUnreadBadge'));

  // Click through tabs in unconfigured mode: nothing may write social state.
  doc.querySelector('[data-tab="requests"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  doc.querySelector('[data-tab="messages"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  doc.querySelector('[data-tab="feed"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise(function (r) { setTimeout(r, 50); });
  check('community: no localStorage written after init + tab clicks',
    window.localStorage.length === 0, 'keys: ' + window.localStorage.length);

  // ---------- messages page, unconfigured ----------
  const mdom = loadPage(messagesHtml, messagesJs, '');
  const mwin = mdom.window;
  const mdoc = mwin.document;
  await new Promise(function (r) { setTimeout(r, 50); });
  check('messages: notice says Supabase not connected',
    /not connected yet/i.test(mdoc.getElementById('messagesNotice').textContent));
  check('messages: send button disabled when unconfigured',
    mdoc.getElementById('sendBtn').disabled === true);
  check('messages: conversation list shows honest empty state',
    mdoc.getElementById('convEmpty').hidden === false &&
    /No conversations yet/i.test(mdoc.getElementById('convEmpty').textContent));
  check('messages: thread area shows select-a-conversation state',
    mdoc.getElementById('threadEmpty').hidden === false &&
    mdoc.getElementById('threadView').hidden === true);
  check('messages: no localStorage written',
    mwin.localStorage.length === 0, 'keys: ' + mwin.localStorage.length);

  // ---------- source-level audits ----------
  check('source: community.js never calls localStorage APIs',
    !/localStorage\.(getItem|setItem|removeItem|clear)/.test(communityJs));
  check('source: messages.js never calls localStorage APIs',
    !/localStorage\.(getItem|setItem|removeItem|clear)/.test(messagesJs));
  check('source: no localStorage keys for saved posts / blocks remain',
    !/snake-menia-saved-posts|snake-menia-blocked/.test(communityJs + messagesJs));
  check('source: no removed-column references in community/messages code',
    !/profiles\.role/.test(communityJs + messagesJs));
  check('source: role comes from user_roles via getUserRole',
    /getUserRole/.test(communityJs) && /getUserRole/.test(messagesJs) &&
    /isMod\(\) \{ return this\.role === 'moderator' \|\| this\.role === 'admin'; \}/.test(communityJs));
  check('source: no console.log anywhere (message contents never logged)',
    !/console\.log/.test(communityJs + messagesJs + storageJs));
  check('source: saved posts use the saved_posts table',
    /from\('saved_posts'\)/.test(communityJs) && /savePost\(postId\)/.test(communityJs));
  check('source: blocks use the user_blocks table',
    /from\('user_blocks'\)/.test(communityJs) && /blockUser\(targetId\)/.test(communityJs));
  check('source: follow requests use the follow_requests table',
    /from\('follow_requests'\)/.test(communityJs) && /respondRequest\(id, accept\)/.test(communityJs));
  check('source: deletePost enforces ownership',
    /\.delete\(\)\.eq\('id', id\)\.eq\('user_id', this\.user\.id\)/.test(communityJs));
  check('source: shareable post links (#post/<id>) implemented',
    /#post\//.test(communityJs) && /postIdFromHash/.test(communityJs));
  check('source: feed paginates with .range()',
    /\.range\(offset/.test(communityJs));
  check('source: sighting sends country CODE, not name (FK fix)',
    /COUNTRY_CODE\[countryName\]/.test(communityJs) && /country_code: code/.test(communityJs));
  check('source: sighting form has no lat/lng fields',
    !/(id|name)="(.*(lat|lng).*?)"/i.test(communityHtml));
  check('source: reactions offer like/love/learned (schema types)',
    /type: 'like'/.test(communityJs) && /type: 'love'/.test(communityJs) && /type: 'learned'/.test(communityJs));
  check('source: messages use realtime postgres_changes on messages',
    /postgres_changes/.test(messagesJs) && /table: 'messages'/.test(messagesJs));
  check('source: messages mark threads read (is_read + read_at)',
    /is_read: true, read_at/.test(messagesJs));
  check('source: messages page is NOT in the service-worker precache',
    !/messages\.html/.test(swJs) && /PRECACHE_URLS/.test(swJs));
  check('source: storage validates magic bytes (JPEG/PNG/WebP)',
    /0xFF, 0xD8, 0xFF/.test(storageJs) && /0x89, 0x50, 0x4E, 0x47/.test(storageJs) && /validateFileContent/.test(storageJs));
  check('source: storage strips EXIF/GPS via canvas re-encode (refuses on failure)',
    /stripMetadata/.test(storageJs) && /toBlob/.test(storageJs) &&
    /cannot strip photo metadata/.test(storageJs));
  check('source: storage uses private buckets + signed URLs + quota',
    /PRIVATE_BUCKETS/.test(storageJs) && /getSignedUrl/.test(storageJs) &&
    /QUOTA_BYTES/.test(storageJs) && /getUploadUsage/.test(storageJs));
  check('source: storage API preserved (upload/delete still exported)',
    /uploadAvatar/.test(storageJs) && /uploadPostImage/.test(storageJs) &&
    /uploadSightingPhoto/.test(storageJs) && /deleteFile/.test(storageJs));
  check('source: no end-to-end encryption claim anywhere',
    !/end-to-end encrypted/i.test(communityJs + messagesJs + communityHtml + messagesHtml));

  console.log('\nCommunity: ' + pass + ' passed, ' + fail + ' failed.');
  if (fail) { console.log('Failures:\n- ' + failures.join('\n- ')); }
  return { pass, fail };
}

if (require.main === module) run().then(({ fail: f }) => process.exit(f ? 1 : 0));
module.exports = { run };
