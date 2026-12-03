#!/usr/bin/env python3
"""Deixa PRIVADOS os videos antigos do canal (pedido do Andre 03/12/2026: o Nao Faca Isso virou Aconteceu Mesmo).
Nada e apagado. Cancela tambem os agendados antigos (privado sem data de publicacao).
Lista do que mudou em state/privatizados.json (para desfazer, se um dia ele quiser).
  python privatizar.py 2026-12-03T15:00:00Z     # tudo enviado antes desse horario
"""
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import google.auth.transport.requests
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

BASE = Path(__file__).resolve().parent
corte = datetime.fromisoformat(sys.argv[1].replace("Z", "+00:00")) if len(sys.argv) > 1 else datetime.now(timezone.utc)
creds = Credentials.from_authorized_user_file(str(BASE / "token.json"))
if not creds.valid:
    creds.refresh(google.auth.transport.requests.Request())
yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
ch = yt.channels().list(part="contentDetails,snippet", mine=True).execute()["items"][0]
uploads = ch["contentDetails"]["relatedPlaylists"]["uploads"]
print(f"[privatizar] canal {ch['snippet']['title']} ({ch['id']})")
ids, tok = [], None
while True:
    r = yt.playlistItems().list(part="contentDetails", playlistId=uploads, maxResults=50, pageToken=tok).execute()
    ids += [i["contentDetails"]["videoId"] for i in r.get("items", [])]
    tok = r.get("nextPageToken")
    if not tok:
        break
reg_p = BASE / "state" / "privatizados.json"
reg = json.loads(reg_p.read_text(encoding="utf-8")) if reg_p.exists() else []
feitos = 0
for i in range(0, len(ids), 50):
    for v in yt.videos().list(part="status,snippet", id=",".join(ids[i:i + 50])).execute().get("items", []):
        st, sn = v["status"], v["snippet"]
        enviado = datetime.fromisoformat(sn["publishedAt"].replace("Z", "+00:00"))
        if enviado >= corte:
            continue
        if st.get("privacyStatus") == "private" and not st.get("publishAt"):
            continue
        antes = {"privacyStatus": st.get("privacyStatus"), "publishAt": st.get("publishAt")}
        novo = {k: st[k] for k in ("embeddable", "license", "publicStatsViewable", "selfDeclaredMadeForKids") if k in st}
        novo["privacyStatus"] = "private"
        yt.videos().update(part="status", body={"id": v["id"], "status": novo}).execute()
        reg.append({"video": v["id"], "titulo": sn["title"], "antes": antes, "quando": datetime.now(timezone.utc).isoformat(timespec="seconds")})
        feitos += 1
        print(f"[privatizar] privado: {v['id']} {sn['title'][:60]} (antes: {antes['privacyStatus']}{' agendado' if antes['publishAt'] else ''})")
reg_p.write_text(json.dumps(reg, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"[privatizar] {feitos} videos ficaram privados; {len(ids)} no canal")
