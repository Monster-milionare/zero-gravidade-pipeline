#!/usr/bin/env python3
"""Comentarios do canal (pedido do Andre, 03/12/2026: responder a galera, com moderacao).

  python comentarios.py coletar     # junta comentarios novos SEM resposta do canal em state/comentarios_pendentes.json
  python comentarios.py responder   # posta as respostas aprovadas de state/respostas.json (no maximo LIMITE_DIA por dia)

Quem escreve as respostas e o supervisor (Claude), lendo comentarios_pendentes.json. Este script so valida e posta.
Regras (validadas aqui, nao so no prompt): so comentario de verdade (sem link, sem spam), resposta curta, sem link,
sem @, sem repetir texto, no maximo LIMITE_DIA por dia. Curtir comentario NAO existe na API do YouTube.
Precisa do token com o escopo youtube.force-ssl (gerar_token_canal.py no PC do Andre).
"""
import json
import re
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path

BASE = Path(__file__).resolve().parent
STATE = BASE / "state"
PEND = STATE / "comentarios_pendentes.json"
RESP = STATE / "respostas.json"
LOG = STATE / "respostas_log.json"
LIMITE_DIA = 12
MAX_CHARS = 220
SPAM = re.compile(r"https?://|www\.|\.com\b|\.ly\b|wa\.me|whats ?app|telegram|t\.me/|pix\b|inscrev[ae]-?se no meu|meu canal|sub4sub|onlyfans|bitcoin|cripto|ganhe dinheiro|renda extra", re.I)
LINK = re.compile(r"https?://|www\.|\.com\b|\.br\b|\.ly\b|@\w", re.I)
BRT = timezone(timedelta(hours=-3))


def _ler(p, padrao):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except Exception:
        return padrao


def _gravar(p, obj):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=1), encoding="utf-8")


def _youtube():
    import google.auth.transport.requests
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    tok = BASE / "token.json"
    creds = Credentials.from_authorized_user_file(str(tok))      # escopos do proprio token (nao reduz para upload)
    if not creds.valid:
        creds.refresh(google.auth.transport.requests.Request())
    if creds.scopes and not any(s.endswith("youtube.force-ssl") or s.endswith("/youtube") for s in creds.scopes):
        raise SystemExit("[comentarios] o token nao tem permissao de comentar (falta youtube.force-ssl): gere de novo com gerar_token_canal.py")
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def _hoje():
    return datetime.now(BRT).strftime("%Y-%m-%d")


def coletar():
    yt = _youtube()
    eu = yt.channels().list(part="id", mine=True).execute()["items"][0]["id"]
    vistos = {p["id"] for p in _ler(PEND, {"comentarios": []}).get("comentarios", [])}
    log = _ler(LOG, {"enviadas": []})
    ja = {r["comentario"] for r in log.get("enviadas", [])}
    novos, token = [], None
    for _ in range(3):
        r = yt.commentThreads().list(part="snippet,replies", allThreadsRelatedToChannelId=eu, order="time", maxResults=100,
                                     textFormat="plainText", pageToken=token).execute()
        for th in r.get("items", []):
            top = th["snippet"]["topLevelComment"]
            sn = top["snippet"]
            if sn.get("authorChannelId", {}).get("value") == eu or top["id"] in ja:
                continue
            respostas = (th.get("replies") or {}).get("comments", [])
            if any(c["snippet"].get("authorChannelId", {}).get("value") == eu for c in respostas):
                continue
            txt = (sn.get("textOriginal") or sn.get("textDisplay") or "").strip()
            if len(txt) < 2 or SPAM.search(txt):
                continue
            novos.append({"id": top["id"], "video": sn.get("videoId") or th["snippet"].get("videoId"), "texto": txt[:400],
                          "curtidas": sn.get("likeCount", 0), "em": sn.get("publishedAt"), "respostas_de_outros": th["snippet"].get("totalReplyCount", 0)})
        token = r.get("nextPageToken")
        if not token:
            break
    # titulos dos videos (para a resposta fazer sentido)
    ids = sorted({n["video"] for n in novos if n.get("video")})
    titulos = {}
    for i in range(0, len(ids), 50):
        for v in yt.videos().list(part="snippet", id=",".join(ids[i:i + 50])).execute().get("items", []):
            titulos[v["id"]] = v["snippet"]["title"]
    for n in novos:
        n["titulo_video"] = titulos.get(n.get("video"), "")
    novos.sort(key=lambda n: (-(n.get("curtidas") or 0), n.get("em") or ""), reverse=False)
    _gravar(PEND, {"atualizado": datetime.now(BRT).isoformat(timespec="minutes"), "canal": eu,
                   "comentarios": novos[:80], "novos_desde_ultima": len([n for n in novos if n["id"] not in vistos])})
    print(f"[comentarios] {len(novos)} comentarios sem resposta do canal (guardados {min(80, len(novos))})")


def _valida(txt, usados):
    t = (txt or "").strip()
    if not t:
        return "vazia"
    if len(t) > MAX_CHARS:
        return f"maior que {MAX_CHARS} caracteres"
    if LINK.search(t):
        return "tem link ou @"
    if t.lower() in usados:
        return "texto repetido"
    return ""


def responder():
    fila = _ler(RESP, {"respostas": []})
    log = _ler(LOG, {"enviadas": []})
    hoje = _hoje()
    feitas_hoje = sum(1 for r in log["enviadas"] if r.get("dia") == hoje)
    usados = {r.get("texto", "").strip().lower() for r in log["enviadas"]}
    ja = {r["comentario"] for r in log["enviadas"]}
    pend = [r for r in fila.get("respostas", []) if r.get("status", "pendente") == "pendente"]
    if not pend:
        print("[comentarios] nenhuma resposta pendente")
        return
    yt = _youtube()
    for r in pend:
        if feitas_hoje >= LIMITE_DIA:
            print(f"[comentarios] limite de {LIMITE_DIA} respostas hoje atingido; o resto fica para amanha")
            break
        if r.get("comentario") in ja:
            r["status"] = "ja_respondido"
            continue
        erro = _valida(r.get("texto"), usados)
        if erro:
            r["status"], r["erro"] = "recusada", erro
            print(f"[comentarios] recusada ({erro}): {r.get('texto', '')[:60]!r}")
            continue
        try:
            res = yt.comments().insert(part="snippet", body={"snippet": {"parentId": r["comentario"], "textOriginal": r["texto"].strip()}}).execute()
            r["status"], r["resposta_id"] = "enviada", res.get("id")
            log["enviadas"].append({"comentario": r["comentario"], "texto": r["texto"].strip(), "dia": hoje, "id": res.get("id")})
            usados.add(r["texto"].strip().lower()); ja.add(r["comentario"]); feitas_hoje += 1
            print(f"[comentarios] respondido {r['comentario']}")
        except Exception as e:
            r["status"], r["erro"] = "erro", str(e)[:300]
            print(f"[comentarios] erro em {r.get('comentario')}: {str(e)[:200]}")
    _gravar(RESP, fila)
    _gravar(LOG, log)


if __name__ == "__main__":
    modo = sys.argv[1] if len(sys.argv) > 1 else "coletar"
    {"coletar": coletar, "responder": responder}[modo]()
