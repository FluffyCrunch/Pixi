// Runs first, before the game's code has even been downloaded. It looks for the pack in the browser's Cache Storage and only goes to
// the network when it is not there; the game picks the result up from window.__earlyPack. If this fails, the game asks again itself.
(function () {
  var s = document.currentScript;
  var url = s.getAttribute('data-pack'), name = s.getAttribute('data-name');
  window.__earlyPack = (async function () {
    try {
      var cache = await caches.open(name);
      var hit = await cache.match(url);
      if (hit) return { buf: await hit.arrayBuffer() };
    } catch (e) { /* no Cache Storage here: use the network */ }
    var res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return { res: res };
  })();
  window.__earlyPack.catch(function () {});
})();
