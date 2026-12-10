/* Image Path Effect (rastro de imagens)
   Uso:
   <section style="position:relative; min-height:80vh">
     <div data-cx="image-path-effect" data-imagens="assets/img/1.webp, assets/img/2.webp, assets/img/3.webp">
       <p>Mexa o mouse</p>   (conteúdo opcional, fica no centro)
     </div>
   </section>
   Ao mover o mouse, fotos vão surgindo no caminho (com um padrão de desvio) e somem sozinhas.
   Opções: data-padrao (seguir | circular | ondulado | aleatorio | espiral | grade | coracao | estrela | oito; padrão ondulado),
           data-distancia (20: divisor da largura da janela; maior = mais fotos), data-max (12), data-sumir (900 ms; 0 = não somem),
           data-largura (200), data-altura (200), data-raio (12), data-esconder-cursor (sim|nao). */
(function () {
  var poucoMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function desvio(p, i, t) {
    if (p === "circular") { var a = i * .5 + t * .02 / 1000; return [Math.cos(a) * 80, Math.sin(a) * 80]; }
    if (p === "ondulado") return [Math.sin(t * .004 + i * .3) * 60, Math.cos(i * .3) * 20];
    if (p === "aleatorio") { var s = Math.sin(i * 12.9898 + Math.floor(t / 100) * 78.233) * 43758.5; s -= Math.floor(s); var s2 = Math.sin(i * 39.3468 + s) * 43758.5; s2 -= Math.floor(s2); return [(s - .5) * 80, (s2 - .5) * 80]; }
    if (p === "espiral") { var r = 20 + (i % 20) * 8, a2 = i * .8 + t * .00001; return [Math.cos(a2) * r, Math.sin(a2) * r]; }
    if (p === "grade") return [(i % 3 - 1) * 60 + Math.sin(i) * 10, (Math.floor(i / 3) % 3 - 1) * 60 + Math.cos(i) * 10];
    if (p === "coracao") { var k = i * .45; return [16 * Math.pow(Math.sin(k), 3) * 30 / 16, -(13 * Math.cos(k) - 5 * Math.cos(2 * k) - 2 * Math.cos(3 * k) - Math.cos(4 * k)) * 30 / 16]; }
    if (p === "estrela") { var ang = i * Math.PI / 5, rr = i % 2 ? 40 : 80; return [Math.cos(ang) * rr, Math.sin(ang) * rr]; }
    if (p === "oito") { var q = i * .4; return [Math.sin(q) * 60, Math.sin(2 * q) * 30]; }
    return [0, 0];
  }
  function preparar(el) {
    var o = el.dataset, n = function (k, p) { var v = parseFloat(o[k]); return isNaN(v) ? p : v; };
    el.classList.add("cx-image-path-effect");
    if (o.esconderCursor !== "nao") el.classList.add("sem-cursor");
    var srcs = (o.imagens || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
    var W = n("largura", 200), H = n("altura", 200), MAX = Math.max(1, n("max", 12)), SUMIR = n("sumir", 900), DIST = Math.max(5, n("distancia", 20)), padrao = o.padrao || "ondulado";
    el.style.setProperty("--cx-ipe-raio", n("raio", 12) / 2 + "px");
    var conteudo = document.createElement("div"); conteudo.className = "cx-ipe-conteudo"; while (el.firstChild) conteudo.appendChild(el.firstChild);
    var camada = document.createElement("div"); camada.className = "cx-ipe-camada"; camada.setAttribute("aria-hidden", "true");
    el.append(camada, conteudo);
    var pool = [], z = 1, cont = 0, ultimo = null;
    for (var i = 0; i < MAX; i++) { var im = document.createElement("img"); im.src = srcs[i % Math.max(1, srcs.length)] || ""; im.alt = ""; im.decoding = "async"; im.style.width = W + "px"; im.style.height = H + "px"; camada.appendChild(im); pool.push({ el: im, timer: null }); }
    function mostrar(x, y) {
      if (!srcs.length) return;
      var slot = pool[cont % MAX], d = desvio(padrao, cont, performance.now());
      slot.el.src = srcs[cont % srcs.length];
      slot.el.style.left = (x + d[0] - W / 2) + "px"; slot.el.style.top = (y + d[1] - H / 2) + "px";
      slot.el.style.zIndex = z = z % 40 + 1;
      slot.el.classList.remove("is-visivel"); void slot.el.offsetWidth; slot.el.classList.add("is-visivel");
      clearTimeout(slot.timer); if (SUMIR > 0) slot.timer = setTimeout(function () { slot.el.classList.remove("is-visivel"); }, SUMIR);
      cont++;
    }
    function mover(cx, cy) {
      if (poucoMovimento) return;
      var r = el.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
      if (!ultimo) { ultimo = [x, y]; return; }
      if (Math.hypot(x - ultimo[0], y - ultimo[1]) > innerWidth / DIST) { mostrar(x, y); ultimo = [x, y]; }
    }
    el.addEventListener("pointermove", function (e) { mover(e.clientX, e.clientY); });
    el.addEventListener("pointerleave", function () { ultimo = null; });
  }
  function iniciar() { document.querySelectorAll('[data-cx="image-path-effect"]').forEach(preparar); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
