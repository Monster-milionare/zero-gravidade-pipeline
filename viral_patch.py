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
print("[viral_patch] pronto.")
