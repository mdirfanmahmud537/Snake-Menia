// Snake Mania — Myth Buster (Phase 6b).
// Every myth/fact pair was verified against a named external source
// (checked 2026-12-07) and carries its source link on the card. Nothing
// here is invented folklore. The "all snakes are venomous" card is the
// one exception to external sourcing: its numbers are computed live from
// this encyclopedia's own species data (data.js), and the card says so.
// The quiz mixes myth statements with true statements so it cannot be
// passed by answering "myth" every time. First-aid facts follow WHO /
// Healthgrades guidance: stay still, get to hospital, antivenom is the
// treatment — never suck venom or tie a tourniquet.
(function () {
  'use strict';

  var SPECIES = (typeof SNAKES !== 'undefined') ? SNAKES : [];

  var MYTHS = [
    {
      id: 'jaws', category: 'body',
      myth: 'Snakes dislocate their jaws to swallow big prey.',
      fact: 'Snakes do not dislocate anything. The two halves of the lower jaw are joined by a stretchy ligament instead of being fused, and they swing on a loosely attached quadrate bone — so the mouth can gape enormously wide without any bone coming apart.',
      sourceLabel: 'JSTOR Daily — How Snakes Swallow',
      sourceUrl: 'https://daily.jstor.org/how-snakes-swallow/'
    },
    {
      id: 'baby-rattlesnake', category: 'bites',
      myth: 'Baby rattlesnakes are more dangerous than adults because they cannot control their venom.',
      fact: 'Juveniles can control their venom just like adults. Adults carry and deliver far more venom and cause substantially more severe symptoms — a 2026 study in the journal Toxins traced the myth to US news coverage from the late 1960s onward. Any rattlesnake bite is still a medical emergency.',
      sourceLabel: 'Hayes & Morris, Toxins (2026) — PubMed',
      sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/41893567/'
    },
    {
      id: 'charmed', category: 'behaviour',
      myth: 'Snakes can be charmed by music and dance to a flute.',
      fact: 'Snakes have no external ears and hear little airborne sound. The "dance" follows the charmer waving the pipe in the snake’s face — a defensive response to movement and vibration, not enjoyment of music.',
      sourceLabel: 'Popular Science — Can Snakes Really Be Charmed by Music?',
      sourceUrl: 'https://www.popsci.com/science/article/2011-11/fyi-can-snakes-really-be-charmed-music/'
    },
    {
      id: 'suck-venom', category: 'bites',
      myth: 'After a snakebite, suck out the venom or tie a tourniquet.',
      fact: 'Both make it worse. Suction removes almost no venom and risks infection; a tourniquet traps venom in the limb and can cause tissue loss. Stay still, remove rings and tight clothing, keep the limb still, and get to a hospital as fast as possible — antivenom is the treatment.',
      sourceLabel: 'Healthgrades — Snake Bite First Aid',
      sourceUrl: 'https://resources.healthgrades.com/right-care/injuries-and-wounds/when-to-see-a-doctor-for-a-snake-or-lizard-bite'
    },
    {
      id: 'slimy', category: 'body',
      myth: 'Snakes are slimy.',
      fact: 'Snake scales are dry keratin — the same material as your fingernails — and feel dry and smooth to the touch. Snakes have no sweat glands and produce no slime.',
      sourceLabel: 'Lincoln Park Zoo — 9 Myths About Snakes',
      sourceUrl: 'https://www.lpzoo.org/9-myths-about-snakes/'
    },
    {
      id: 'tongue', category: 'body',
      myth: 'A snake’s flicking tongue is a stinger.',
      fact: 'The forked tongue collects scent particles from the air and delivers them to the Jacobson’s organ in the roof of the mouth — it is how snakes smell. The fork helps the snake tell which direction a scent comes from. The tongue cannot sting.',
      sourceLabel: 'PetMD — 5 Things You Didn’t Know About Snakes',
      sourceUrl: 'https://www.petmd.com/reptile/pet_lover/5-things-you-didnt-know-about-snakes'
    },
    {
      id: 'chase', category: 'behaviour',
      myth: 'Snakes chase people.',
      fact: 'Snakes do not hunt people and will not chase you — they usually retreat when given the chance. Apparent "chases" are usually the snake fleeing toward the same cover you are, or a cornered snake making defensive lunges to create space.',
      sourceLabel: 'Texas Parks & Wildlife — Snakes',
      sourceUrl: 'https://tpwd.texas.gov/education/hunter-education/online-course/preparation-and-survival/snakes/'
    },
    {
      id: 'milk', category: 'folklore',
      myth: 'Milk snakes sneak into barns to drink milk from cows.',
      fact: 'Milk snakes were found in barns because barns are full of mice — their real food. They cannot suckle: they have six rows of needle-like teeth and no lips for suckling, and like all snakes they are carnivores. The name comes from early American farm folklore.',
      sourceLabel: 'HowStuffWorks — Milk Snake',
      sourceUrl: 'https://animals.howstuffworks.com/snakes/milk-snake.htm'
    },
    {
      id: 'all-venomous', category: 'body',
      myth: 'All snakes are venomous.',
      fact: '{FACT_COUNTS}',
      sourceLabel: 'Snake Mania species data (data.js)',
      sourceUrl: 'index.html#explore'
    }
  ];

  // The all-venomous fact is computed from the live species data so the
  // numbers can never drift from the encyclopedia. Falls back to a
  // number-free true statement if the data is unavailable.
  function venomousFact() {
    if (!SPECIES.length) {
      return 'Most snakes are not venomous — including many species in this encyclopedia.';
    }
    var non = SPECIES.filter(function (s) { return s.status === 'Non-venomous'; }).length;
    var mild = SPECIES.filter(function (s) { return s.status === 'Mildly venomous'; }).length;
    return 'Most snakes are not dangerously venomous. In this encyclopedia, ' + non +
      ' of ' + SPECIES.length + ' species are non-venomous and ' + mild +
      ' more are only mildly venomous — only the remainder are classed as venomous.';
  }

  function factText(m) {
    return m.fact.replace('{FACT_COUNTS}', venomousFact());
  }

  function shareText(m) {
    return 'MYTH: ' + m.myth + '\nFACT: ' + factText(m) +
      '\n— Snake Mania Myth Buster';
  }

  var CATEGORIES = {
    all: 'All myths', body: 'Body', behaviour: 'Behaviour',
    bites: 'Bites & safety', folklore: 'Folklore'
  };

  function filterMyths(category) {
    if (!category || category === 'all') return MYTHS.slice();
    return MYTHS.filter(function (m) { return m.category === category; });
  }

  var QUIZ = [
    { statement: 'Snakes dislocate their jaws to swallow prey.', answer: 'myth', mythId: 'jaws' },
    { statement: 'A snake’s forked tongue helps it smell.', answer: 'fact', mythId: 'tongue' },
    { statement: 'Baby rattlesnakes are more dangerous than adults.', answer: 'myth', mythId: 'baby-rattlesnake' },
    { statement: 'Snakes are slimy to the touch.', answer: 'myth', mythId: 'slimy' },
    { statement: 'Most snakes would rather flee from people than fight.', answer: 'fact', mythId: 'chase' },
    { statement: 'Sucking the venom out of a snakebite helps.', answer: 'myth', mythId: 'suck-venom' },
    { statement: 'Milk snakes drink milk from cows.', answer: 'myth', mythId: 'milk' },
    { statement: 'Snakes have backbones, like other vertebrates.', answer: 'fact', mythId: 'slimy' }
  ];

  function buildQuiz() {
    return QUIZ.map(function (q) {
      var m = null;
      MYTHS.forEach(function (x) { if (x.id === q.mythId) m = x; });
      return {
        statement: q.statement,
        answer: q.answer,
        explanation: m ? factText(m) : '',
        sourceLabel: m ? m.sourceLabel : '',
        sourceUrl: m ? m.sourceUrl : ''
      };
    });
  }

  var BEST_KEY = 'snake-menia-myth-quiz-best';

  window.SnakeMeniaMyths = {
    MYTHS: MYTHS,
    CATEGORIES: CATEGORIES,
    QUIZ: QUIZ,
    BEST_KEY: BEST_KEY,
    filterMyths: filterMyths,
    buildQuiz: buildQuiz,
    shareText: shareText,
    factText: factText,
    venomousFact: venomousFact
  };

  // ---------- safe storage (same pattern as the main site) ----------
  var _mem = {};
  function storeGet(k) { try { return localStorage.getItem(k); } catch (e) { return _mem[k] || null; } }
  function storeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { _mem[k] = v; } }

  // ---------- DOM rendering ----------

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove('show');
      t.hidden = true;
    }, 2600);
  }

  function mythCard(m) {
    var card = el('article', 'myth-card');
    var cat = el('span', 'myth-cat', CATEGORIES[m.category] || m.category);
    card.appendChild(cat);
    card.appendChild(el('p', 'myth-claim', 'MYTH — ' + m.myth));
    card.appendChild(el('p', 'myth-fact', 'FACT — ' + factText(m)));
    var src = el('a', 'myth-source', 'Source: ' + m.sourceLabel + ' ↗');
    src.href = m.sourceUrl;
    src.target = '_blank';
    src.rel = 'noopener';
    card.appendChild(src);
    var share = el('button', 'btn btn-outline btn-small myth-share', 'Share this card');
    share.type = 'button';
    share.setAttribute('data-myth', m.id);
    share.addEventListener('click', function () { shareMyth(m); });
    card.appendChild(share);
    return card;
  }

  function shareMyth(m) {
    var text = shareText(m);
    function copied() { toast('Myth card copied — share it anywhere.'); }
    function failed() { toast('Sharing is not available in this browser.'); }
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        var r = navigator.share({ text: text });
        if (r && typeof r.catch === 'function') {
          r.then(function () { toast('Thanks for sharing the facts.'); }, function () { /* user cancelled */ });
        }
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(copied, failed);
        return;
      }
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) copied(); else failed();
    } catch (e) {
      failed();
    }
  }

  var quizState = null;

  function renderQuiz() {
    var box = $('mythQuiz');
    if (!box) return;
    box.textContent = '';
    if (!quizState) {
      var best = parseInt(storeGet(BEST_KEY) || '0', 10) || 0;
      box.appendChild(el('p', 'quiz-intro',
        'Eight statements. Tap MYTH or FACT for each one — the quiz mixes true and false statements, so guessing one answer will not pass it.'));
      if (best > 0) box.appendChild(el('p', 'quiz-best', 'Your best score: ' + best + ' / 8'));
      var start = el('button', 'btn btn-primary', 'Start the myth quiz');
      start.type = 'button';
      start.addEventListener('click', function () {
        quizState = { questions: buildQuiz(), i: 0, score: 0, answered: false };
        renderQuiz();
      });
      box.appendChild(start);
      return;
    }
    var q = quizState.questions[quizState.i];
    if (!q) {
      var total = quizState.questions.length;
      var best2 = parseInt(storeGet(BEST_KEY) || '0', 10) || 0;
      if (quizState.score > best2) {
        storeSet(BEST_KEY, String(quizState.score));
        best2 = quizState.score;
      }
      box.appendChild(el('h3', null, 'You scored ' + quizState.score + ' / ' + total));
      box.appendChild(el('p', 'quiz-intro',
        quizState.score === total
          ? 'Perfect — every myth busted. Share one of the cards above and pass it on.'
          : 'Best score so far: ' + best2 + ' / ' + total + '. Read the cards above, then try again.'));
      var again = el('button', 'btn btn-primary', 'Play again');
      again.type = 'button';
      again.addEventListener('click', function () {
        quizState = { questions: buildQuiz(), i: 0, score: 0, answered: false };
        renderQuiz();
      });
      box.appendChild(again);
      return;
    }
    box.appendChild(el('p', 'quiz-progress', 'Question ' + (quizState.i + 1) + ' of ' + quizState.questions.length));
    box.appendChild(el('p', 'quiz-statement', q.statement));
    if (!quizState.answered) {
      var row = el('div', 'btn-row');
      ['myth', 'fact'].forEach(function (choice) {
        var b = el('button', 'btn btn-outline', choice === 'myth' ? 'MYTH' : 'FACT');
        b.type = 'button';
        b.addEventListener('click', function () {
          quizState.answered = true;
          quizState._lastCorrect = (choice === q.answer);
          if (quizState._lastCorrect) quizState.score++;
          renderQuiz();
        });
        row.appendChild(b);
      });
      box.appendChild(row);
    } else {
      box.appendChild(el('p', 'quiz-result', quizState._lastCorrect ? 'Correct.' : 'Not quite — the answer is ' + q.answer.toUpperCase() + '.'));
      box.appendChild(el('p', 'quiz-explain', q.explanation));
      var src = el('a', 'myth-source', 'Source: ' + q.sourceLabel + ' ↗');
      src.href = q.sourceUrl;
      src.target = '_blank';
      src.rel = 'noopener';
      box.appendChild(src);
      var next = el('button', 'btn btn-primary', quizState.i + 1 >= quizState.questions.length ? 'See my score' : 'Next question');
      next.type = 'button';
      next.addEventListener('click', function () {
        quizState.i++;
        quizState.answered = false;
        renderQuiz();
      });
      box.appendChild(next);
    }
  }

  function init() {
    var grid = $('mythGrid');
    var filtersEl = $('mythFilters');
    if (!grid) return;
    var activeCat = 'all';
    function renderGrid() {
      grid.textContent = '';
      filterMyths(activeCat).forEach(function (m) { grid.appendChild(mythCard(m)); });
    }
    if (filtersEl) {
      Object.keys(CATEGORIES).forEach(function (cat) {
        var b = el('button', 'tab-btn' + (cat === 'all' ? ' active' : ''), CATEGORIES[cat]);
        b.type = 'button';
        b.setAttribute('data-category', cat);
        b.addEventListener('click', function () {
          activeCat = cat;
          Array.prototype.forEach.call(filtersEl.children, function (x) {
            x.classList.toggle('active', x.getAttribute('data-category') === cat);
          });
          renderGrid();
        });
        filtersEl.appendChild(b);
      });
    }
    // Track correctness for the result line: the answer handler sets
    // quizState._lastCorrect before re-rendering.
    renderGrid();
    renderQuiz();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
