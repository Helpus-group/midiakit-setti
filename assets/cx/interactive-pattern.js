/* Interactive Pattern
   Uso (dentro de uma seção com position relative): <div data-cx="interactive-pattern"></div>
   Grade sutil de pontos/linhas/cruzes que acende perto do cursor (o mouse é lido na janela toda).
   Opções: data-tipo (pontos-linhas | linhas | pontos | mais | mais-linhas), data-cor (padrão --texto-suave),
           data-tamanho (4), data-espaco (60), data-raio (150), data-maximo (1), data-base (0.15), data-apagar (0 ms), data-espessura (1.5). */
(function () {
  function preparar(el) {
    var area = el.parentElement; if (getComputedStyle(area).position === "static") area.style.position = "relative";
    el.classList.add("cx-interactive-pattern"); el.setAttribute("aria-hidden", "true");
    var o = el.dataset, n = function (k, p) { var v = parseFloat(o[k]); return isNaN(v) ? p : v; };
    var tipo = o.tipo || "pontos-linhas", TAM = n("tamanho", 4), ESP = Math.max(20, n("espaco", 60)), R = n("raio", 150), MAX = n("maximo", 1), BASE = n("base", .15), APAGA = n("apagar", 0), ESPE = n("espessura", 1.5);
    var temPontos = /pontos/.test(tipo), temLinhas = /linhas/.test(tipo), mais = /mais/.test(tipo);
    var tela = document.createElement("canvas"), ctx = tela.getContext("2d"); el.appendChild(tela);
    var dpr = Math.min(2, devicePixelRatio || 1), w = 0, h = 0, mouse = null, cor = "#9CA3AF", brilho = {}, pedido = false;
    function medir() { w = el.clientWidth; h = el.clientHeight; tela.width = w * dpr; tela.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); cor = o.cor || getComputedStyle(el).getPropertyValue("--texto-suave").trim() || cor; desenhar(); }
    function op(x, y, chave, agora) {
      var a = BASE;
      if (mouse) { var d = Math.hypot(x - mouse.x, y - mouse.y); if (d <= R) a = Math.max(BASE, (1 - d / R) * MAX); }
      if (APAGA > 0) { // mantém o brilho e apaga devagar ao sair
        var b = brilho[chave];
        if (a > BASE) brilho[chave] = { a: a, t: agora };
        else if (b) { var k = (agora - b.t) / APAGA; if (k >= 1) delete brilho[chave]; else { a = Math.max(BASE, b.a + (BASE - b.a) * k); pedir(); } }
      }
      return a;
    }
    function desenhar() {
      pedido = false; var agora = performance.now();
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = cor; ctx.strokeStyle = cor;
      var cols = Math.ceil(w / ESP), rows = Math.ceil(h / ESP);
      if (temLinhas) {
        ctx.lineWidth = 1;
        for (var c = 0; c < cols; c++) { var x = c * ESP + ESP / 2; ctx.globalAlpha = mouse ? op(x, mouse.y, "v" + c, agora) : BASE; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (var r = 0; r < rows; r++) { var y = r * ESP + ESP / 2; ctx.globalAlpha = mouse ? op(mouse.x, y, "h" + r, agora) : BASE; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      }
      if (temPontos || mais) {
        for (var c2 = 0; c2 < cols; c2++) for (var r2 = 0; r2 < rows; r2++) {
          var px = c2 * ESP + ESP / 2, py = r2 * ESP + ESP / 2, a = op(px, py, c2 + "," + r2, agora);
          ctx.globalAlpha = Math.min(1, a);
          if (mais) { var s = TAM; ctx.fillRect(px - s, py - ESPE / 2, s * 2, ESPE); ctx.fillRect(px - ESPE / 2, py - s, ESPE, s * 2); }
          else { ctx.beginPath(); ctx.arc(px, py, TAM / 2, 0, 6.2832); ctx.fill(); }
        }
      }
      ctx.globalAlpha = 1;
    }
    function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(desenhar); } }
    addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; pedir(); }, { passive: true });
    document.addEventListener("pointerleave", function () { mouse = null; pedir(); });
    medir(); new ResizeObserver(medir).observe(el);
  }
  function iniciar() { document.querySelectorAll('[data-cx="interactive-pattern"]').forEach(preparar); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
