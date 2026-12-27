// What the Home Screen app adds to the game: offline play, saves that last, lighter graphics on old iPads, and how to install it.
(() => {
  const ios = /iPad|iPhone/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

  // Devices stuck on Safari 16.3 or older are the slow ones. main.js reads this.
  window.lightGraphics = ios && !HTMLScriptElement.supports?.('importmap');

  if ('serviceWorker' in navigator) {
    const updating = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg => {
      const look = () => reg.update().catch(() => { /* offline */ }); look();
      document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); }); // iPads keep the app open for days
    }).catch(() => { /* still plays online */ });
    // A new version has arrived: use it straight away, unless the game has already begun.
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (updating && document.body.classList.contains('titling') && document.activeElement?.id !== 'name') location.reload();
    });
  }
  if (installed) navigator.storage?.persist?.().catch(() => {});

  if (ios && !installed) {
    const p = document.createElement('p'); p.id = 'install';
    p.innerHTML = '<b>Put this game on your Home Screen first.</b> Tap Share <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/></svg>, then “Add to Home Screen”. Play from the new cat icon, because that is where your cats are saved.';
    document.getElementById('intro').after(p);
  }
})();
