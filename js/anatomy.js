// Snake Mania Premium — 2D illustrated snake anatomy (Phase 7, 2D-first).
// Labelled SVG diagrams drawn in code. These are GENERAL snake anatomy:
// organ positions and sizes vary between species. There is NO 3D model here
// and nothing on this page is presented as a verified 3D anatomical model.
// Label text is verified against the sources cited on anatomy.html.
(function () {
  'use strict';

  var PARTS = {
    // External anatomy
    eye: 'No movable eyelids. Each eye is covered by a clear scale called a spectacle (or brille), shed with the rest of the skin.',
    nostril: 'Two openings near the front of the snout, used for breathing and smelling the air.',
    tongue: 'Long and forked. It flicks out to collect scent particles from the air and ground, then delivers them to the Jacobson\u2019s organ.',
    jacobson: 'Jacobson\u2019s organ (vomeronasal organ), in the roof of the mouth. It reads the scent particles the tongue brings in \u2014 how a snake tracks prey, mates and danger.',
    heatpit: 'Heat-sensing pits: pit vipers have one on each side of the face between eye and nostril; many boas and pythons have smaller pits along the lips. They sense warmth from prey, even in darkness. Not all snakes have them.',
    jaw: 'The two halves of the lower jaw are not fused at the chin, and stretchy skin lets the mouth open around prey wider than the head.',
    dorsal: 'Dorsal scales: smaller, often overlapping scales covering the back and sides. Made of keratin; they protect the skin and reduce water loss.',
    ventral: 'Ventral scales (scutes): a single row of wide, plate-like belly scales. Their back edges grip the ground and help push the snake forward.',
    vent: 'Vent: the opening of the cloaca, used for waste and reproduction. It marks where the tail begins.',
    tail: 'Tail: everything behind the vent \u2014 mostly muscle and vertebrae, with no major organs. Used for balance, gripping branches, or (in rattlesnakes) rattling.',
    // Internal anatomy
    trachea: 'Trachea: the airway running from the glottis (in the mouth) down the body. Its opening can stick out to the side while the snake swallows, so it can keep breathing.',
    oesophagus: 'Oesophagus: a highly stretchable tube that carries prey to the stomach; it can extend up to half the body length.',
    heart: 'Heart: three-chambered (two atria, one partially divided ventricle). It sits about a quarter to a third of the way down the body and can shift aside as large prey passes.',
    lung: 'Right lung: the main breathing organ \u2014 long and narrow, up to a third of the body. The left lung is reduced or absent in most snakes (better developed in boas and pythons).',
    liver: 'Liver: a long, slender, lobed strip running much of the mid-body; it processes nutrients from the intestine.',
    stomach: 'Stomach: a tubular organ about three-quarters of the way down the liver, where digestion begins with acid and enzymes.',
    triad: 'Gallbladder, pancreas and spleen (sometimes a fused splenopancreas): a small cluster of organs just past the stomach that aid digestion.',
    intestineSmall: 'Small intestine: a mostly straight tube where nutrients are absorbed, running between the triad and the kidneys.',
    gonads: 'Gonads (testes or ovaries): elongated and staggered, the right one ahead of the left, lying between the triad and the kidneys.',
    kidneys: 'Kidneys: a pair of elongated, lobed organs in the rear third, staggered so the right sits ahead of the left. Snakes excrete uric acid, not urea, to save water.',
    intestineLarge: 'Large intestine: the short final stretch of gut, ending at the cloaca.',
    cloaca: 'Cloaca: the single chamber where digestive, urinary and reproductive tracts meet; everything leaves through the vent.',
    spine: 'Spine: hundreds of vertebrae, each with a pair of ribs. Snakes have no limbs and no pectoral (shoulder) girdle; only boids keep a vestigial pelvis with external spurs.'
  };

  function setActive(part) {
    var nodes = document.querySelectorAll('[data-part]');
    nodes.forEach(function (n) {
      if (n.getAttribute('data-part') === part) n.classList.add('active');
      else n.classList.remove('active');
    });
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
    // Click (or Enter/Space) on any diagram label or description highlights
    // the matching part in both the diagram and the description list.
    document.querySelectorAll('[data-part]').forEach(function (el) {
      el.addEventListener('click', function () {
        setActive(el.getAttribute('data-part'));
      });
      el.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          setActive(el.getAttribute('data-part'));
        }
      });
    });
  }

  window.SnakeMeniaAnatomy = { PARTS: PARTS, setActive: setActive };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
