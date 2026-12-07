// Snake Menia Premium — install page wiring (Phase 3 CSP: moved verbatim
// from the inline <script> at the end of install.html; no behaviour change).
  document.getElementById('menuToggle').addEventListener('click', function () {
    var nav = document.getElementById('mainNav'); var open = nav.classList.toggle('open');
    this.setAttribute('aria-expanded', String(open)); this.textContent = open ? '×' : '☰';
  });
  // Install prompt (same beforeinstallprompt flow as the main site)
  var deferredPrompt = null;
  var btn = document.getElementById('installBtnPage');
  var hint = document.getElementById('installHint');
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isStandalone) {
    btn.hidden = true;
    hint.textContent = 'Snake Menia is already installed — you are running the installed app right now.';
  }
  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    btn.hidden = true;
    hint.textContent = 'Installed! You can now open Snake Menia from your home screen or apps list.';
  });
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    if (isStandalone) return;
    deferredPrompt = e;
    btn.hidden = false;
    hint.textContent = 'Your browser is offering installation — tap the button above.';
  });
  btn.addEventListener('click', async function () {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    btn.hidden = true;
  });
