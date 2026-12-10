/* SETTI · midiakit 2027 — hero em cilindro 3D + seções */
(function () {
  var K = window.KIT || {};
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var suave = function (t) { return 1 - Math.pow(1 - t, 3); };
  var dois = function (n) { return String(n).padStart(2, "0"); };

  /* ---------- abertura: anel de fotos ---------- */
  document.body.classList.add("carregando");
  var intro = $(".intro"), anel = $(".anel"), introN = $(".intro-n");
  var cartoes = (K.anel || []).map(function (n) {
    var c = document.createElement("div"); c.className = "cartao";
    c.innerHTML = '<img src="assets/anel/' + n + '.webp" alt="" decoding="async">';
    anel.appendChild(c); return c;
  });
  var t0 = performance.now(), DUR = calmo ? 400 : 2600, introViva = true;
  function anelQuadro(t) {
    if (!introViva) return;
    var w = innerWidth, h = innerHeight, R = Math.min(w * (w < 600 ? .33 : .27), h * .3), cw = R * (w < 600 ? .4 : .32);
    anel.style.setProperty("--cw", cw + "px"); anel.style.setProperty("--ch", cw * 1.25 + "px");
    var k = lim((t - t0) / DUR, 0, 1), giro = (t - t0) * .03, lamina = 64 * (1 - k * k);
    anel.style.transform = "rotateX(" + (20 * (1 - k)).toFixed(2) + "deg)";
    cartoes.forEach(function (c, i) {
      var a = (giro + i * 360 / cartoes.length) * Math.PI / 180, x = Math.cos(a) * R, y = Math.sin(a) * R;
      c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate3d(" + (-Math.sin(a)).toFixed(3) + "," + Math.cos(a).toFixed(3) + ",0," + lamina.toFixed(1) + "deg)";
    });
    if (introN) introN.textContent = String(Math.round(k * 100)).padStart(3, "0");
    requestAnimationFrame(anelQuadro);
  }
  requestAnimationFrame(anelQuadro);
  function sairIntro() {
    if (!intro || intro.classList.contains("sai")) return;
    intro.classList.add("sai"); document.body.classList.remove("carregando");
    setTimeout(function () { introViva = false; intro.remove(); }, 1000);
  }
  function agendar() { setTimeout(sairIntro, Math.max(0, DUR + 200 - (performance.now() - t0))); }
  if (document.readyState === "complete") agendar(); else addEventListener("load", agendar);
  setTimeout(sairIntro, 5000);
  intro && intro.addEventListener("click", sairIntro);

  /* ---------- links de contato ---------- */
  var wa = "https://wa.me/" + K.whatsapp + "?text=" + encodeURIComponent(K.mensagem || "");
  ["#link-whats"].forEach(function (s) { var a = $(s); if (a) a.href = wa; });
  $$("[data-whats]").forEach(function (a) { a.href = wa; });

  /* ---------- redes (com ícone) ---------- */
  var IC = K.icones || {};
  function icone(nome) { var d = IC[nome.toLowerCase()]; return d ? '<svg class="r-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>' : ""; }
  var ul = $("#redes");
  if (ul && K.redes) ul.innerHTML = K.redes.map(function (r, i) {
    return '<li><a href="' + r.url + '" target="_blank" rel="noopener"><span class="r-n">' + icone(r.nome) + '<span>↗</span></span>' +
      '<span><span class="r-nome">' + r.nome + '</span><span class="r-user">' + r.usuario + "</span></span></a></li>";
  }).join("");
  var ur = $("#rod-redes");
  if (ur && K.redes) ur.innerHTML = K.redes.map(function (r) {
    return '<li><a href="' + r.url + '" target="_blank" rel="noopener" aria-label="' + r.nome + '">' + icone(r.nome) + "</a></li>";
  }).join("");

  /* ---------- hora local ---------- */
  var hora = $("#hora");
  function relogio() { if (hora) hora.textContent = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }).format(new Date()); }
  relogio(); setInterval(relogio, 20000);

  /* ---------- topo ---------- */
  var topo = $(".topo");

  /* ---------- hero: cilindro de banners ---------- */
  var raiz = document.documentElement, hero = $(".hero");
  var banners = $$(".banner"), NB = banners.length;
  var faixa = $(".titulos-faixa"), regua = $(".regua"), etiqueta = $(".etiqueta"), desc = $(".desc");
  hero.style.setProperty("--nb", NB);
  faixa.innerHTML = banners.map(function (b) { return "<span>" + b.dataset.titulo + "</span>"; }).join("");
  regua.innerHTML = banners.map(function (b) { return '<button type="button" aria-label="' + b.dataset.titulo.replace(/&/g, "&amp;") + '"></button>'; }).join("");
  var titulos = $$("span", faixa), marcas = $$("button", regua);

  var BW = 860, BH = 538, R = 700, PASSO = 38;            // graus entre banners
  function medirCil() {
    var w = innerWidth, h = innerHeight, celular = w < 760;
    if (celular) { BW = w * .84; BH = Math.min(h * .62, BW * 1.45); }
    else { BH = Math.min(h * .6, w * .5 / 1.6); BW = BH * 1.6; }
    raiz.style.setProperty("--bw", BW.toFixed(1) + "px"); raiz.style.setProperty("--bh", BH.toFixed(1) + "px");
    PASSO = celular ? 34 : 38;
    R = (BH * 1.1) / (2 * Math.sin(PASSO * Math.PI / 360));   // distância entre centros ≈ 1,1 × altura
  }
  medirCil();
  function heroFim() { return (NB - 1) * innerHeight; }       // rolagem em que o último banner fica de frente
  function irPara(i) { scrollTo({ top: lim(i, 0, NB - 1) * innerHeight, behavior: calmo ? "auto" : "smooth" }); }
  marcas.forEach(function (m, i) { m.addEventListener("click", function () { irPara(i); }); });

  var alvoP = 0, pc = 0, atual = -1, tEncaixe;
  function lerHero() {
    alvoP = lim(scrollY / innerHeight, 0, NB - 1);
    // rolagem solta (barra, toque) dentro da hero: encaixa no banner mais perto
    clearTimeout(tEncaixe);
    tEncaixe = setTimeout(function () {
      if (scrollY < heroFim() - 1 && Math.abs(alvoP - Math.round(alvoP)) > .01) irPara(Math.round(alvoP));
    }, 180);
  }
  addEventListener("scroll", lerHero, { passive: true });
  addEventListener("resize", function () { medirCil(); lerHero(); });
  lerHero(); pc = alvoP;

  function ativar(i) {
    if (i === atual) return; atual = i;
    banners.forEach(function (b, k) { b.classList.toggle("ativo", k === i); if (k === i) b.removeAttribute("inert"); else b.setAttribute("inert", ""); });
    titulos.forEach(function (t, k) { t.classList.toggle("on", k === i); });
    marcas.forEach(function (m, k) { m.classList.toggle("on", k === i); });
    etiqueta.textContent = banners[i].dataset.tag; desc.textContent = banners[i].dataset.desc;
  }
  function desenharCil() {
    if (scrollY > innerHeight * (NB + .2)) return;            // hero fora da tela
    var d = alvoP - pc;
    pc = (calmo || Math.abs(d) < .0005) ? alvoP : pc + d * .12;
    for (var i = 0; i < NB; i++) {
      var dist = i - pc;
      dist = ((dist + NB / 2) % NB + NB) % NB - NB / 2;           // cilindro sem fim: o último aparece antes do primeiro
      var ad = Math.abs(dist), ang = dist * PASSO, rad = ang * Math.PI / 180, b = banners[i];
      if (ad > 1.45) { b.style.visibility = "hidden"; continue; }
      b.style.visibility = "visible";
      var y = Math.sin(rad) * R, z = (Math.cos(rad) - 1) * R;
      b.style.transform = "translate3d(0," + y.toFixed(1) + "px," + z.toFixed(1) + "px) rotateX(" + (-ang).toFixed(2) + "deg)";
      b.style.opacity = ((1 - lim(ad - .35, 0, 1) * .55) * (1 - lim((ad - 1.15) / .3, 0, 1))).toFixed(3);
      b.style.filter = ad > .04 ? "blur(" + Math.min(8, ad * 7).toFixed(1) + "px)" : "none";
      b.style.zIndex = String(100 - Math.round(ad * 10));
    }
    var i0 = Math.floor(pc), i1 = Math.min(NB - 1, i0 + 1), f = pc - i0;
    var c0 = titulos[i0].offsetLeft + titulos[i0].offsetWidth / 2, c1 = titulos[i1].offsetLeft + titulos[i1].offsetWidth / 2;
    faixa.style.transform = "translateX(" + (innerWidth / 2 - (c0 + (c1 - c0) * f)).toFixed(1) + "px)";
    var perto = Math.round(pc); ativar(perto);
    etiqueta.style.opacity = desc.style.opacity = (1 - lim(Math.abs(pc - perto) * 3, 0, 1)).toFixed(2);
  }

  /* roda do mouse na hero: um gesto = um banner; depois do último, a página rola normal */
  var acumulado = 0, travado = 0;
  addEventListener("wheel", function (e) {
    if (e.ctrlKey) return;
    var y = scrollY, fimH = heroFim(), desce = e.deltaY > 0;
    var naHero = desce ? y < fimH - 2 : (y <= fimH + 2 && y > 2);
    if (!naHero) return;
    e.preventDefault();
    var agora = performance.now();
    if (agora < travado) { acumulado = 0; return; }
    acumulado += e.deltaY;
    if (Math.abs(acumulado) > 30) {
      irPara(Math.round(alvoP) + (acumulado > 0 ? 1 : -1));
      acumulado = 0; travado = agora + 750;
    }
  }, { passive: false });
  addEventListener("keydown", function (e) {
    var k = e.key, y = scrollY, fimH = heroFim();
    if ((k === "ArrowDown" || k === "PageDown") && y < fimH - 2) { e.preventDefault(); irPara(Math.round(alvoP) + 1); }
    if ((k === "ArrowUp" || k === "PageUp") && y <= fimH + 2 && y > 2) { e.preventDefault(); irPara(Math.round(alvoP) - 1); }
  });

  /* ---------- release: palavras acendem com a rolagem ---------- */
  var lead = $(".palavras"), palavras = [];
  if (lead && !calmo) {
    lead.innerHTML = lead.textContent.trim().split(/\s+/).map(function (w) { return '<span class="p">' + w + "</span>"; }).join(" ");
    palavras = $$(".p", lead);
  }

  /* ---------- booking: mutoscópio ---------- */
  var mq = $(".muto-quadros"), mn = $(".muto-n"), trilho = $(".booking-trilho");
  var quadros = (K.flip || []).map(function (n, i) {
    var im = document.createElement("img"); im.src = "assets/flip/" + n + ".webp"; im.alt = ""; im.loading = "lazy"; im.decoding = "async";
    if (!i) im.classList.add("on"); mq.appendChild(im); return im;
  });
  var qAtual = 0;
  function mostraQuadro(i) {
    i = (i + quadros.length) % quadros.length;
    if (i === qAtual) return;
    quadros[qAtual].classList.remove("on"); quadros[i].classList.add("on"); qAtual = i;
    if (mn) mn.textContent = dois(i + 1);
  }
  var estreito = matchMedia("(max-width: 860px)");
  var mutoVisivel = false;
  new IntersectionObserver(function (e) { mutoVisivel = e[0].isIntersecting; }).observe(mq);
  setInterval(function () { if ((estreito.matches || calmo) && mutoVisivel) mostraQuadro(qAtual + 1); }, 900);

  /* ---------- rolagem ---------- */
  function rolagem() {
    var y = scrollY, h = innerHeight;
    topo.classList.toggle("solido", y > heroFim() + h * .5);
    if (palavras.length) {
      var b = lead.getBoundingClientRect(), k = lim((h * .88 - b.top) / (h * .5), 0, 1), on = Math.round(k * palavras.length);
      palavras.forEach(function (p, i) { p.classList.toggle("on", i < on); });
    }
    if (!estreito.matches && !calmo && trilho) {
      var t = trilho.getBoundingClientRect(), pk = lim(-t.top / (t.height - h), 0, .999);
      mostraQuadro(Math.floor(pk * quadros.length));
    }
  }
  addEventListener("scroll", rolagem, { passive: true }); addEventListener("resize", rolagem);
  rolagem();
  (function loop() { desenharCil(); requestAnimationFrame(loop); })();

  /* ---------- entradas e disco ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.target.classList.contains("disco")) { e.target.classList.toggle("gira", e.isIntersecting); if (e.isIntersecting) e.target.classList.add("on"); }
      else if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); }
    });
  }, { threshold: .15 });
  $$(".revela").forEach(function (el) { io.observe(el); });

  /* ---------- vídeo: carrega o YouTube só no clique ---------- */
  $$(".video-capa").forEach(function (bt) {
    bt.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + bt.dataset.yt + "?start=" + bt.dataset.inicio + "&autoplay=1&rel=0";
      f.title = "Set do Setti #01 — Vila da Glória"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
      bt.replaceWith(f);
    });
  });

  /* ---------- galeria: carrossel com a foto do meio em destaque ---------- */
  var gt = $(".gal-trilho"), gn = $(".gal-n");
  if (gt) {
    var gItens = $$(".gal-item", gt), GN = gItens.length, gAtual = 0;
    function posGal() {
      gItens.forEach(function (it, i) {
        var d = ((i - gAtual) % GN + GN + Math.floor(GN / 2)) % GN - Math.floor(GN / 2);   // volta infinita
        var ad = Math.abs(d), largo = innerWidth > 760;
        var x = d * (largo ? 74 : 86), s = ad ? .72 : 1;
        it.style.transform = "translateX(calc(-50% + " + x + "%)) scale(" + s + ")";
        it.style.opacity = ad === 0 ? 1 : ad === 1 ? .42 : 0;
        it.style.filter = ad ? "blur(4px)" : "none";
        it.style.zIndex = 10 - ad;
        it.style.pointerEvents = ad > 1 ? "none" : "auto";
        it.classList.toggle("on", ad === 0);
      });
      if (gn) gn.textContent = dois(gAtual + 1);
    }
    function irGal(k) { gAtual = ((gAtual + k) % GN + GN) % GN; posGal(); }
    $$(".gal-seta").forEach(function (b) { b.addEventListener("click", function () { irGal(+b.dataset.dir); }); });
    gItens.forEach(function (it, i) { it.addEventListener("click", function () { if (!it.classList.contains("on")) { var d = ((i - gAtual) % GN + GN + Math.floor(GN / 2)) % GN - Math.floor(GN / 2); irGal(d); } }); });
    gt.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") irGal(1); if (e.key === "ArrowLeft") irGal(-1); });
    var gx = null;
    gt.addEventListener("pointerdown", function (e) { gx = e.clientX; });
    addEventListener("pointerup", function (e) { if (gx === null) return; var dx = e.clientX - gx; gx = null; if (Math.abs(dx) > 40) irGal(dx < 0 ? 1 : -1); });
    addEventListener("resize", posGal);
    posGal();
  }

  /* ---------- release: "ver mais" no celular ---------- */
  var vm = $(".ver-mais");
  vm && vm.addEventListener("click", function () {
    var ab = $("#release-cols").classList.toggle("aberto");
    vm.setAttribute("aria-expanded", ab); vm.textContent = ab ? "Ver menos ↑" : "Ver mais ↓";
  });

  /* ---------- rodapé: fotos se revelando sozinhas quando o mouse não está lá ---------- */
  var rastro = $('.rod-rastro [data-cx="image-path-effect"]');
  if (rastro && !calmo) {
    var dentro = false, visivel = false;
    rastro.addEventListener("pointerenter", function () { dentro = true; });
    rastro.addEventListener("pointerleave", function () { dentro = false; });
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }).observe(rastro);
    setInterval(function () {
      if (dentro || !visivel || innerWidth <= 860) return;
      var r = rastro.getBoundingClientRect();
      rastro.dispatchEvent(new PointerEvent("pointermove", { clientX: r.left + 100 + Math.random() * (r.width - 200), clientY: r.top + 110 + Math.random() * (r.height - 220) }));
    }, 420);
  }

  /* ---------- rodapé: cartão com fotos trocando ---------- */
  var rc = $(".rod-card-fotos");
  if (rc) {
    var rf = ["a02", "a05", "a08", "a11", "a14"].map(function (n, i) {
      var im = document.createElement("img"); im.src = "assets/anel/" + n + ".webp"; im.alt = ""; im.loading = "lazy";
      if (!i) im.classList.add("on"); rc.appendChild(im); return im;
    });
    var ri = 0;
    if (!calmo) setInterval(function () { rf[ri].classList.remove("on"); ri = (ri + 1) % rf.length; rf[ri].classList.add("on"); }, 1600);
  }

  /* ---------- aviso ---------- */
  var aviso = $("#aviso"), tAviso;
  function avisar(txt) { aviso.textContent = txt; aviso.classList.add("on"); clearTimeout(tAviso); tAviso = setTimeout(function () { aviso.classList.remove("on"); }, 2400); }

  /* ---------- copiar release ---------- */
  var bt = $("#copiar-release");
  bt && bt.addEventListener("click", function () {
    var txt = $$("#release-texto p").map(function (p) { return p.textContent.replace(/\s+/g, " ").trim(); }).join("\n\n");
    var plano = function () { window.prompt("Copie o release:", txt); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { avisar("Release copiado"); }, plano);
    else plano();
  });

  /* ---------- PDF ---------- */
  var pdf = $("#salvar-pdf");
  pdf && pdf.addEventListener("click", function () { window.print(); });
  addEventListener("beforeprint", function () { palavras.forEach(function (p) { p.classList.add("on"); }); });
})();
