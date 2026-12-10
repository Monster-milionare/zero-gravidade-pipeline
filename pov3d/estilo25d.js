// Estilo 2.5D: personagens 2D (bonequinhos de papel com contorno preto, cabeca branca redonda) dentro do cenario 3D.
// Troca a funcao personagem() do motor 3D: cada personagem vira um Sprite com textura de canvas redesenhada a cada
// quadro (boca, piscada, bracos e olhar continuam vindo do diretor3d.js, por objetos "fantasma" com a mesma interface).
// v2: nada fica parado. Expressao por acao (grita, susto, danca, cai, treme...), inclinacao ao correr, estica/achata
// ao pular, linhas de velocidade e poeira, bichos 2D (ganso, emu, cachorro...), bandos (varios num desenho so) e
// acoes novas de movimento: entra, foge, pula, voa, ataca, gira, corre-volta.
(function () {
  // so liga quando o render pede (engine.html?25d=1): o resto do canal continua no 3D normal
  if (!/[?&]25d=1/.test(location.search) && !window.FORCAR_25D) return;
  const W0 = 320, H0 = 640;                 // canvas de 1 personagem (alto o bastante para capacete + penacho: nada cortado)
  const PX = 2.81 / H0;                     // unidades de mundo por pixel (cabeca fica em ~1,8 m, como no 3D)
  const css = c => (typeof c === 'number') ? '#' + c.toString(16).padStart(6, '0') : (c || '#888888');
  const escurecer = (hex, k) => { const n = parseInt(css(hex).slice(1), 16); const f = v => Math.max(0, Math.round(v * (1 - k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const L = 7;            // espessura do contorno
  const CAPAC = /capacete|galea|elmo|kabuto|astro|policial/, COROA = /coroa|louros/, ABA = /cartola|largo|safari|palha|dama|bombeiro|mongol|conico|aviador|bicorne/;
  const GORRO = /bone|boina|quepe|gorro|touca|barrete|bandana|turbante|capuz|nemes|visor/;
  const ez = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);

  function contorno(g, fill, lw) { g.fillStyle = fill; g.fill(); g.lineWidth = lw || L; g.strokeStyle = '#111'; g.stroke(); }

  // ---------------------------------------------------------------- olhos e boca por expressao
  function rosto(g, o, st, fx, fy, pele) {
    const ex = st.expr;
    g.strokeStyle = '#111'; g.lineWidth = 7;
    // sobrancelhas
    const brava = o.brava || ex === 'bravo' || ex === 'esforco';
    const assust = ex === 'susto' || ex === 'grito' || ex === 'medo';
    for (const s of [-1, 1]) { g.beginPath(); const bx = fx + s * 30, by = fy - 36 - (assust ? 12 : 0);
      if (brava) { g.moveTo(bx - 16, by - s * 7); g.lineTo(bx + 16, by + s * 7); }
      else if (assust) { g.moveTo(bx - 15, by + s * 3); g.quadraticCurveTo(bx, by - 8, bx + 15, by - s * 3); }
      else { g.moveTo(bx - 16, by); g.lineTo(bx + 16, by - 4); }
      g.stroke(); }
    // olhos
    for (const s of [-1, 1]) {
      const exx = fx + s * 30, ey = fy - 6;
      if (ex === 'feliz') { g.lineWidth = 7; g.beginPath(); g.arc(exx, ey + 6, 13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
      if (ex === 'tonto') { g.lineWidth = 6; g.beginPath(); g.moveTo(exx - 11, ey - 11); g.lineTo(exx + 11, ey + 11); g.moveTo(exx + 11, ey - 11); g.lineTo(exx - 11, ey + 11); g.stroke(); continue; }
      if (assust) { g.beginPath(); g.arc(exx, ey, 19, 0, Math.PI * 2); contorno(g, '#fff', 5); g.fillStyle = '#111'; g.beginPath(); g.arc(exx + (st.olhaX || 0) * 5, ey, 6, 0, Math.PI * 2); g.fill(); continue; }
      if (st.piscar < 0.5) { g.lineWidth = 7; g.beginPath(); g.moveTo(exx - 13, ey); g.lineTo(exx + 13, ey); g.stroke(); continue; }
      g.fillStyle = '#111'; g.beginPath(); g.ellipse(exx, ey, 12, 16, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(exx + 4, ey - 6, 4, 0, Math.PI * 2); g.fill();
      if (st.meioFechado && !ex) { g.fillStyle = pele; g.fillRect(exx - 16, ey - 20, 32, 15); g.lineWidth = 6; g.beginPath(); g.moveTo(exx - 15, ey - 5); g.lineTo(exx + 15, ey - 5); g.stroke(); }
    }
    g.fillStyle = ex === 'bravo' || ex === 'esforco' ? 'rgba(220,60,50,0.45)' : 'rgba(232,120,110,0.35)';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * 52, fy + 18, 12, 7, 0, 0, Math.PI * 2); g.fill(); }
    if (o.barba) { g.beginPath(); g.moveTo(fx - 50, fy + 18); g.quadraticCurveTo(fx, fy + 105, fx + 50, fy + 18); g.quadraticCurveTo(fx, fy + 48, fx - 50, fy + 18); contorno(g, css(o.barba)); }
    if (o.bigode) { g.fillStyle = css(o.bigode); g.beginPath(); g.ellipse(fx - 14, fy + 22, 17, 8, -0.2, 0, Math.PI * 2); g.ellipse(fx + 14, fy + 22, 17, 8, 0.2, 0, Math.PI * 2); g.fill(); }
    // boca
    const ab = st.boca;
    if (ex === 'grito') { g.beginPath(); g.ellipse(fx, fy + 44, 22, 24 + ab * 10, 0, 0, Math.PI * 2); contorno(g, '#5a1a14', 6); g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(fx, fy + 58, 12, 7, 0, 0, Math.PI * 2); g.fill(); }
    else if (ex === 'susto') { g.beginPath(); g.ellipse(fx, fy + 42, 11, 15, 0, 0, Math.PI * 2); contorno(g, '#5a1a14', 6); }
    else if (ex === 'feliz') { g.beginPath(); g.moveTo(fx - 22, fy + 30); g.quadraticCurveTo(fx, fy + 66 + ab * 10, fx + 22, fy + 30); g.closePath(); contorno(g, '#5a1a14', 6); }
    else if (ex === 'medo' || ex === 'tonto') { g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 6; i++) { const xx = fx - 18 + i * 6, yy = fy + 40 + (i % 2 ? -4 : 4); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
    else if (ex === 'esforco' || (ex === 'bravo' && ab < 0.1)) { g.beginPath(); g.roundRect(fx - 18, fy + 32, 36, 16, 4); contorno(g, '#fff', 5); g.beginPath(); g.moveTo(fx - 18, fy + 40); g.lineTo(fx + 18, fy + 40); g.lineWidth = 3; g.stroke(); }
    else if (ab > 0.08) { g.beginPath(); g.ellipse(fx, fy + 38, 14 - ab * 3, 4 + ab * 16, 0, 0, Math.PI * 2); contorno(g, '#5a1a14'); }
    else { g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); if (o.brava) { g.moveTo(fx - 13, fy + 38); g.lineTo(fx + 13, fy + 36); } else g.arc(fx, fy + 28, 13, 0.3, Math.PI - 0.3); g.stroke(); }
    // extras: gota de suor (medo/esforco), estrelinhas (tonto)
    if (ex === 'medo' || ex === 'esforco') { g.beginPath(); const gx = fx + 70, gy = fy - 40 + (st.t * 40 % 30); g.moveTo(gx, gy - 16); g.quadraticCurveTo(gx + 11, gy + 2, gx, gy + 8); g.quadraticCurveTo(gx - 11, gy + 2, gx, gy - 16); contorno(g, '#8fd0ff', 4); }
    if (ex === 'tonto') { for (let i = 0; i < 3; i++) { const a = st.t * 5 + i * 2.1; estrela(g, fx + Math.cos(a) * 70, fy - 95 + Math.sin(a) * 14, 11); } }
  }
  function estrela(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); contorno(g, '#ffd23a', 3); }

  // ---------------------------------------------------------------- humano (feijao + cabeca redonda)
  function humano(g, o, st, cx, chao) {
    const roupa = css(o.roupa), pele = '#e9e6df';
    const passo = st.passo || 0;
    for (const s of [-1, 1]) {
      const px = cx + s * 26, sw = Math.sin(passo) * 22 * s, lev = Math.max(0, Math.sin(passo * s)) * (st.correndo ? 14 : 6);
      g.strokeStyle = '#111'; g.lineWidth = 9; g.beginPath(); g.moveTo(px, chao - 120); g.lineTo(px + sw, chao - 8 - lev); g.stroke();
      g.beginPath(); g.ellipse(px + sw + 8, chao - 6 - lev, 15, 8, 0, 0, Math.PI * 2); contorno(g, css(o.bota || 0x222222));
    }
    const ct = chao - 330, cb = chao - 110;
    g.beginPath();
    if (o.vestido) { g.moveTo(cx - 52, ct + 10); g.quadraticCurveTo(cx, ct - 18, cx + 52, ct + 10); g.lineTo(cx + 92, cb + 8); g.quadraticCurveTo(cx, cb + 30, cx - 92, cb + 8); g.closePath(); }
    else { g.moveTo(cx - 58, ct + 18); g.quadraticCurveTo(cx, ct - 14, cx + 58, ct + 18); g.quadraticCurveTo(cx + 76, cb - 40, cx + 62, cb); g.quadraticCurveTo(cx, cb + 22, cx - 62, cb); g.quadraticCurveTo(cx - 76, cb - 40, cx - 58, ct + 18); g.closePath(); }
    contorno(g, roupa);
    g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(cx + 18, ct - 20, 80, cb - ct + 60);
    if (o.xadrez) { g.strokeStyle = css(o.xadrez); g.globalAlpha = 0.45; g.lineWidth = 9; for (let i = -6; i < 8; i++) { g.beginPath(); g.moveTo(cx - 90, ct + i * 34); g.lineTo(cx + 90, ct + i * 34); g.stroke(); g.beginPath(); g.moveTo(cx - 90 + i * 34, ct - 20); g.lineTo(cx - 90 + i * 34, cb + 30); g.stroke(); } g.globalAlpha = 1; }
    g.restore();
    if (o.capa || o.manto) { g.fillStyle = css(o.capa || o.manto); g.globalAlpha = 0.9; g.fillRect(cx - 62, ct + 30, 14, cb - ct - 40); g.fillRect(cx + 48, ct + 30, 14, cb - ct - 40); g.globalAlpha = 1; }
    if (o.cinto) { g.fillStyle = css(o.cinto); g.fillRect(cx - 64, cb - 64, 128, 13); g.strokeStyle = '#111'; g.lineWidth = 3; g.strokeRect(cx - 64, cb - 64, 128, 13); }
    if (o.botoes) { g.fillStyle = css(o.botoes); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx, ct + 50 + i * 40, 6, 0, Math.PI * 2); g.fill(); } }
    if (o.gola) { g.beginPath(); g.ellipse(cx, ct + 8, 42, 14, 0, 0, Math.PI * 2); contorno(g, '#f6f1e6'); }
    if (o.lenco || o.gravata) { g.beginPath(); g.moveTo(cx - 14, ct + 6); g.lineTo(cx + 14, ct + 6); g.lineTo(cx + 8, ct + 90); g.lineTo(cx, ct + 104); g.lineTo(cx - 8, ct + 90); g.closePath(); contorno(g, css(o.lenco || o.gravata), 4); }
    // cabeca
    const hy0 = ct - 80, R = 86;
    if (o.cabelo && o.cabeloLongo) { g.beginPath(); g.ellipse(cx, hy0 + 30, R + 10, R + 30, 0, 0, Math.PI * 2); contorno(g, css(o.cabelo)); }
    g.beginPath(); g.arc(cx, hy0, R, 0, Math.PI * 2); contorno(g, pele);
    g.save(); g.beginPath(); g.arc(cx, hy0, R - 3, 0, Math.PI * 2); g.clip(); g.fillStyle = 'rgba(0,0,0,0.07)'; g.beginPath(); g.arc(cx + 40, hy0 + 20, R, 0, Math.PI * 2); g.fill(); g.restore();
    const ox = Math.max(-1, Math.min(1, -(st.ry || 0) * 2.2)) * 22, oy = Math.max(-1, Math.min(1, (st.rx || 0) * 3)) * 10;
    const fx = cx + ox, fy = hy0 + oy;
    if (o.cabelo && !o.chapeu) { g.beginPath(); g.arc(cx, hy0, R, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(cx, hy0 - R * 0.35, cx - R * 0.95, hy0 - R * 0.25); g.closePath(); contorno(g, css(o.cabelo)); }
    rosto(g, o, st, fx, fy, pele);
    if (o.oculos) { g.lineWidth = 5; g.strokeStyle = '#111'; for (const s of [-1, 1]) { g.beginPath(); g.arc(fx + s * 30, fy - 6, 20, 0, Math.PI * 2); g.stroke(); } g.beginPath(); g.moveTo(fx - 10, fy - 8); g.lineTo(fx + 10, fy - 8); g.stroke(); }
    chapeu(g, o, cx, hy0, R);
    // bracos DEPOIS da cabeca (rotacao vinda do diretor) + maos brancas + objeto na mao
    const ombroY = ct + 44;
    for (const [s, ang, angX] of [[-1, st.bE, st.bEx], [1, st.bD, st.bDx]]) {
      const ox = cx + s * 60;
      let a = (ang || 0) + s * 0.45;
      const up = Math.max(0, -Math.cos(a)); a -= s * 0.6 * up;          // braco pra cima abre pra fora (nao some atras da cabeca)
      const comp = (105 + up * 30) * (1 - Math.min(0.5, Math.abs(angX || 0) * 0.3));
      const hx = ox + Math.sin(a) * comp, hy = ombroY + Math.cos(a) * comp;
      g.strokeStyle = '#111'; g.lineWidth = 10; g.beginPath(); g.moveTo(ox, ombroY); g.lineTo(hx, hy); g.stroke();
      if (s === 1 && o.espada) { g.save(); g.translate(hx, hy); g.rotate(-a + Math.PI); g.beginPath(); g.rect(-5, -8, 10, 120); contorno(g, '#cfd3dc', 5); g.beginPath(); g.rect(-16, -8, 32, 9); contorno(g, '#8a6a2a', 4); g.restore(); }
      if (s === 1 && o.lanca) { const lx = Math.max(hx, cx + 96); g.strokeStyle = '#5a3a20'; g.lineWidth = 8; g.beginPath(); g.moveTo(lx, hy + 110); g.lineTo(lx, hy - 250); g.stroke(); g.beginPath(); g.moveTo(lx - 12, hy - 248); g.lineTo(lx, hy - 290); g.lineTo(lx + 12, hy - 248); g.closePath(); contorno(g, '#cfd3dc', 5); }
      if (s === 1 && o.objeto) objeto(g, o.objeto, hx, hy, st);
      g.beginPath(); g.arc(hx, hy, 13, 0, Math.PI * 2); contorno(g, pele);
    }
    if (o.escudo) { g.beginPath(); g.ellipse(cx - 82, ct + 120, 38, 54, 0, 0, Math.PI * 2); contorno(g, css(o.escudo === true ? 0xb8321e : o.escudo)); g.beginPath(); g.arc(cx - 82, ct + 120, 10, 0, Math.PI * 2); contorno(g, '#d9b24a', 4); }
  }
  function chapeu(g, o, cx, hy0, R) {
    const ch = o.chapeu || '', cc = css(o.corChapeu || 0x3a4a2a);
    if (CAPAC.test(ch)) {
      g.beginPath(); g.ellipse(cx, hy0 - 34, R + 8, R * 0.78, 0, Math.PI, Math.PI * 2); g.closePath(); contorno(g, cc);
      g.beginPath(); g.roundRect(cx - R - 22, hy0 - 44, 2 * R + 44, 14, 7); contorno(g, escurecer(cc, 0.2));
      if (/romano|galea|centuriao/.test(ch)) { g.beginPath(); g.ellipse(cx, hy0 - R - 18, 16, 34, 0, 0, Math.PI * 2); contorno(g, '#c8281e'); }
    } else if (/viking|chifre/.test(ch)) {
      g.beginPath(); g.arc(cx, hy0 - 6, R + 6, Math.PI, Math.PI * 2); g.closePath(); contorno(g, '#8a8f98');
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 70, hy0 - 50); g.quadraticCurveTo(cx + s * 130, hy0 - 70, cx + s * 120, hy0 - 140); g.quadraticCurveTo(cx + s * 100, hy0 - 90, cx + s * 52, hy0 - 70); g.closePath(); contorno(g, '#f2e8cc'); }
    } else if (COROA.test(ch)) {
      g.beginPath(); g.moveTo(cx - 58, hy0 - 62); for (let i = 0; i <= 4; i++) { g.lineTo(cx - 58 + i * 29, hy0 - (i % 2 ? 98 : 120)); } g.lineTo(cx + 58, hy0 - 62); g.closePath(); contorno(g, /louros/.test(ch) ? '#4a9a3a' : '#f2c230');
    } else if (ABA.test(ch)) {
      if (/bicorne/.test(ch)) { g.beginPath(); g.moveTo(cx - 120, hy0 - 52); g.quadraticCurveTo(cx, hy0 - 170, cx + 120, hy0 - 52); g.quadraticCurveTo(cx, hy0 - 82, cx - 120, hy0 - 52); contorno(g, cc); }
      else { const alto = /cartola/.test(ch) ? 110 : /conico|mongol/.test(ch) ? 0 : 52;
        if (/conico|mongol/.test(ch)) { g.beginPath(); g.moveTo(cx - 130, hy0 - 52); g.lineTo(cx, hy0 - 150); g.lineTo(cx + 130, hy0 - 52); g.closePath(); contorno(g, cc); }
        else { g.beginPath(); g.rect(cx - 62, hy0 - 60 - alto, 124, alto); contorno(g, cc); g.beginPath(); g.ellipse(cx, hy0 - 58, 120, 18, 0, 0, Math.PI * 2); contorno(g, cc); } }
    } else if (GORRO.test(ch)) {
      g.beginPath(); g.ellipse(cx, hy0 - 38, R + 2, R * 0.72, 0, Math.PI, Math.PI * 2); g.closePath(); contorno(g, cc);
      if (/bone|quepe|visor/.test(ch)) { g.beginPath(); g.ellipse(cx + 44, hy0 - 40, 60, 11, 0, 0, Math.PI * 2); contorno(g, escurecer(cc, 0.25)); }
    }
  }
  function objeto(g, nome, x, y, st) {
    g.save(); g.translate(x, y);
    if (nome === 'tocha') { g.beginPath(); g.rect(-6, -70, 12, 80); contorno(g, '#6a4a2a', 4); const f = 1 + Math.sin(st.t * 18) * 0.15; g.beginPath(); g.ellipse(0, -84, 16 * f, 26 * f, 0, 0, Math.PI * 2); contorno(g, '#ffb02e', 4); g.fillStyle = '#fff2a0'; g.beginPath(); g.ellipse(0, -80, 7, 12, 0, 0, Math.PI * 2); g.fill(); }
    else if (nome === 'carta' || nome === 'papel') { g.rotate(-0.2); g.beginPath(); g.rect(-30, -50, 60, 44); contorno(g, '#f6f1e2', 4); g.strokeStyle = '#999'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-20, -38 + i * 11); g.lineTo(20, -38 + i * 11); g.stroke(); } }
    else if (nome === 'binoculo') { for (const s of [-1, 1]) { g.beginPath(); g.rect(s * 14 - 10, -40, 20, 34); contorno(g, '#333', 4); } }
    else if (nome === 'pao') { g.beginPath(); g.ellipse(0, -16, 34, 16, -0.3, 0, Math.PI * 2); contorno(g, '#d9a050', 4); }
    else if (nome === 'balde') { g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.lineTo(20, 52); g.lineTo(-20, 52); g.closePath(); contorno(g, '#8a6a3a', 4); g.strokeStyle = '#5a4a2a'; g.lineWidth = 4; for (const yy of [14, 36]) { g.beginPath(); g.moveTo(-24, yy); g.lineTo(24, yy); g.stroke(); } g.strokeStyle = '#111'; g.beginPath(); g.arc(0, 0, 24, Math.PI, Math.PI * 2); g.stroke(); }
    else if (nome === 'saco') { g.beginPath(); g.ellipse(0, 30, 34, 40, 0, 0, Math.PI * 2); contorno(g, '#b8a070', 4); g.fillStyle = '#111'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.fillText('$', 0, 44); }
    g.restore();
  }

  // ---------------------------------------------------------------- bichos (de perfil, olhando para a direita)
  const AVES = {
    ganso: {corpo: '#f4f1ea', bico: '#f08a24', pesc: 80, perna: 42, larg: 70, alt: 46, cab: 22},
    pato: {corpo: '#f7f0d8', bico: '#f2a51e', pesc: 30, perna: 26, larg: 62, alt: 40, cab: 22},
    galinha: {corpo: '#f2ece0', bico: '#f2b21e', pesc: 18, perna: 34, larg: 56, alt: 46, cab: 20, crista: '#d8281e'},
    pombo: {corpo: '#8a909e', bico: '#3a3a3a', pesc: 14, perna: 22, larg: 52, alt: 34, cab: 17, pescCor: '#5aa08a'},
    emu: {corpo: '#5a4a3a', bico: '#3a3028', pesc: 150, perna: 140, larg: 80, alt: 60, cab: 20, pescCor: '#7a8aa8', penas: true},
    corvo: {corpo: '#24242c', bico: '#3a3a3a', pesc: 14, perna: 26, larg: 56, alt: 36, cab: 19},
  };
  function ave(g, o, st, cx, chao) {
    const P = AVES[o.bicho] || AVES.ganso, cor = css(o.roupa) !== '#888888' && o.roupa !== undefined ? css(o.roupa) : P.corpo;
    const passo = st.passo || 0, bate = st.asas ? Math.sin(st.t * 26) : 0;
    const by = chao - P.perna - P.alt * 0.5;
    for (const s of [-1, 1]) { const sw = Math.sin(passo) * 16 * s; g.strokeStyle = P.bico === '#3a3028' ? '#3a3028' : '#e8801e'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 6 + s * 10, by + P.alt * 0.3); g.lineTo(cx - 6 + s * 10 + sw, chao - 4); g.stroke(); g.beginPath(); g.ellipse(cx + s * 10 + sw + 4, chao - 4, 13, 5, 0, 0, Math.PI * 2); g.fillStyle = g.strokeStyle; g.fill(); }
    // rabo + corpo
    g.beginPath(); g.moveTo(cx - P.larg * 0.8, by - 4); g.lineTo(cx - P.larg * 1.15, by - P.alt * 0.55); g.lineTo(cx - P.larg * 0.6, by + 6); g.closePath(); contorno(g, cor, 5);
    g.beginPath(); g.ellipse(cx - 8, by, P.larg, P.alt * 0.55 + (P.penas ? 8 : 0), -0.12, 0, Math.PI * 2); contorno(g, cor);
    if (P.penas) { g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(cx - P.larg * 0.8 + i * 16, by - 10 + (i % 2) * 14); g.lineTo(cx - P.larg * 0.8 + i * 16 - 10, by + 18 + (i % 2) * 10); g.stroke(); } }
    // asa (bate quando voa ou grasna)
    g.save(); g.translate(cx - 16, by - 8); g.rotate(-0.15 - Math.max(0, bate) * 1.1 + Math.min(0, bate) * 0.3);
    g.beginPath(); g.ellipse(-12, 0, P.larg * 0.62, P.alt * 0.32, 0, 0, Math.PI * 2); contorno(g, escurecer(cor === '#f4f1ea' ? 0xdedad0 : parseInt(cor.slice(1), 16), 0.12), 5); g.restore();
    // pescoco + cabeca (estica quando grasna/ataca)
    const est = st.expr === 'grito' || st.expr === 'bravo' ? 1.15 : 1, pesc = P.pesc * est;
    const nx = cx + P.larg * 0.65 + (st.expr === 'bravo' ? 20 : 0), ny = by - P.alt * 0.25 - pesc;
    g.lineCap = 'round';
    g.strokeStyle = '#111'; g.lineWidth = P.cab * 1.05 + L * 2; g.beginPath(); g.moveTo(cx + P.larg * 0.45, by - 6); g.quadraticCurveTo(cx + P.larg * 0.85, by - pesc * 0.5, nx, ny); g.stroke();
    g.strokeStyle = P.pescCor || cor; g.lineWidth = P.cab * 1.05; g.beginPath(); g.moveTo(cx + P.larg * 0.45, by - 6); g.quadraticCurveTo(cx + P.larg * 0.85, by - pesc * 0.5, nx, ny); g.stroke();
    g.beginPath(); g.arc(nx, ny, P.cab, 0, Math.PI * 2); contorno(g, P.pescCor && o.bicho === 'emu' ? P.pescCor : cor, 6);
    if (P.crista) { g.beginPath(); g.arc(nx - 4, ny - P.cab, 9, 0, Math.PI * 2); g.arc(nx + 8, ny - P.cab + 2, 8, 0, Math.PI * 2); contorno(g, P.crista, 4); }
    // bico abre com a boca
    const ab = Math.max(st.boca, st.expr === 'grito' ? 0.8 : 0);
    g.beginPath(); g.moveTo(nx + P.cab * 0.7, ny - 6); g.lineTo(nx + P.cab * 2.1, ny - 2 - ab * 8); g.lineTo(nx + P.cab * 0.8, ny + 3); g.closePath(); contorno(g, P.bico, 4);
    g.beginPath(); g.moveTo(nx + P.cab * 0.7, ny + 4); g.lineTo(nx + P.cab * 1.9, ny + 6 + ab * 14); g.lineTo(nx + P.cab * 0.6, ny + 10); g.closePath(); contorno(g, P.bico, 4);
    // olho
    const ex = nx + 2, ey = ny - 5;
    if (st.expr === 'susto' || st.expr === 'grito' || st.expr === 'medo') { g.beginPath(); g.arc(ex, ey, 9, 0, Math.PI * 2); contorno(g, '#fff', 3); g.fillStyle = '#111'; g.beginPath(); g.arc(ex + 2, ey, 3.5, 0, Math.PI * 2); g.fill(); }
    else { g.fillStyle = '#111'; g.beginPath(); g.arc(ex, ey, st.piscar < 0.5 ? 1.5 : 5.5, 0, Math.PI * 2); g.fill(); }
    if (st.expr === 'bravo' || o.brava) { g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.moveTo(ex - 10, ey - 14); g.lineTo(ex + 9, ey - 7); g.stroke(); }
    if (st.expr === 'grito') onda(g, nx + P.cab * 2.4, ny, st);
  }
  function onda(g, x, y, st) { g.strokeStyle = '#111'; g.lineWidth = 5; const k = (st.t * 6) % 1; for (let i = 0; i < 3; i++) { const r = 14 + i * 14 + k * 14; g.globalAlpha = 1 - (i + k) / 3; g.beginPath(); g.arc(x, y, r, -0.7, 0.7); g.stroke(); } g.globalAlpha = 1; }

  const QUAD = {
    coelho: {cor: '#e8e0d2', larg: 40, alt: 26, perna: 16, cab: 24, orelha: 'longa', rabo: 'toco', focinho: 8},
    cachorro: {cor: '#c98a4a', larg: 78, alt: 34, perna: 44, cab: 34, orelha: 'caida', rabo: 'abana', focinho: 24},
    gato: {cor: '#e08a3a', larg: 70, alt: 28, perna: 40, cab: 30, orelha: 'ponta', rabo: 'longo', focinho: 8, listras: true},
    rato: {cor: '#9a9aa8', larg: 40, alt: 20, perna: 14, cab: 20, orelha: 'redonda', rabo: 'fino', focinho: 14},
    porco: {cor: '#f2a6b0', larg: 80, alt: 40, perna: 28, cab: 34, orelha: 'ponta', rabo: 'enrolado', focinho: 14, nariz: true},
    urso: {cor: '#6a4a2a', larg: 110, alt: 56, perna: 50, cab: 44, orelha: 'redonda', rabo: 'toco', focinho: 22},
    cavalo: {cor: '#7a4a2a', larg: 110, alt: 44, perna: 110, cab: 30, orelha: 'ponta', rabo: 'crina', focinho: 40, pescoco: 80},
    vaca: {cor: '#f4f1ea', larg: 110, alt: 50, perna: 70, cab: 36, orelha: 'caida', rabo: 'fino', focinho: 26, manchas: true},
    macaco: {cor: '#7a5030', larg: 50, alt: 40, perna: 40, cab: 34, orelha: 'redonda', rabo: 'longo', focinho: 12},
  };
  function quadrupede(g, o, st, cx, chao) {
    const P = QUAD[o.bicho] || QUAD.cachorro, cor = o.roupa !== undefined ? css(o.roupa) : P.cor;
    const passo = st.passo || 0, by = chao - P.perna - P.alt * 0.45;
    const pernas = [[-0.7, 1], [0.6, 1], [-0.55, -1], [0.75, -1]];
    for (const [fx, s] of pernas) { const sw = Math.sin(passo + (fx > 0 ? 0 : Math.PI)) * 14 * s; g.strokeStyle = '#111'; g.lineWidth = P.perna > 60 ? 12 : 10;
      g.beginPath(); g.moveTo(cx + fx * P.larg, by); g.lineTo(cx + fx * P.larg + sw, chao - 4); g.stroke(); }
    // rabo
    const abana = Math.sin(st.t * (P.rabo === 'abana' ? 18 : 3)) * (P.rabo === 'abana' ? 0.6 : 0.25);
    g.save(); g.translate(cx - P.larg * 0.9, by - P.alt * 0.2); g.rotate(abana); g.strokeStyle = '#111'; g.lineCap = 'round';
    if (P.rabo === 'enrolado') { g.lineWidth = 6; g.beginPath(); g.arc(-14, -10, 10, 0, Math.PI * 1.6); g.stroke(); }
    else if (P.rabo === 'crina') { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-40, 10, -30, 70); g.quadraticCurveTo(-16, 30, 6, 10); contorno(g, '#2a1a10', 5); }
    else if (P.rabo !== 'toco') { const len = P.rabo === 'longo' ? 80 : P.rabo === 'fino' ? 70 : 46; g.lineWidth = P.rabo === 'fino' ? 5 : 11; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-len * 0.6, -len * 0.2, -len * 0.7, -len * 0.8); g.stroke(); }
    g.restore();
    g.beginPath(); g.ellipse(cx, by - P.alt * 0.1, P.larg, P.alt, 0, 0, Math.PI * 2); contorno(g, cor);
    if (P.manchas) { g.save(); g.clip(); g.fillStyle = '#222'; for (const [x, y, r] of [[-40, -10, 20], [20, 8, 16], [50, -20, 12]]) { g.beginPath(); g.ellipse(cx + x, by + y, r, r * 0.8, 0, 0, Math.PI * 2); g.fill(); } g.restore(); }
    if (P.listras) { g.strokeStyle = escurecer(parseInt(cor.slice(1), 16), 0.3); g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cx - 40 + i * 22, by - P.alt); g.lineTo(cx - 46 + i * 22, by - P.alt * 0.2); g.stroke(); } }
    // pescoco (cavalo) + cabeca
    let hx = cx + P.larg * 0.95, hy = by - P.alt * 0.9;
    if (P.pescoco) { const nx = hx + 20, ny = hy - P.pescoco; g.strokeStyle = '#111'; g.lineWidth = 46 + L * 2; g.beginPath(); g.moveTo(hx - 30, hy + 10); g.lineTo(nx, ny); g.stroke(); g.strokeStyle = cor; g.lineWidth = 46; g.stroke();
      g.beginPath(); g.moveTo(hx - 40, hy - 6); g.quadraticCurveTo(nx - 30, ny - 20, nx - 6, ny - 26); g.lineTo(nx - 20, ny); g.closePath(); contorno(g, '#2a1a10', 4); hx = nx; hy = ny; }
    if (st.expr === 'bravo') hx += 12;
    g.beginPath(); g.ellipse(hx, hy, P.cab, P.cab * 0.9, 0, 0, Math.PI * 2); contorno(g, cor);
    // orelhas
    for (const s of [-1, 1]) { const ox = hx - 8 + s * P.cab * 0.45, oy = hy - P.cab * 0.75;
      g.beginPath();
      if (P.orelha === 'longa') { g.ellipse(ox + s * 2, oy - P.cab * 0.9, 8, P.cab * 0.95, s * 0.15 + Math.sin(st.t * 7 + s) * 0.08, 0, Math.PI * 2); }
      else if (P.orelha === 'ponta') { g.moveTo(ox - 10, oy + 6); g.lineTo(ox, oy - P.cab * 0.65); g.lineTo(ox + 10, oy + 6); g.closePath(); }
      else if (P.orelha === 'redonda') g.arc(ox, oy, P.cab * 0.34, 0, Math.PI * 2);
      else { g.ellipse(hx - 16, hy - 4, 12, P.cab * 0.7, 0.35 + Math.sin(st.t * 9) * (st.correndo ? 0.4 : 0.05), 0, Math.PI * 2); }
      contorno(g, escurecer(parseInt(cor.slice(1), 16), 0.15), 5); if (P.orelha === 'caida') break; }
    // focinho + nariz + boca
    const fxp = hx + P.cab * 0.75, fy = hy + P.cab * 0.2;
    g.beginPath(); g.ellipse(fxp, fy, P.focinho + 8, P.cab * 0.42, 0, 0, Math.PI * 2); contorno(g, P.nariz ? '#f7b8c0' : escurecer(parseInt(cor.slice(1), 16), -0.15), 5);
    g.fillStyle = '#111'; g.beginPath(); g.arc(fxp + P.focinho + 2, fy - 6, P.nariz ? 0 : 7, 0, Math.PI * 2); g.fill();
    if (P.nariz) { for (const s of [-1, 1]) { g.beginPath(); g.arc(fxp + 6 + s * 7, fy, 3.5, 0, Math.PI * 2); g.fill(); } }
    const ab = Math.max(st.boca, st.expr === 'grito' ? 0.8 : 0);
    if (ab > 0.08) { g.beginPath(); g.ellipse(fxp + 4, fy + P.cab * 0.38, P.focinho * 0.6 + 4, 4 + ab * 14, 0, 0, Math.PI * 2); contorno(g, '#5a1a14', 4); }
    // olho
    const ex = hx + P.cab * 0.25, ey = hy - P.cab * 0.2;
    if (st.expr === 'susto' || st.expr === 'grito' || st.expr === 'medo') { g.beginPath(); g.arc(ex, ey, 11, 0, Math.PI * 2); contorno(g, '#fff', 3); g.fillStyle = '#111'; g.beginPath(); g.arc(ex + 2, ey, 4, 0, Math.PI * 2); g.fill(); }
    else if (st.expr === 'feliz') { g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.arc(ex, ey + 4, 8, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else { g.fillStyle = '#111'; g.beginPath(); g.arc(ex, ey, st.piscar < 0.5 ? 1.5 : 6, 0, Math.PI * 2); g.fill(); }
    if (st.expr === 'bravo' || o.brava) { g.strokeStyle = '#111'; g.lineWidth = 5; g.beginPath(); g.moveTo(ex - 12, ey - 16); g.lineTo(ex + 10, ey - 8); g.stroke(); }
    if (st.expr === 'grito') onda(g, fxp + P.focinho + 18, fy, st);
  }

  // ---------------------------------------------------------------- quadro inteiro (1 ou um bando)
  function desenhar(g, o, st, W, H) {
    g.clearRect(0, 0, W, H);
    g.lineJoin = 'round'; g.lineCap = 'round';
    const n = o.bando || 1, chao = H - 18;
    // poeira e linhas de velocidade atras de quem corre (lado oposto ao movimento, em coordenadas do desenho)
    if (st.vel > 0.06) {
      const tras = st.tras;      // -1 = esquerda do desenho
      g.strokeStyle = 'rgba(30,30,30,0.55)'; g.lineWidth = 6;
      for (let i = 0; i < 5; i++) { const y = H * (0.45 + i * 0.09) + Math.sin(st.t * 30 + i) * 6, x0 = W / 2 + tras * (W * 0.28 + (i % 2) * 20); g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + tras * (60 + (i * 37 % 50)), y); g.stroke(); }
      g.fillStyle = 'rgba(200,190,170,0.75)'; for (let i = 0; i < 4; i++) { const k = (st.t * 3 + i / 4) % 1; g.beginPath(); g.arc(W / 2 + tras * (40 + k * 120), chao - 10 - k * 30, 10 + k * 16, 0, Math.PI * 2); g.fill(); }
    }
    for (let i = n - 1; i >= 0; i--) {
      const esc = n > 1 ? (i % 2 ? 0.82 : 0.95) : 1, dx = n > 1 ? (i - (n - 1) / 2) * (W / n) * 0.95 : 0;
      const cx = W / 2 + dx, stI = n > 1 ? Object.assign({}, st, {passo: st.passo + i * 1.7, t: st.t + i * 0.37, boca: (i === 0 ? st.boca : st.boca * ((i * 0.53) % 1)), piscar: (Math.sin(st.t * 1.3 + i * 2) > 0.97) ? 0.1 : st.piscar}) : st;
      g.save(); g.translate(cx, chao); g.scale(esc, esc); g.translate(-cx, -chao + (n > 1 && st.pulo ? -Math.abs(Math.sin(st.t * 9 + i)) * 30 : 0));
      if (o.bicho && AVES[o.bicho]) ave(g, o, stI, cx, chao);
      else if (o.bicho && QUAD[o.bicho]) quadrupede(g, o, stI, cx, chao);
      else humano(g, o, stI, cx, chao);
      g.restore();
    }
  }

  // ---------------------------------------------------------------- personagem (Sprite)
  const fantasma = () => new THREE.Object3D();
  const TODOS = [];
  const visivel = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  window.personagem25d = function (id, o) {
    if (o.dino && window.dinoBuild) return window.dinoBuild(id, o);
    const g = new THREE.Group();
    const n = o.bando || 1, bicho = !!o.bicho;
    const W = Math.round(W0 * (n > 1 ? Math.min(3, 1 + 0.75 * (n - 1)) : 1) * (bicho && QUAD[o.bicho] && QUAD[o.bicho].larg > 90 ? 1.25 : 1)), H = H0;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
    const mat = new THREE.SpriteMaterial({map: tex, alphaTest: 0.35, transparent: true, fog: true});
    const sp = new THREE.Sprite(mat); sp.center.set(0.5, 0.0); sp.scale.set(W * PX, H * PX, 1);
    g.add(sp);
    const sb = new THREE.Mesh(new THREE.CircleGeometry(0.62, 20), new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false, fog: false}));
    sb.rotation.x = -Math.PI / 2; sb.position.y = 0.012; sb.scale.set(W / W0, 0.55, 1); g.add(sb);
    const cab = fantasma(), boca = fantasma(), olhos = [fantasma(), fantasma()], bracos = [fantasma(), fantasma()];
    // a camera mira na "cabeca": nos bichos ela fica la embaixo
    cab.position.y = bicho ? (AVES[o.bicho] ? (o.bicho === 'emu' ? 1.5 : 0.55) : (o.bicho === 'cavalo' ? 1.3 : 0.5)) : 1.72;
    g.add(cab); boca.scale.set(1.2, 0.2, 0.5); olhos.forEach(e => cab.add(e)); cab.add(boca);
    bracos[0].rotation.z = 0.25; bracos[1].rotation.z = -0.25;
    g.userData = {cab, boca, olhos, bracos, base: 0, fase: Math.random() * 6, id, prot: !!o.protagonista, sp, sb, cv, tex, o, W, H, ultimo: '', sx: W * PX, sy: H * PX};
    g.scale.setScalar(o.escala || 1);
    chars[id] = g; TODOS.push(g); return g;
  };

  // ---------------------------------------------------------------- papeis novos (gente e bichos)
  const EXTRA = {
    gaules: {roupa: 0x5a7a3a, xadrez: 0xd9b24a, cabelo: 0xd9822a, cabeloLongo: true, bigode: 0xd9822a, cinto: 0x5b3a20, espada: true, escudo: 0x2f5a8a, brava: true},
    gaules2: {roupa: 0x8a3a2a, xadrez: 0x2f5a8a, cabelo: 0xc9a050, cabeloLongo: true, bigode: 0xc9a050, barba: 0xc9a050, cinto: 0x3a2a1a, lanca: true, brava: true},
    'soldado-australiano': {roupa: 0x8a7a4a, chapeu: 'safari', corChapeu: 0x7a6a3a, cinto: 0x5b3a20, botoes: 0x3a2a1a},
    'soldado-ww2': {roupa: 0x5a6a3a, chapeu: 'capacete', corChapeu: 0x4a5a32, cinto: 0x3a3a2a},
    'oficial-ww2': {roupa: 0x6a6a4a, chapeu: 'quepe', corChapeu: 0x4a4a32, cinto: 0x3a2a1a, botoes: 0xd9b24a, gravata: 0x3a3a2a, bigode: 0x3a2a1a},
    espiao: {roupa: 0x8a7a5a, chapeu: 'largo', corChapeu: 0x3a3a3a, gola: true, botoes: 0x3a2a1a, oculos: true},
    'soldado-frances-1914': {roupa: 0x2a3f8a, chapeu: 'quepe', corChapeu: 0xb8281e, cinto: 0x3a2a1a, botoes: 0xd9b24a, bigode: 0x3a2a1a, lanca: true},
    taxista: {roupa: 0x3a4a6a, chapeu: 'boina', corChapeu: 0x2a2a2a, bigode: 0x2a1a10, cinto: 0x2a2a2a},
    marinheiro: {roupa: 0xf4f4f8, chapeu: 'gorro', corChapeu: 0xf4f4f8, lenco: 0x1c3a7a, cinto: 0x1c3a7a},
    cientista2: {roupa: 0xf6f6fa, cabelo: 0x9a9a9a, oculos: true, cinto: 0xb0b0c0},
    executivo: {roupa: 0x2a2f3a, gravata: 0xc8281e, cabelo: 0x2a1a10, cinto: 0x111111},
    policial: {roupa: 0x1c2a4a, chapeu: 'quepe', corChapeu: 0x1c2a4a, botoes: 0xd9b24a, cinto: 0x111111},
    fazendeiro: {roupa: 0x3a5a8a, chapeu: 'palha', corChapeu: 0xd9b860, cinto: 0x5b3a20, barba: 0x6a4a2a},
    'soldado-modena': {roupa: 0x2f5a8a, chapeu: 'elmo-cavaleiro', corChapeu: 0x8a8f98, cinto: 0x5b3a20, objeto: 'balde', escudo: 0xe8c14a},
    'soldado-bolonha': {roupa: 0xb8281e, chapeu: 'elmo-cavaleiro', corChapeu: 0x8a8f98, cinto: 0x5b3a20, lanca: true, brava: true},
    vigarista: {roupa: 0x2a2f3a, chapeu: 'cartola', corChapeu: 0x15151c, gravata: 0xb8281e, bigode: 0x2a1a10, objeto: 'papel'},
    parlamentar: {roupa: 0x2a2a36, chapeu: 'cartola', corChapeu: 0x15151c, gravata: 0x6a1f2e, bigode: 0x8a8a8a, gola: true},
    'imperador-norton': {roupa: 0x1c2a5c, chapeu: 'bicorne', corChapeu: 0x15151c, botoes: 0xe8c14a, cinto: 0xe8c14a, barba: 0x9a9a9a, espada: true, gola: true},
    'soldado-japones': {roupa: 0x6a6a3a, chapeu: 'quepe', corChapeu: 0x5a5a32, cinto: 0x3a2a1a, lanca: true},
    professor: {roupa: 0x3a3a46, chapeu: 'largo', corChapeu: 0x2a2a2a, barba: 0xe8e8e8, gola: true},
    coelho: {bicho: 'coelho'}, coelhos: {bicho: 'coelho', bando: 4},
    ganso: {bicho: 'ganso'}, gansos: {bicho: 'ganso', bando: 3}, pato: {bicho: 'pato'}, galinha: {bicho: 'galinha'}, galinhas: {bicho: 'galinha', bando: 3},
    pombo: {bicho: 'pombo'}, pombos: {bicho: 'pombo', bando: 3}, emu: {bicho: 'emu'}, emus: {bicho: 'emu', bando: 3}, corvo: {bicho: 'corvo'},
    cachorro: {bicho: 'cachorro'}, gato: {bicho: 'gato'}, rato: {bicho: 'rato'}, ratos: {bicho: 'rato', bando: 4}, porco: {bicho: 'porco'},
    urso: {bicho: 'urso'}, cavalo: {bicho: 'cavalo'}, vaca: {bicho: 'vaca'}, macaco: {bicho: 'macaco'},
  };
  window.PAPEIS_25D = EXTRA;
  window.desenhar25d = desenhar;      // para arte do canal (foto/banner) e testes

  // ---------------------------------------------------------------- acoes de movimento novas
  // entra: chega correndo de lado | foge: sai correndo de lado | pula | voa (bicho) | ataca: investe no alvo e volta
  // gira | corre-volta: corre em circulo no lugar.  "lado": -1/1 opcional.
  function quemAlvo(a, nome) { return a.chars.find(x => nome === 'prot' ? x.userData.prot : x.userData.id === nome); }
  function posExtra(c, a, t, acoes) {
    const d = c.userData;
    // quem fugiu some ate a proxima "entra" (a ultima das duas manda)
    let ultMov = null; for (const ac of acoes) if ((ac.faz === 'foge' || ac.faz === 'entra') && (!ultMov || ac.t0 >= ultMov.t0)) ultMov = ac;
    for (const ac of acoes) {
      const u = (t - ac.t0) / Math.max(0.15, ac.t1 - ac.t0), ativo = t < ac.t1;
      if ((ac.faz === 'foge' || ac.faz === 'entra') && ac !== ultMov) continue;
      const lado = ac.lado || (d.p0 && d.p0.x < 0 ? -1 : 1);
      if (ac.faz === 'entra' && ativo) { const k = ez(Math.min(1, u * 1.6)); c.position.x += lado * (1 - k) * 7; if (k < 1) { c.rotation.y = lado > 0 ? -Math.PI / 2 : Math.PI / 2; d._corre = true; } }
      if (ac.faz === 'foge') { const k = Math.min(1, Math.max(0, u)); c.position.x += lado * k * k * 9; c.rotation.y = lado > 0 ? Math.PI / 2 : -Math.PI / 2; d._corre = ativo; if (!ativo) d._some = true; }
      if (ac.faz === 'corre-volta' && ativo) { const ang = (t - ac.t0) * 3.2; c.position.x += Math.sin(ang) * 1.4; c.position.z += Math.cos(ang) * 0.9 - 0.9; c.rotation.y = Math.cos(ang) > 0 ? Math.PI / 2 : -Math.PI / 2; d._corre = true; }
      if (ac.faz === 'ataca' && ativo) { const T = quemAlvo(a, ac.para); if (T) { const tp = T.userData.p0 || T.position, k = Math.sin(Math.PI * Math.min(1, ((t - ac.t0) % 0.7) / 0.5)) * 0.65;
        c.position.x += (tp.x - c.position.x) * k; c.position.z += (tp.z - c.position.z) * k; c.rotation.y = Math.atan2(tp.x - c.position.x, tp.z - c.position.z); d._corre = k > 0.1; } }
      if (ac.faz === 'voa' && ativo) { d._voo = Math.min(1, (t - ac.t0) / 0.5) * 1.6 + Math.sin(t * 7) * 0.2; c.position.y = d.base + d._voo; }
      if (ac.faz === 'persegue' && ativo) { const T = quemAlvo(a, ac.para); if (T) { c.position.x = T.position.x - Math.sign(T.position.x - (d.p0 ? d.p0.x : 0) || 1) * 1.6; c.position.z = T.position.z + 0.3; c.rotation.y = T.rotation.y; d._corre = true; } }
    }
  }
  function poseExtra(c, a, t, acoes, p) {
    const d = c.userData;
    for (const ac of acoes) {
      if (t >= ac.t1) continue;
      const u = t - ac.t0;
      if (ac.faz === 'pula') { p.y += Math.abs(Math.sin(u * Math.PI / 0.55)) * (d.o && d.o.bicho ? 0.4 : 0.9); p.bE = -2.4; p.bD = 2.4; }
      if (ac.faz === 'voa') { p.y += Math.min(1, u / 0.5) * 1.6 + Math.sin(t * 7) * 0.2; }
      if (ac.faz === 'gira') c.rotation.y += u * 14;
      if (ac.faz === 'entra' || ac.faz === 'foge' || ac.faz === 'corre-volta' || ac.faz === 'persegue') { p.y += Math.abs(Math.sin(u * 16)) * 0.12; p.bE = 0.25 + Math.sin(u * 16) * 0.9; p.bD = -0.25 + Math.sin(u * 16) * 0.9; }
      if (ac.faz === 'ataca') { p.bD = -2.2; p.bE = 0.8; }
    }
    return p;
  }
  function instalarAcoes() {
    if (window.humorPos && !window.humorPos._25d) { const h0 = window.humorPos; window.humorPos = function (c, a, t, acoes) { h0(c, a, t, acoes); c.userData._corre = false; c.userData._some = false; posExtra(c, a, t, acoes); }; window.humorPos._25d = true; }
    if (window.humorPose && !window.humorPose._25d) { const h1 = window.humorPose; window.humorPose = function (c, a, t, acoes, p) { return poseExtra(c, a, t, acoes, h1(c, a, t, acoes, p)); }; window.humorPose._25d = true; }
    if (window.papel && !window.papel._25d) { const p0 = window.papel; window.papel = n => EXTRA[n] ? Object.assign({}, EXTRA[n]) : p0(n); window.papel._25d = true; }
    if (window.variar3d && !window.variar3d._25d) { const v0 = window.variar3d; window.variar3d = (o, k) => o.bicho ? Object.assign({}, o, {escala: (o.escala || 1) * (k % 2 ? 0.9 : 1.08)}) : v0(o, k); window.variar3d._25d = true; }
  }

  // ---------------------------------------------------------------- por quadro
  const EXPR = {grita: 'grito', susto: 'susto', danca: 'feliz', comemora: 'feliz', rebola: 'feliz', treme: 'medo', agacha: 'medo', abaixa: 'medo',
                ataca: 'bravo', joga: 'bravo', entra: 'esforco', foge: 'medo', persegue: 'bravo', 'corre-volta': 'medo', corre: 'esforco', pula: 'feliz', gira: 'tonto'};
  const _wq = new THREE.Quaternion(), _fw = new THREE.Vector3(), _cr = new THREE.Vector3(), _wp = new THREE.Vector3();
  function atualizar(t) {
    if (typeof cam === 'undefined') return;
    _cr.set(1, 0, 0).applyQuaternion(cam.quaternion);
    const TLx = (typeof TL !== 'undefined' && TL) ? TL : {acoes: []};
    for (const c of TODOS) {
      const d = c.userData; if (!visivel(c)) { d._px = undefined; continue; }
      if (d._some) { c.visible = false; continue; }
      const todosMeus = TLx.acoes.filter(x => x.quem === d.id || (d.prot && x.quem === 'prot'));
      // quem ainda vai "entrar" em cena nao aparece antes da hora (a historia se constroi)
      let mov1 = null; for (const x of todosMeus) if ((x.faz === 'entra' || x.faz === 'foge') && (!mov1 || x.t0 < mov1.t0)) mov1 = x;
      if (mov1 && mov1.faz === 'entra' && t < mov1.t0) { c.visible = false; d._px = undefined; continue; }
      const meus = TLx.acoes.filter(x => (x.quem === d.id || (d.prot && x.quem === 'prot') || x.quem === 'todos') && x.t0 <= t);
      const ativas = meus.filter(x => t < x.t1);
      let expr = '';
      for (const x of ativas) if (EXPR[x.faz]) expr = EXPR[x.faz];
      const caido = meus.some(x => x.faz === 'cai' && t - x.t0 > 0.35);
      if (caido) expr = 'tonto';
      if (!expr && d.o.expr) expr = d.o.expr;
      const st = {t, expr, boca: Math.max(0, (d.boca.scale.y - 0.2) / 1.0), piscar: d.olhos[0].scale.y, bE: d.bracos[0].rotation.z, bD: d.bracos[1].rotation.z,
                  bEx: d.bracos[0].rotation.x, bDx: d.bracos[1].rotation.x, ry: d.cab.rotation.y, rx: d.cab.rotation.x, passo: 0,
                  meioFechado: d.o.brava || (d.fase % 2) < 0.9, asas: ativas.some(x => /voa|grita|ataca|susto|foge/.test(x.faz)), pulo: ativas.some(x => /pula|comemora|danca/.test(x.faz))};
      // velocidade (mundo -> tela) para pernas, inclinacao e linhas de velocidade
      c.getWorldPosition(_wp);
      let v = 0, vxs = 0, vy = 0;
      if (d._px !== undefined) { const dx = _wp.x - d._px, dz = _wp.z - d._pz; v = Math.hypot(dx, dz); vxs = dx * _cr.x + dz * _cr.z; vy = _wp.y - d._py; }
      d._px = _wp.x; d._pz = _wp.z; d._py = _wp.y;
      d._ac = (d._ac || 0) + v * 9 + (st.pulo ? 0.25 : 0);
      st.passo = (v > 0.002 || st.pulo || ativas.some(x => x.faz === 'danca')) ? d._ac + (st.pulo ? t * 6 : 0) : 0;
      st.correndo = v > 0.05 || d._corre; st.vel = v;
      // vira o desenho para o lado em que esta olhando (frente = +z do grupo); correndo, vira pro lado do movimento
      c.getWorldQuaternion(_wq); _fw.set(0, 0, 1).applyQuaternion(_wq);
      let lado = _fw.dot(_cr); if (Math.abs(vxs) > 0.01) lado = vxs;
      const sx = lado < -0.35 || (Math.abs(vxs) > 0.01 && vxs < 0) ? -1 : 1;
      st.tras = -1;            // o desenho olha para a direita: linhas sempre do lado esquerdo do canvas
      // estica/achata (pulo), respira parado, inclina correndo, rola com o balanco e tomba quando cai
      const k = Math.max(0.82, Math.min(1.22, 1 + vy * 3.2)), resp = 1 + Math.sin(t * 2.6 + d.fase) * 0.018;
      d.sp.scale.set(sx * d.sx / Math.sqrt(k) / resp, d.sy * k * resp, 1);
      let rot = -c.rotation.z * 3;
      if (st.correndo) rot += -sx * Math.min(0.22, 0.08 + v * 0.6);
      const cai = meus.find(x => x.faz === 'cai');
      if (cai) rot = -sx * 1.45 * ez((t - cai.t0) / 0.4);
      if (ativas.some(x => x.faz === 'treme')) rot += Math.sin(t * 50) * 0.05;
      d.sp.material.rotation = rot;
      d.sb.visible = !(c.position.y - d.base > 0.6);
      const chave = [expr, st.boca.toFixed(2), st.piscar.toFixed(1), st.bE.toFixed(2), st.bD.toFixed(2), st.bDx.toFixed(2), st.ry.toFixed(2), st.rx.toFixed(2), st.passo.toFixed(1), (st.vel > 0.06 || st.asas || /medo|esforco|tonto/.test(expr) || d.o.bicho) ? t.toFixed(2) : ''].join('|');
      if (chave !== d.ultimo) { desenhar(d.cv.getContext('2d'), d.o, st, d.W, d.H); d.tex.needsUpdate = true; d.ultimo = chave; }
    }
  }
  function embrulhar() {
    instalarAcoes();
    if (window.posRender && !window.posRender._25d) { const pos0 = window.posRender; window.posRender = function (t) { atualizar(t); return pos0(t); }; window.posRender._25d = true; }
  }
  window.addEventListener('DOMContentLoaded', embrulhar); window.addEventListener('load', embrulhar);
  window.ESTILO_25D = true;
})();
