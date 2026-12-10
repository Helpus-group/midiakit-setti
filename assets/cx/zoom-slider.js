/* Zoom Slider · uso: <section data-cx="zoom-slider"><img data-item data-texto ...></section> */
(function () {
  var poucoMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lerItens(el) {
    return [].slice.call(el.querySelectorAll(":scope > [data-item]")).map(function (it) {
      var d = it.dataset, t = it.tagName;
      return { el: it, d: d, img: d.imagem || (t === "IMG" ? it.getAttribute("src") : "") || "", video: d.video || (t === "VIDEO" ? it.getAttribute("src") || (it.querySelector("source") || {}).src : "") || "",
        poster: d.poster || it.getAttribute("poster") || "", titulo: d.titulo || it.getAttribute("alt") || "", texto: d.texto || "", link: d.link || it.getAttribute("href") || "" };
    });
  }
  function midia(m, cls) {
    cls = cls ? ' class="' + cls + '"' : "";
    return m.video ? '<video' + cls + ' src="' + m.video + '"' + (m.poster || m.img ? ' poster="' + (m.poster || m.img) + '"' : "") + ' muted loop playsinline preload="metadata"></video>'
      : '<img' + cls + ' src="' + m.img + '" alt="' + (m.titulo || "").replace(/"/g, "&quot;") + '" draggable="false">';
  }
  function num(v, p) { v = parseFloat(v); return isNaN(v) ? p : v; }
  function motor(el, n, aplicar, op) {
    op = op || {};
    var loop = op.loop !== false, pos = op.inicio || 0, alvo = pos, raf = 0, k = op.suave || .12, visivel = true, sobre = false, tAuto = 0;
    var passo = op.passo || function () { return el.clientWidth / 4; };
    function lim(v) { return loop ? v : Math.max(0, Math.min(n - 1, v)); }
    function rel(i, p) { var d = i - (p === undefined ? pos : p); if (loop) { d = ((d % n) + n) % n; if (d > n / 2) d -= n; } return d; }
    function quadro() { raf = 0; var d = alvo - pos; pos = (Math.abs(d) < .0008 || poucoMov) ? alvo : pos + d * k; aplicar(pos, rel); if (pos !== alvo) raf = requestAnimationFrame(quadro); }
    function mexer() { if (poucoMov) quadro(); else if (!raf) raf = requestAnimationFrame(quadro); }
    function atual() { return ((Math.round(alvo) % n) + n) % n; }
    var ultimo = -1;
    function ir(v) { alvo = lim(v); mexer(); var a = atual(); if (a !== ultimo) { ultimo = a; if (op.mudou) op.mudou(a); el.dispatchEvent(new CustomEvent("cx-slide", { detail: { indice: a } })); } agendar(); }
    var api = { rel: rel, atual: atual, ir: ir, prox: function () { ir(Math.round(alvo) + 1); }, ant: function () { ir(Math.round(alvo) - 1); },
      irPara: function (i) { ir(Math.round(alvo) + rel(i, Math.round(alvo))); }, redesenhar: function () { aplicar(pos, rel); }, get pos() { return pos; } };
    if (op.arrastar !== false) {
      var x0 = 0, a0 = 0, ativo = false, moveu = 0, pid = 0;
      el.style.touchAction = op.vertical ? "pan-x" : "pan-y";
      el.addEventListener("pointerdown", function (e) { if (e.button || e.target.closest("button,a,input,[data-sem-arraste]")) return; ativo = true; moveu = 0; pid = e.pointerId; x0 = op.vertical ? e.clientY : e.clientX; a0 = alvo; });
      el.addEventListener("pointermove", function (e) {
        if (!ativo) return; var dx = (op.vertical ? e.clientY : e.clientX) - x0; moveu = Math.max(moveu, Math.abs(dx));
        if (moveu > 6) { if (!el.classList.contains("is-arrastando")) { el.classList.add("is-arrastando"); try { el.setPointerCapture(pid); } catch (_) {} } alvo = lim(a0 - dx / passo() * (op.forca || 1)); mexer(); }
      });
      var soltar = function () { if (!ativo) return; ativo = false; el.classList.remove("is-arrastando"); if (moveu > 6) ir(Math.round(alvo)); };
      el.addEventListener("pointerup", soltar); el.addEventListener("pointercancel", soltar);
      el.addEventListener("click", function (e) { if (moveu > 6) { e.preventDefault(); e.stopPropagation(); moveu = 0; } }, true);
    }
    if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
    el.addEventListener("keydown", function (e) {
      var a = op.vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
      if (e.key === a[0]) { e.preventDefault(); api.ant(); } else if (e.key === a[1]) { e.preventDefault(); api.prox(); }
    });
    if (op.roda) {
      var acum = 0, trava = 0;
      el.addEventListener("wheel", function (e) {
        var d = op.roda === "horizontal" ? e.deltaX : (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
        if (!d || (op.roda === "horizontal" && Math.abs(e.deltaX) < Math.abs(e.deltaY))) return;
        var proximo = Math.round(alvo) + (d > 0 ? 1 : -1); if (!loop && (proximo < 0 || proximo > n - 1)) return;
        e.preventDefault(); acum += d; var agora = Date.now();
        if (Math.abs(acum) > 30 && agora - trava > 380) { trava = agora; acum = 0; ir(proximo); }
      }, { passive: false });
    }
    function agendar() {
      clearTimeout(tAuto); if (!op.auto || poucoMov || !visivel || sobre || document.hidden) return;
      tAuto = setTimeout(function () { if (!loop && Math.round(alvo) >= n - 1) ir(0); else api.prox(); }, op.auto);
    }
    if (op.auto) {
      if (op.pausar !== false) { el.addEventListener("pointerenter", function () { sobre = true; agendar(); }); el.addEventListener("pointerleave", function () { sobre = false; agendar(); }); }
      document.addEventListener("visibilitychange", agendar);
    }
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; el.classList.toggle("is-visivel", visivel); agendar(); }, { threshold: .2 }).observe(el);
    aplicar(pos, rel); ultimo = atual(); if (op.mudou) op.mudou(ultimo);
    return api;
  }

  function preparar(el) {
    var o = el.dataset, its = lerItens(el), n = its.length, su = Math.max(.2, Math.min(1, num(o.suavidade, 100) / 100)), raf = 0;
    el.classList.add("cx-zsl"); if (o.corTexto) el.style.setProperty("--cx-zsl-tx", o.corTexto); if (o.textoHover === "nao") el.classList.add("txt-fixo"); if (o.vazio === "solido") el.classList.add("vazio-solido");
    if (poucoMov) el.classList.add("is-estatico");
    var palco = document.createElement("div"); palco.className = "cx-zsl-palco";
    its.forEach(function (m) { var c = document.createElement("div"); c.className = "cx-zsl-item"; c.innerHTML = (m.img || m.video ? midia(m) : '<i class="cx-zsl-vazio"></i>') + '<div class="cx-zsl-txt"><h3>' + m.titulo + "</h3>" + (m.texto ? "<p>" + m.texto + "</p>" : "") + "</div>"; palco.appendChild(c); m.el.remove(); });
    palco.insertAdjacentHTML("beforeend", '<p class="cx-zsl-sub">' + (o.subtitulo || "Role para explorar") + "</p>");
    el.appendChild(palco);
    var C = [].slice.call(palco.querySelectorAll(".cx-zsl-item")), sub = palco.querySelector(".cx-zsl-sub");
    if (poucoMov) return;
    el.style.height = (100 + n * num(o.rolagem, 100)) + "vh";
    function atualizar() {
      raf = 0; var r = el.getBoundingClientRect(), tot = r.height - innerHeight, p = tot > 0 ? Math.max(0, Math.min(1, -r.top / tot)) * n : 0;
      var T = C.map(function (c, i) { var t = Math.max(0, Math.min(1, (p - i) / su)); return t * t * (3 - 2 * t); });
      C.forEach(function (c, i) {
        var t = T[i], prox = i < n - 1 ? T[i + 1] : 0;
        c.querySelector(".cx-zsl-txt").style.opacity = Math.max(0, Math.min((t - .55) / .35, 1 - prox * 4)).toFixed(3);
        var ix = 34 * (1 - t), iy = 30 * (1 - t);
        c.style.clipPath = "inset(" + iy.toFixed(2) + "% " + ix.toFixed(2) + "% round " + (24 * (1 - t)).toFixed(1) + "px)";
        c.style.visibility = (p - i > -1 && (i === n - 1 || p - i < 2)) ? "visible" : "hidden";
        c.firstElementChild.style.transform = "scale(" + (1.35 - .35 * t).toFixed(3) + ")";
        c.classList.toggle("is-cheio", t > .98); c.classList.toggle("is-ativo", p >= i - 1 && p < i + 1);
        var v = c.querySelector("video"); if (v) { if (p > i - 1 && p < i + 1.2) v.play().catch(function () {}); else v.pause(); }
      });
      sub.style.opacity = Math.max(0, 1 - p * 3).toFixed(2);
    }
    C.forEach(function (c) { var v = c.querySelector("video"); if (v) v.autoplay = false; });
    addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(atualizar); }, { passive: true }); addEventListener("resize", atualizar); atualizar();
  }
  function iniciar() { document.querySelectorAll('[data-cx="zoom-slider"]').forEach(function (el) { if (!el.__cx) { el.__cx = 1; preparar(el); } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
