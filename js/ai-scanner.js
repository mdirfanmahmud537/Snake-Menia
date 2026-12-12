// Snake Mania Premium — AI snake identification (Phase 6, architecture only).
// STATUS: UNAVAILABLE. No validated snake-identification model exists in this
// project — no model file, no training data, no inference endpoint. This file
// builds the pipeline architecture and the honest "coming soon" UI. It must
// NEVER produce an identification, a confidence score, or an accuracy claim.
// A future validated model plugs in at MODEL_ENDPOINT (currently null) and
// must return results in RESULT_SCHEMA, which always carries an "unverified —
// do not handle the snake" warning and a human-review flag.
(function () {
  'use strict';

  var STATUS = 'unavailable';
  var NO_MODEL_REASON = 'NO_VALIDATED_MODEL';

  // Integration point for a future validated model. Null until a model has
  // passed expert review and a validation report exists in the repo.
  // Expected contract: POST multipart photo -> RESULT_SCHEMA (see below).
  var MODEL_ENDPOINT = null;

  // The shape a future model result MUST have. Documented here so the result
  // UI can be built against it now without inventing any result today.
  var RESULT_SCHEMA = {
    status: 'identified | unknown | unavailable',
    matches: [
      // { speciesSlug, commonName, scientificName, confidence, // 0..1,
      //   calibrated: true, // confidence must be meaningfully calibrated
      //   basis: 'visual-match' }
    ],
    warning: 'UNVERIFIED — do not approach, capture or handle the snake.',
    humanReview: true, // every future result goes to the human-review queue
    disclaimer: 'AI identification is never a safety verdict. Treat every ' +
      'unidentified snake as potentially dangerous.'
  };

  // Pipeline stages, with honest per-stage status. "designed" means the
  // contract is written down here; "not-built" means no code runs it yet.
  var PIPELINE = [
    { id: 'capture', name: 'Camera / photo upload', status: 'built-ui-only',
      note: 'The file + camera inputs below exist, but they only accept a photo. Nothing analyses it.' },
    { id: 'preprocess', name: 'Preprocessing (crop, resize, EXIF strip)', status: 'designed',
      note: 'Specified only. Must strip EXIF/location before any upload.' },
    { id: 'endpoint', name: 'Model endpoint', status: 'blocked',
      note: 'No validated model, no endpoint. Blocked until a model passes expert review.' },
    { id: 'result', name: 'Result UI (top matches + calibrated confidence)', status: 'designed',
      note: 'Schema documented in RESULT_SCHEMA. Renders nothing until a real result exists.' },
    { id: 'review', name: 'Human-review queue', status: 'designed',
      note: 'Every future result is flagged for expert review. No queue exists yet.' }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // The only "identification" this module can ever return today.
  // Always unavailable; never a species, never a confidence score.
  function identify(file) {
    return {
      status: 'unavailable',
      reason: NO_MODEL_REASON,
      fileName: file && file.name ? file.name : null,
      message: 'No validated snake-identification model exists yet, so this ' +
        'photo cannot be identified. Identification is coming soon — only ' +
        'after a model has been trained, validated and expert-reviewed.',
      warning: 'Never approach, capture or handle a snake you cannot ' +
        'identify with certainty. Keep your distance and contact local ' +
        'wildlife authorities or emergency services if someone is bitten.',
      result: null,
      confidence: null,
      matches: []
    };
  }

  function renderRefusal(root, outcome) {
    if (!root) return;
    root.replaceChildren();
    var box = document.createElement('div');
    box.className = 'ai-refusal';
    box.setAttribute('role', 'status');
    var h = document.createElement('h3');
    h.textContent = 'Identification unavailable';
    var p = document.createElement('p');
    p.textContent = outcome.message;
    var warn = document.createElement('p');
    warn.className = 'ai-warning-inline';
    warn.textContent = outcome.warning;
    box.append(h, p, warn);
    root.append(box);
  }

  function handleFile(file, previewEl, resultEl) {
    var outcome = identify(file);
    if (previewEl) {
      previewEl.replaceChildren();
      if (file) {
        var note = document.createElement('p');
        note.className = 'ai-preview-note';
        note.textContent = 'Photo received: ' + file.name +
          ' — kept on this device only. It was not sent anywhere and not analysed.';
        previewEl.append(note);
        // A thumbnail preview of the user's own photo is fine; it is not a result.
        try {
          if (typeof URL !== 'undefined' && URL.createObjectURL) {
            var img = document.createElement('img');
            img.src = URL.createObjectURL(file);
            img.alt = 'Your uploaded photo (not analysed)';
            img.className = 'ai-preview-img';
            previewEl.append(img);
          }
        } catch (e) { /* preview is optional; the refusal is what matters */ }
      }
    }
    renderRefusal(resultEl, outcome);
    return outcome;
  }

  function init() {
    var toggle = document.getElementById('menuToggle');
    var nav = document.getElementById('mainNav');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('nav-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    var form = document.getElementById('aiForm');
    var input = document.getElementById('aiPhoto');
    var cameraInput = document.getElementById('aiCamera');
    var previewEl = document.getElementById('aiPreview');
    var resultEl = document.getElementById('aiResult');
    var hintEl = document.getElementById('aiHint');
    if (!form) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var file = null;
      if (input && input.files && input.files.length) file = input.files[0];
      else if (cameraInput && cameraInput.files && cameraInput.files.length) file = cameraInput.files[0];
      if (!file) {
        if (hintEl) {
          hintEl.textContent = 'Choose a photo first — then press Identify. ' +
            'Note: even with a photo, no identification can be produced yet.';
        }
        return;
      }
      if (hintEl) hintEl.textContent = '';
      handleFile(file, previewEl, resultEl);
    });
    // Choosing a file does not identify anything; the Identify button (submit)
    // is the only path, and it always refuses until a model exists.
    [input, cameraInput].forEach(function (el) {
      if (!el) return;
      el.addEventListener('change', function () {
        if (hintEl) hintEl.textContent = '';
      });
    });
  }

  window.SnakeMeniaAI = {
    STATUS: STATUS,
    MODEL_ENDPOINT: MODEL_ENDPOINT,
    RESULT_SCHEMA: RESULT_SCHEMA,
    PIPELINE: PIPELINE,
    identify: identify,
    handleFile: handleFile,
    renderRefusal: renderRefusal,
    esc: esc
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
