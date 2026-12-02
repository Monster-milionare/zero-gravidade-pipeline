// Estilo 2.5D: personagens 2D (bonequinhos de papel com contorno preto, cabeca branca redonda) dentro do cenario 3D.
// Troca a funcao personagem() do motor 3D: cada personagem vira um Sprite com textura de canvas redesenhada a cada
// quadro (boca, piscada, bracos e olhar continuam vindo do diretor3d.js, por objetos "fantasma" com a mesma interface).
(function () {
  // so liga quando o render pede (engine.html?25d=1): o resto do canal continua no 3D normal
  if (!/[?&]25d=1/.test(location.search) && !window.FORCAR_25D) return;
  const W2 = 256, H2 = 512;
  const css = c => (typeof c === 'number') ? '#' + c.toString(16).padStart(6, '0') : (c || '#888888');
  const escurecer = (hex, k) => { const n = parseInt(css(hex).slice(1), 16); const f = v => Math.max(0, Math.round(v * (1 - k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
  const L = 7;            // espessura do contorno
  const CAPAC = /capacete|galea|elmo|kabuto|astro|policial/, COROA = /coroa|louros/, ABA = /cartola|largo|safari|palha|dama|bombeiro|mongol|conico|aviador|bicorne/;
  const GORRO = /bone|boina|quepe|gorro|touca|barrete|bandana|turbante|capuz|nemes|visor/;

  function contorno(g, fill) { g.fillStyle = fill; g.fill(); g.lineWidth = L; g.strokeStyle = '#111'; g.stroke(); }

  function desenhar(g, o, st) {
    g.clearRect(0, 0, W2, H2);
    g.lineJoin = 'round'; g.lineCap = 'round';
    const cx = W2 / 2, chao = H2 - 18;
    const roupa = css(o.roupa), pele = '#e9e6df';
    const passo = st.passo || 0;
    // pernas (palitos pretos) e pes
    for (const s of [-1, 1]) {
      const px = cx + s * 26, sw = Math.sin(passo) * 14 * s;
      g.strokeStyle = '#111'; g.lineWidth = 9; g.beginPath(); g.moveTo(px, chao - 120); g.lineTo(px + sw, chao - 8); g.stroke();
      g.beginPath(); g.ellipse(px + sw + s * 8, chao - 6, 15, 8, 0, 0, Math.PI * 2); contorno(g, css(o.bota || 0x222222));
    }
    // corpo: "feijao" com a roupa
    const ct = chao - 330, cb = chao - 110;
    g.beginPath();
    if (o.vestido) { g.moveTo(cx - 52, ct + 10); g.quadraticCurveTo(cx, ct - 18, cx + 52, ct + 10); g.lineTo(cx + 92, cb + 8); g.quadraticCurveTo(cx, cb + 30, cx - 92, cb + 8); g.closePath(); }
    else { g.moveTo(cx - 58, ct + 18); g.quadraticCurveTo(cx, ct - 14, cx + 58, ct + 18); g.quadraticCurveTo(cx + 76, cb - 40, cx + 62, cb); g.quadraticCurveTo(cx, cb + 22, cx - 62, cb); g.quadraticCurveTo(cx - 76, cb - 40, cx - 58, ct + 18); g.closePath(); }
    contorno(g, roupa);
    g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(cx + 18, ct - 20, 80, cb - ct + 60); g.restore();   // sombra lateral
    if (o.capa || o.manto) { g.fillStyle = css(o.capa || o.manto); g.globalAlpha = 0.9; g.fillRect(cx - 62, ct + 30, 14, cb - ct - 40); g.fillRect(cx + 48, ct + 30, 14, cb - ct - 40); g.globalAlpha = 1; }
    if (o.cinto) { g.fillStyle = css(o.cinto); g.fillRect(cx - 64, cb - 64, 128, 13); g.strokeStyle = '#111'; g.lineWidth = 3; g.strokeRect(cx - 64, cb - 64, 128, 13); }
    if (o.botoes) { g.fillStyle = css(o.botoes); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx, ct + 50 + i * 40, 6, 0, Math.PI * 2); g.fill(); } }
    if (o.gola) { g.beginPath(); g.ellipse(cx, ct + 8, 42, 14, 0, 0, Math.PI * 2); contorno(g, '#f6f1e6'); }
    if (o.lenco) { g.beginPath(); g.moveTo(cx - 40, ct + 6); g.lineTo(cx + 40, ct + 6); g.lineTo(cx, ct + 52); g.closePath(); contorno(g, css(o.lenco)); }
    // bracos (rotacao vinda do diretor) + maos brancas
    const ombroY = ct + 40;
    for (const [s, ang, angX] of [[-1, st.bE, st.bEx], [1, st.bD, st.bDx]]) {
      const ox = cx + s * 58;
      const comp = 105 * (1 - Math.min(0.5, Math.abs(angX || 0) * 0.3));
      const a = (ang || 0) + s * 0.45;          // abre um pouco para fora (no 3D o braco fica do lado do corpo)
      const hx = ox + Math.sin(a) * comp, hy = ombroY + Math.cos(a) * comp;
      g.strokeStyle = '#111'; g.lineWidth = 10; g.beginPath(); g.moveTo(ox, ombroY); g.lineTo(hx, hy); g.stroke();
      g.beginPath(); g.arc(hx, hy, 13, 0, Math.PI * 2); contorno(g, pele);
    }
    // cabeca branca redonda
    const hy0 = ct - 80, R = 86;
    g.beginPath(); g.arc(cx, hy0, R, 0, Math.PI * 2); contorno(g, pele);
    g.save(); g.beginPath(); g.arc(cx, hy0, R - 3, 0, Math.PI * 2); g.clip(); g.fillStyle = 'rgba(0,0,0,0.07)'; g.beginPath(); g.arc(cx + 40, hy0 + 20, R, 0, Math.PI * 2); g.fill(); g.restore();
    // rosto: olhar (giro da cabeca desloca o rosto), sobrancelhas, olhos, boca
    const ox = Math.max(-1, Math.min(1, -(st.ry || 0) * 2.2)) * 22, oy = Math.max(-1, Math.min(1, (st.rx || 0) * 3)) * 10;
    const fx = cx + ox, fy = hy0 + oy;
    if (o.cabelo && !o.chapeu) { g.beginPath(); g.arc(cx, hy0, R, Math.PI * 1.05, Math.PI * 1.95); g.quadraticCurveTo(cx, hy0 - R * 0.35, cx - R * 0.95, hy0 - R * 0.25); g.closePath(); contorno(g, css(o.cabelo)); }
    g.strokeStyle = '#111'; g.lineWidth = 7;
    for (const s of [-1, 1]) { g.beginPath(); const bx = fx + s * 30; g.moveTo(bx - 16, fy - 34 + (o.brava ? -s * 6 : 0)); g.lineTo(bx + 16, fy - 34 + (o.brava ? s * 6 : -4)); g.stroke(); }
    const pis = st.piscar < 0.5;
    for (const s of [-1, 1]) {
      const ex = fx + s * 30, ey = fy - 6;
      if (pis) { g.beginPath(); g.moveTo(ex - 13, ey); g.lineTo(ex + 13, ey); g.stroke(); continue; }
      g.fillStyle = '#111'; g.beginPath(); g.ellipse(ex, ey, 12, 16, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 4, ey - 6, 4, 0, Math.PI * 2); g.fill();
      if (st.meioFechado) { g.fillStyle = pele; g.fillRect(ex - 16, ey - 20, 32, 15); g.lineWidth = 6; g.beginPath(); g.moveTo(ex - 15, ey - 5); g.lineTo(ex + 15, ey - 5); g.stroke(); g.lineWidth = 7; }
    }
    g.fillStyle = 'rgba(232,120,110,0.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(fx + s * 52, fy + 18, 12, 7, 0, 0, Math.PI * 2); g.fill(); }
    if (o.barba) { g.beginPath(); g.moveTo(fx - 50, fy + 18); g.quadraticCurveTo(fx, fy + 105, fx + 50, fy + 18); g.quadraticCurveTo(fx, fy + 48, fx - 50, fy + 18); contorno(g, css(o.barba)); }
    if (o.bigode) { g.fillStyle = css(o.bigode); g.beginPath(); g.ellipse(fx - 13, fy + 22, 15, 7, -0.2, 0, Math.PI * 2); g.ellipse(fx + 13, fy + 22, 15, 7, 0.2, 0, Math.PI * 2); g.fill(); }
    const ab = st.boca;
    if (ab > 0.08) { g.beginPath(); g.ellipse(fx, fy + 38, 14 - ab * 3, 4 + ab * 16, 0, 0, Math.PI * 2); contorno(g, '#5a1a14'); }
    else { g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); if (o.brava) { g.moveTo(fx - 13, fy + 38); g.lineTo(fx + 13, fy + 36); } else g.arc(fx, fy + 28, 13, 0.3, Math.PI - 0.3); g.stroke(); }
    // chapeus por familia
    const ch = o.chapeu || '', cc = css(o.corChapeu || 0x3a4a2a);
    if (CAPAC.test(ch)) {
      g.beginPath(); g.ellipse(cx, hy0 - 34, R + 8, R * 0.78, 0, Math.PI, Math.PI * 2); g.closePath(); contorno(g, cc);
      g.beginPath(); g.roundRect(cx - R - 22, hy0 - 44, 2 * R + 44, 14, 7); contorno(g, escurecer(cc, 0.2));
      if (/romano|galea|centuriao/.test(ch)) { g.beginPath(); g.ellipse(cx, hy0 - R - 18, 16, 34, 0, 0, Math.PI * 2); contorno(g, '#c8281e'); }
    } else if (/viking/.test(ch)) {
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
    if (o.espada) { g.save(); g.translate(cx + 74, ct + 140); g.rotate(-0.2); g.beginPath(); g.rect(-5, -110, 10, 120); contorno(g, '#cfd3dc'); g.restore(); }
    if (o.escudo) { g.beginPath(); g.ellipse(cx - 82, ct + 120, 38, 54, 0, 0, Math.PI * 2); contorno(g, css(o.escudo === true ? 0xb8321e : o.escudo)); }
    if (o.lanca) { g.strokeStyle = '#5a3a20'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx + 92, ct - 120); g.lineTo(cx + 92, chao); g.stroke(); g.beginPath(); g.moveTo(cx + 80, ct - 110); g.lineTo(cx + 92, ct - 150); g.lineTo(cx + 104, ct - 110); g.closePath(); contorno(g, '#cfd3dc'); }
  }

  const fantasma = () => new THREE.Object3D();
  const TODOS = [];      // todos os personagens 2.5D (o chars{} do motor guarda so o ultimo de cada id)
  const visivel = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  window.personagem25d = function (id, o) {
    if (o.dino && window.dinoBuild) return window.dinoBuild(id, o);
    const g = new THREE.Group();
    const cv = document.createElement('canvas'); cv.width = W2; cv.height = H2;
    const tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4;
    const mat = new THREE.SpriteMaterial({map: tex, alphaTest: 0.35, transparent: true, fog: true, side: THREE.DoubleSide});
    const sp = new THREE.Sprite(mat); sp.center.set(0.5, 0.0); sp.scale.set(1.3, 2.6, 1); sp.position.y = 0.0;
    g.add(sp);
    const sb = new THREE.Mesh(new THREE.CircleGeometry(0.62, 20), new THREE.MeshBasicMaterial({color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false, fog: false}));
    sb.rotation.x = -Math.PI / 2; sb.position.y = 0.012; sb.scale.set(1, 0.55, 1); g.add(sb);
    const cab = fantasma(), boca = fantasma(), olhos = [fantasma(), fantasma()], bracos = [fantasma(), fantasma()];
    cab.position.y = 1.72; g.add(cab); boca.scale.set(1.2, 0.2, 0.5); olhos.forEach(e => cab.add(e)); cab.add(boca);
    bracos[0].rotation.z = 0.25; bracos[1].rotation.z = -0.25;
    g.userData = {cab, boca, olhos, bracos, base: 0, fase: Math.random() * 6, id, prot: !!o.protagonista, sp, cv, tex, o, ultimo: ''};
    g.scale.setScalar(o.escala || 1);
    chars[id] = g; TODOS.push(g); return g;
  };

  const _wq = new THREE.Quaternion(), _fw = new THREE.Vector3(), _cr = new THREE.Vector3();
  function atualizar(t) {
    if (typeof cam === 'undefined') return;
    _cr.set(1, 0, 0).applyQuaternion(cam.quaternion);
    for (const c of TODOS) {
      const d = c.userData; if (!visivel(c)) continue;
      const st = {boca: Math.max(0, (d.boca.scale.y - 0.2) / 1.0), piscar: d.olhos[0].scale.y, bE: d.bracos[0].rotation.z, bD: d.bracos[1].rotation.z,
                  bEx: d.bracos[0].rotation.x, bDx: d.bracos[1].rotation.x, ry: d.cab.rotation.y, rx: d.cab.rotation.x, passo: 0, meioFechado: !(d.olhos[0].userData.susto) && (d.o.brava || (d.fase % 2) < 1.3)};
      // quem anda/corre (posicao mudando) mexe as pernas
      const p = c.position; if (d._px !== undefined) { const v = Math.hypot(p.x - d._px, p.z - d._pz); d._ac = (d._ac || 0) + v * 9; st.passo = v > 0.002 ? d._ac : 0; } d._px = p.x; d._pz = p.z;
      // vira o desenho para o lado em que o personagem esta olhando (frente = +z do grupo)
      c.getWorldQuaternion(_wq); _fw.set(0, 0, 1).applyQuaternion(_wq);
      const lado = _fw.dot(_cr); d.sp.scale.x = Math.abs(d.sp.scale.x) * (lado < -0.35 ? -1 : 1);
      const chave = [st.boca.toFixed(2), st.piscar.toFixed(1), st.bE.toFixed(2), st.bD.toFixed(2), st.bDx.toFixed(2), st.ry.toFixed(2), st.rx.toFixed(2), st.passo.toFixed(1)].join('|');
      if (chave !== d.ultimo) { desenhar(d.cv.getContext('2d'), d.o, st); d.tex.needsUpdate = true; d.ultimo = chave; }
    }
  }
  // o polir.js (posRender) e o diretor3d.js carregam depois deste arquivo: embrulha o posRender quando tudo ja carregou
  function embrulhar() { if (window.posRender && !window.posRender._25d) { const pos0 = window.posRender; window.posRender = function (t) { atualizar(t); return pos0(t); }; window.posRender._25d = true; } }
  window.addEventListener('DOMContentLoaded', embrulhar); window.addEventListener('load', embrulhar);
  window.ESTILO_25D = true;
})();
