(() => {
  const frames = Array.from(document.querySelectorAll('main figure'));
  const stage = document.querySelector('main');
  const counter = document.querySelector('.count');
  const status = document.querySelector('.announcement');
  const expand = document.querySelector('.expand');
  const page = document.documentElement;
  const two = n => String(n).padStart(2,'0');
  let current = 0;

  function show(n, record = true) {
    current = (n + frames.length) % frames.length;
    const active = frames[current];
    frames.forEach(frame => { frame.hidden = frame !== active; });
    const img = active.querySelector('img');
    img.loading = 'eager';
    counter.textContent = two(current + 1) + ' / ' + two(frames.length);
    status.textContent = 'Photograph ' + (current + 1) + ' of ' + frames.length + '. ' + img.alt;
    if (record) history.replaceState(null, '', '#' + active.id);
    // Warm the next frame only. Keep the rest off the initial connection.
    frames[(current + 1) % frames.length].querySelector('img').loading = 'eager';
  }
  function fromHash() {
    const n = frames.findIndex(frame => '#' + frame.id === location.hash);
    show(Math.max(0,n), false);
  }
  const step = delta => show(current + delta);
  document.querySelector('.previous').addEventListener('click', () => step(-1));
  document.querySelector('.next').addEventListener('click', () => step(1));
  window.addEventListener('hashchange', fromHash);
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    switch (e.key) {
      case 'ArrowRight': step(1); break;
      case 'ArrowLeft': step(-1); break;
      case 'Home': show(0); break;
      case 'End': show(frames.length-1); break;
      default: return;
    }
    e.preventDefault();
  });
  let start;
  stage.addEventListener('touchstart',e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  },{passive:true});
  stage.addEventListener('touchcancel', () => {start=null;});
  stage.addEventListener('touchend', e => {
    if (!start || e.touches.length) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)*1.5 && !(window.visualViewport?.scale > 1)) {
      step(dx < 0 ? 1 : -1);
      if (e.cancelable) e.preventDefault();
    }
  }, {passive:false});
  if (document.fullscreenEnabled && page.requestFullscreen) {
    expand.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await page.requestFullscreen();
      } catch { status.textContent='Full screen is unavailable in this browser.'; }
    });
    document.addEventListener('fullscreenchange', () => {
      const on = Boolean(document.fullscreenElement);
      expand.setAttribute('aria-pressed',String(on));
      expand.setAttribute('aria-label',on ? 'Exit full screen' : 'Full screen');
    });
  } else expand.hidden=true;

  fromHash();
  document.body.classList.add('ready');
  document.querySelector('footer').hidden = false;
})();
