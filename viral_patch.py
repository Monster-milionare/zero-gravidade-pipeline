#!/usr/bin/env python3
"""Estilo 2.5D (personagens 2D de papel dentro do cenario 3D). Roda DEPOIS do humor_patch.py no importar_motor.yml.
Idempotente (marca "V25D:"). Liga por roteiro: "visual": "2.5d" (ou config.ESTILO_25D = True para o canal todo)."""
from pathlib import Path

BASE = Path(__file__).resolve().parent


def troca(arq, velho, novo, marca, obrigatorio=True):
    p = BASE / arq
    s = p.read_text(encoding="utf-8")
    if marca in s:
        return
    if velho not in s:
        if obrigatorio:
            raise SystemExit(f"[viral_patch] {arq}: trecho nao encontrado ({velho[:70]!r})")
        print(f"[viral_patch] {arq}: trecho opcional nao encontrado, pulando")
        return
    p.write_text(s.replace(velho, novo, 1), encoding="utf-8")
    print(f"[viral_patch] {arq}: ok ({marca})")


troca("pov3d/engine.html", '<script src="node_modules/three/build/three.min.js"></script>',
      '<script src="node_modules/three/build/three.min.js"></script>\n<script src="estilo25d.js"></script><!-- V25D:script -->', "V25D:script")
troca("pov3d/engine.html", "function personagem(id, o) {\n",
      "function personagem(id, o) {\n  if (window.personagem25d && !o.dino) return window.personagem25d(id, o);   // V25D:personagem\n", "V25D:personagem")
troca("render3d.py", '        pg.goto((MOTOR.parent / ("engine2d.html" if motor_2d else MOTOR.name)).resolve().as_uri())',
      '''        _url = (MOTOR.parent / ("engine2d.html" if motor_2d else MOTOR.name)).resolve().as_uri()
        if not motor_2d and (conteudo.get("visual") == "2.5d" or getattr(config, "ESTILO_25D", False)):   # V25D:url
            _url += "?25d=1"
        pg.goto(_url)''', "V25D:url")
# ---------------------------------------------------------------- canal: Nao Faca Isso -> ACONTECEU MESMO (03/12/2026)
# historias absurdas que aconteceram de verdade, 2.5D no canal todo
HANDLE = "@aconteceumesmoreal"
NOME = "Aconteceu Mesmo"
HASHTAGS = "#shorts #curiosidades #historia #aconteceumesmo #historiareal #fatos #brasil"
troca("config.py", 'CANAL_NOME = "Não Faça Isso"', f'CANAL_NOME = "{NOME}"   # V25D:canal\nESTILO_25D = True\nCANAL_VIRAL = True', "V25D:canal")
troca("render.py", 'HANDLE = "@naofacaisso"   # NFI:handle', f'HANDLE = "{HANDLE}"   # V25D:handle', "V25D:handle")
troca("publish.py", 'HASHTAGS = "#shorts #humor #comedia #naofacaisso #memes #zoeira #brasil"   # NFI:hashtags',
      f'HASHTAGS = "{HASHTAGS}"   # V25D:hashtags', "V25D:hashtags")
troca("publish.py", """f"{c['descricao']}\\n\\nSe inscreva no Não Faça Isso: o manual do que NUNCA fazer na vida (o Jorginho faz por você).\\n"
            f"Comenta a pior coisa que você já fez nessa situação!\\n\\n"
            f"Humor e ficção: não tente fazer isso em casa (nem em lugar nenhum).{cred}\\n\\n{HASHTAGS}")   # NFI:descricao""",
      """f"{c['descricao']}\\n\\n" + (f"Fonte: {c['fonte']}\\n\\n" if c.get('fonte') else "") + f"Se inscreva no Aconteceu Mesmo: todo dia uma história absurda que aconteceu DE VERDADE.\\n"
            f"Comenta qual história absurda você quer ver!{cred}\\n\\n{HASHTAGS}")   # V25D:descricao""", "V25D:descricao")
troca("publish.py", """Segue @naofacaisso: o manual do que NUNCA fazer!\\n\\n#humor #comedia #memes #zoeira")   # NFI:ig""",
      """Segue o Aconteceu Mesmo: histórias absurdas que aconteceram de verdade!\\n\\n#curiosidades #historia #fatos")   # V25D:ig""", "V25D:ig", obrigatorio=False)
troca("diretor.py", 'humor = conteudo.get("formato") in ("nao-faca", "serie")',
      'humor = conteudo.get("formato") in ("nao-faca", "serie", "aconteceu")   # V25D:humor', "V25D:humor")
troca("render3d.py", '"nao-faca": "NÃO FAÇA ISSO"}', '"nao-faca": "NÃO FAÇA ISSO", "aconteceu": "ACONTECEU MESMO"}   # V25D:chip', "V25D:chip", obrigatorio=False)
troca("render3d.py", '"futuro": "TODO DIA UM FUTURO NOVO"}.get(formato, "TODO DIA UMA HISTÓRIA NOVA")',
      '"futuro": "TODO DIA UM FUTURO NOVO", "aconteceu": "TODO DIA UMA HISTÓRIA REAL"}.get(formato, "TODO DIA UMA HISTÓRIA NOVA")   # V25D:cta', "V25D:cta")

troca("diretor.py", '''            acoes.append({"quem": ac.get("quem", "todos"), "faz": ac.get("faz", "olha"), "para": ac.get("para", alvo),
                          "t0": ta, "t1": ta + float(ac.get("dur", max(0.6, t1 - ta)))})''',
      '''            acoes.append({"quem": ac.get("quem", "todos"), "faz": ac.get("faz", "olha"), "para": ac.get("para", alvo),
                          "t0": ta, "t1": ta + float(ac.get("dur", max(0.6, t1 - ta))), "lado": ac.get("lado")})   # V25D:lado''', "V25D:lado")

# coerencia: os papeis novos do estilo 2.5D (gente e bichos) existem no motor - V25D:papeis
p_cat = BASE / "catalogo_cenas.py"
if "V25D:papeis" not in p_cat.read_text(encoding="utf-8"):
    p_cat.write_text(p_cat.read_text(encoding="utf-8") + """

_p3d_0 = papeis_3d_do_motor


def papeis_3d_do_motor() -> set:   # V25D:papeis - inclui os papeis do estilo 2.5D (pov3d/estilo25d.js)
    s = _p3d_0()
    p = POV / "estilo25d.js"
    if p.exists():
        m = re.search(r"const EXTRA = \\{(.*?)\\n  \\};", p.read_text(encoding="utf-8"), re.S)
        if m:
            s |= {a or b for a, b in re.findall(r"(?:'([\\w-]+)'|\\b([a-z][\\w]*)):\\s*\\{", m.group(1))}
    return s
""", encoding="utf-8")
    print("[viral_patch] catalogo_cenas.py: ok (V25D:papeis)")

# efeito novo: grasnado (ganso/pato/emu) - V25D:grasnado
p_sfx = BASE / "sfx.py"
if "V25D:grasnado" not in p_sfx.read_text(encoding="utf-8"):
    p_sfx.write_text(p_sfx.read_text(encoding="utf-8") + """

def grasnado(rng, dur=0.95):   # V25D:grasnado - tres grasnados de ganso (dente de serra nasal caindo de tom)
    n = int(SR * dur); t = np.arange(n) / SR
    s = np.zeros(n)
    for t0 in (0.0, 0.3, 0.58):
        m = (t >= t0) & (t < t0 + 0.22)
        tt = t[m] - t0
        f = 430 - 140 * tt / 0.22 + rng.uniform(-25, 25)
        fase = np.cumsum(np.full(tt.shape, 1.0) * f) / SR
        saw = 2 * (fase % 1) - 1
        s[m] += saw * np.sin(np.pi * tt / 0.22) ** 0.6
    return _passa_banda(s, 350, 2800) * 0.7


EFEITOS.update({"grasnado": grasnado})
VOLUME.update({"grasnado": 0.5})
""", encoding="utf-8")
    print("[viral_patch] sfx.py: ok (V25D:grasnado)")

troca("config.py", 'SHORTS_POR_DIA = int(os.getenv("SHORTS_POR_DIA", "4"))   # o teste de 2/dia e so do Plano B',
      'SHORTS_POR_DIA = int(os.getenv("SHORTS_POR_DIA", "1"))   # 06/12 tarde: 1 por dia (canal sem distribuicao; analise)  V25D:1pordia', "V25D:1pordia", obrigatorio=False)

# fila antiga do Nao Faca Isso: guardada e DESATIVADA (nada apagado)
import json
for f in sorted((BASE / "conteudo").glob("*.json")):
    c = json.loads(f.read_text(encoding="utf-8"))
    if c.get("formato") == "nao-faca" and not c.get("desativado"):
        c["desativado"] = True
        c["desativado_motivo"] = "o canal virou Aconteceu Mesmo em 03/12/2026; roteiro guardado, nao apagado"
        f.write_text(json.dumps(c, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"[viral_patch] desativado: {f.name}")
print("[viral_patch] pronto.")
