(function () {
  var r = document.getElementById('reader'), a = document.getElementById('art');
  var size = parseInt(localStorage.getItem('nn-size') || '19', 10), dark = localStorage.getItem('nn-dark') === '1';
  function apply() { a.style.fontSize = size + 'px'; r.classList.toggle('is-dark', dark || document.documentElement.getAttribute('data-theme')==='dark'); document.getElementById('dk').textContent = dark ? 'Light' : 'Dark'; }
  document.getElementById('sm').onclick = function () { size = Math.max(15, size - 2); localStorage.setItem('nn-size', size); apply(); };
  document.getElementById('lg').onclick = function () { size = Math.min(27, size + 2); localStorage.setItem('nn-size', size); apply(); };
  document.getElementById('dk').onclick = function () { dark = !dark; localStorage.setItem('nn-dark', dark ? '1' : '0'); apply(); };
  apply();
})();
