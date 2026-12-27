// What the Home Screen app adds to the game: offline play, saves that last, and how to install it.
const ios = /iPad|iPhone/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { /* still plays online */ });
if (installed) navigator.storage?.persist?.().catch(() => {});

if (ios && !installed) {
  const p = document.createElement('p'); p.id = 'install';
  p.innerHTML = '<b>Put this game on your Home Screen first.</b> Tap Share <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/></svg>, then “Add to Home Screen”. Play from the new cat icon, because that is where your cats are saved.';
  document.getElementById('intro').after(p);
}
