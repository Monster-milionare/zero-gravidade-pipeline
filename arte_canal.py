"""Arte do canal Aconteceu Mesmo (foto 800x800 e banner 2560x1440) desenhada com os bonecos do estilo 2.5D."""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright
JS = r"""
async ([W,H,modo]) => {
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d'); g.lineJoin='round';
  const P=Object.assign({}, window.PAPEIS_25D);
  const pap=n=>P[n]?Object.assign({},P[n]):window.papel(n);
  const st=(e)=>({t:0.3,expr:e,boca:0,piscar:1,bE:0.25,bD:-0.25,bEx:0,bDx:0,ry:0,rx:0,passo:0,meioFechado:false,asas:false,pulo:false,vel:0,tras:-1});
  function boneco(o,s,x,y,esc,flip){ const c=document.createElement('canvas'); const w=o.bando?800:320; c.width=w; c.height=640; window.desenhar25d(c.getContext('2d'),o,s,w,640); g.save(); g.translate(x,y); g.scale(flip?-esc:esc,esc); g.drawImage(c,-w/2,-640); g.restore(); }
  if (modo==='foto') {
    const gr=g.createRadialGradient(W/2,H/2,50,W/2,H/2,W*0.7); gr.addColorStop(0,'#ffe14a'); gr.addColorStop(1,'#ff9a1e'); g.fillStyle=gr; g.fillRect(0,0,W,H);
    g.save(); g.translate(W/2,H/2); for(let i=0;i<24;i++){ g.rotate(Math.PI/12); g.fillStyle=i%2?'rgba(255,255,255,0.18)':'rgba(255,255,255,0)'; g.beginPath(); g.moveTo(0,0); g.lineTo(W,-90); g.lineTo(W,90); g.closePath(); g.fill(); } g.restore();
    const s=st('grito'); s.boca=0.9; s.asas=true; s.t=0.11;
    boneco({bicho:'ganso'},s,W*0.47,H*0.98,2.15,false);
    g.font='900 230px Impact, "Arial Black", sans-serif'; g.textAlign='center'; g.lineWidth=22; g.strokeStyle='#111'; g.strokeText('?!',W*0.80,H*0.36); g.fillStyle='#fff'; g.fillText('?!',W*0.80,H*0.36);
  } else {
    g.fillStyle='#4f8fe0'; g.fillRect(0,0,W,H);
    g.fillStyle='#8a8070'; g.fillRect(0,H*0.78,W,H*0.22);
    // area segura do banner: 1235x338 no centro
    const cx=W/2, cy=H/2;
    g.textAlign='center'; g.font='900 150px Impact, "Arial Black", sans-serif'; g.lineWidth=20; g.strokeStyle='#111'; g.strokeText('ACONTECEU MESMO',cx,cy+10); g.fillStyle='#ffe14a'; g.fillText('ACONTECEU MESMO',cx,cy+10);
    g.font='700 54px "Arial Black", Arial, sans-serif'; g.lineWidth=10; g.strokeText('Histórias absurdas que aconteceram de verdade',cx,cy+90); g.fillStyle='#fff'; g.fillText('Histórias absurdas que aconteceram de verdade',cx,cy+90);
    let s=st('susto'); boneco(pap('soldado-romano'),s,cx-760,H*0.86,0.62,false);
    s=st('grito'); s.boca=0.9; s.asas=true; boneco({bicho:'ganso',bando:3},s,cx-440,H*0.86,0.75,false);
    s=st('bravo'); boneco({bicho:'emu'},s,cx+500,H*0.86,0.9,true);
    s=st('medo'); boneco(pap('soldado-australiano'),s,cx+790,H*0.86,0.62,true);
  }
  return cv.toDataURL('image/png');
}"""
with sync_playwright() as pw:
    br=pw.chromium.launch(args=["--use-gl=swiftshader","--enable-webgl"]); pg=br.new_page()
    pg.goto((Path(__file__).resolve().parent / "pov3d" / "engine.html").resolve().as_uri()+"?25d=1"); pg.wait_for_timeout(1500)
    (Path(__file__).resolve().parent / "previas").mkdir(exist_ok=True)
    for nome,W,H in (("foto",800,800),("banner",2560,1440)):
        d=pg.evaluate(JS,[W,H,nome]); (Path(__file__).resolve().parent / "previas" / f"canal_{nome}.png").write_bytes(base64.b64decode(d.split(",",1)[1]))
    br.close()
