(function () {
  if (typeof window === 'undefined' || window.__naraThemeInit) {
    return;
  }
  window.__naraThemeInit = 1;

  try {
    var script = document.currentScript;
    var cookieName = (script && script.getAttribute('data-theme-cookie')) || 'nara-tema';
    var defaultTheme = (script && script.getAttribute('data-default-theme')) || 'meja';
    var readyRaw = (script && script.getAttribute('data-ready-themes')) || '';
    var ready = readyRaw ? readyRaw.split(',') : [];
    var rawMaxAge = (script && script.getAttribute('data-max-age')) || '';
    var maxAge = /^\d+$/.test(rawMaxAge) ? rawMaxAge : '31536000';
    var escapedCookie = cookieName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    var d = document.documentElement;
    d.setAttribute('data-theme', 'light');
    var tm = document.cookie.match(new RegExp('(?:^|; )' + escapedCookie + '=([^;]*)'));
    var tv = tm ? decodeURIComponent(tm[1]) : '';
    if (!tm && localStorage.getItem(cookieName) === 'gelap') {
      localStorage.removeItem(cookieName);
      document.cookie = cookieName + '=kamar-gelap; path=/; max-age=' + maxAge + '; samesite=lax';
      if (location.pathname === '/') {
        location.reload();
        return;
      }
      tv = 'kamar-gelap';
    }
    d.setAttribute('data-tema', ready.indexOf(tv) > -1 ? tv : defaultTheme);
    var l = localStorage.getItem('karyapro-lang');
    if (l !== 'en' && l !== 'id') {
      l = (navigator.language || '').slice(0, 2).toLowerCase() === 'en' ? 'en' : 'id';
    }
    if (l !== 'id') {
      d.classList.add('pre-hydration-swap');
    }
  } catch (e) {}

  try {
    if (sessionStorage.getItem('nara-intro-seen')) {
      document.documentElement.classList.add('intro-seen');
    }
  } catch (e) {}
})();
