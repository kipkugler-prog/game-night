/* Old versions keep their own saves, so playing one never changes the scores or progress in the new game. */
(() => {
  const P = Storage.prototype, name = k => /^closet-music/.test(k) ? k : 'old:' + k;
  for (const f of ['getItem', 'setItem', 'removeItem']) { const real = P[f]; P[f] = function (k, ...r) { return real.call(this, name(String(k)), ...r); }; }
})();
