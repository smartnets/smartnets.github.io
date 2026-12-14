/* Picks the design before the page paints: ?theme=clean|bento, else the last one used, else clean. */
(function () {
  var q = new URLSearchParams(location.search).get('theme');
  var t = q;
  try { t = q || localStorage.getItem('sn-theme'); } catch (e) {}
  if (t !== 'clean' && t !== 'bento') t = 'clean';
  try { localStorage.setItem('sn-theme', t); } catch (e) {}
  document.documentElement.dataset.theme = t;
  document.write('<link rel="stylesheet" href="assets/theme-' + t + '.css">');
})();
