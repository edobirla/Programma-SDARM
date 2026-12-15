"""Diario delle proiezioni e riepilogo di fine anno.
Ogni cosa mostrata in sala (proiettori accesi, senza Nero/Sfondo/Congela) e la musica suonata
finiscono in config/statistiche.jsonl: una riga per evento, resta sul Mac e nel backup.
Delle preghiere si conta solo quante sono, mai i nomi."""
import json
import os
import threading
import time
from collections import Counter, defaultdict
from datetime import datetime

MIN = {"hymn": 15, "deck": 5, "video": 5}     # secondi minimi perché conti (gli altri: 3)
SAME = 15 * 60                                # stesso inno entro 15 minuti = la stessa volta


class Diary:
    def __init__(self, path, clock=time.time):
        self.path, self.clock, self.lock = path, clock, threading.RLock()
        self.cur, self.audio = None, {}

    def _write(self, ev):
        try:
            os.makedirs(os.path.dirname(self.path), exist_ok=True)
            with open(self.path, "a", encoding="utf-8") as f:
                f.write(json.dumps(ev, ensure_ascii=False) + "\n")
        except OSError as ex:                 # il diario non deve mai fermare una proiezione
            print("diario:", ex)

    @staticmethod
    def _item(s):
        k = s.get("kind")
        ref = s.get("label") or ""
        if k == "hymn":
            return {"k": k, "id": s.get("file"), "n": s.get("title"), "num": s.get("number")}
        if k == "verse" or (k == "lesson" and s.get("part") == "citazione"):
            return {"k": "verse", "id": ref, "n": ref}
        if k == "lesson" and s.get("part") == "domanda":
            return {"k": k, "id": f"{s.get('date')}|{s.get('main')}"}
        if k == "deck":
            return {"k": k, "id": s.get("file"), "n": s.get("label"), "i": s.get("i")}
        if k == "video":
            return {"k": k, "id": s.get("file"), "n": s.get("label")}
        if k == "prayer":
            return {"k": k, "id": str(s.get("i")), "c": 1}
        if k == "prayers":
            return {"k": "prayer", "id": "elenco", "c": len(s.get("list") or [])}
        return {"k": k, "id": s.get("image") or s.get("main") or k} if k in ("image", "text", "timer") else None

    def live(self, state, on, role=""):
        """state = quello in onda; on = proiettori accesi; role = apertura/chiusura (dalla scaletta)."""
        with self.lock:
            now, it = self.clock(), None
            if on and not state.get("overlay"):
                it = self._item(state)
            c = self.cur
            if c and c["k"] == "video" and c.get("_at"):           # quanto è andato davvero il video
                c["_played"] += max(0, min(now - c["_at"], (c["_left"] or 1e9)))
                c["_at"] = None
            if c and not (it and (it["k"], it["id"]) == (c["k"], c["id"])):
                self._close(now)
            if it and not self.cur:
                self.cur = dict(it, t=now, _played=0, _seen={it.pop("i", None)})
                self.cur.pop("i", None)
                if role:
                    self.cur["r"] = role
            elif it:
                self.cur["_seen"].add(it.get("i"))
            if it and it["k"] == "video" and state.get("playing"):
                self.cur.update(_at=now, _left=max(0, state["dur"] - state.get("pos", 0)) if state.get("dur") else 0)

    def _close(self, now):
        c, self.cur = self.cur, None
        secs = min(now - c["t"], 3 * 3600)                         # Mac lasciato acceso: non conta tutta la notte
        if secs < MIN.get(c["k"], 3):
            return
        ev = {k: v for k, v in c.items() if not k.startswith("_")}
        ev.update(t=round(c["t"]), s=round(c["_played"] if c["k"] == "video" else secs))
        if c["k"] == "deck":
            ev["c"] = len(c["_seen"])
        self._write(ev)

    def status(self, st):
        """Stato audio che il pannello manda ogni secondo mentre suona: si somma il tempo."""
        with self.lock:
            now = self.clock()
            for k in ("base", "pm"):
                a = st.get(k) or {}
                p, c = (a.get("cur") if k == "pm" else a.get("p")) or "", self.audio.get(k)
                if c and c["at"]:
                    c["s"] += min(now - c["at"], 5)
                    c["at"] = None
                if c and (c["id"] != p or not a.get("playing") or c["s"] >= 60):
                    self._close_audio(k)      # a pezzi di un minuto (poi si riuniscono): se il Mac si spegne non si perde niente
                    c = None
                if a.get("playing") and p:
                    name = st.get("baseTitle") if k == "base" else ""
                    c = c or self.audio.setdefault(k, {"id": p, "n": name or os.path.splitext(os.path.basename(p))[0], "t": now, "s": 0})
                    c["at"] = now

    def _close_audio(self, k):
        c = self.audio.pop(k, None)
        if c and c["s"] >= 10:
            self._write({"k": "audio", "pm": int(k == "pm"), "id": c["id"], "n": c["n"], "t": round(c["t"]), "s": round(c["s"])})

    def flush(self):
        with self.lock:
            if self.cur:
                self.live({"kind": "none"}, False)
            for k in list(self.audio):
                self._close_audio(k)

    def read(self):
        out = []
        try:
            with open(self.path, encoding="utf-8") as f:
                for line in f:
                    try:
                        out.append(json.loads(line))
                    except ValueError:        # riga a metà (spento di colpo): si salta
                        pass
        except OSError:
            pass
        return out


def summary(events, year, topics=None, labels=None, total=None):
    """I numeri dell'anno. topics: percorso dell'inno -> [argomenti]; total: innario -> quanti inni ha."""
    ev = sorted((e for e in events if datetime.fromtimestamp(e["t"]).year == year), key=lambda e: e["t"])
    merged, last = [], {}
    for e in ev:
        p = last.get((e["k"], e["id"]))
        if p and e["t"] - p["t"] - p["s"] < SAME:
            p["s"] += e["s"]
            if e["k"] == "deck":
                p["c"] = max(p.get("c", 0), e.get("c", 0))
            if e.get("r"):
                p["r"] = e["r"]
        else:
            last[(e["k"], e["id"])] = e = dict(e)
            merged.append(e)
    by = defaultdict(list)
    for e in merged:
        by[e["k"]].append(e)

    def top(evs, n=1, key="id"):
        c, name = Counter(e[key] for e in evs), {e[key]: e for e in evs}
        return [dict(name=name[k].get("n") or k, num=name[k].get("num") or "", book=os.path.basename(os.path.dirname(k)), count=v)
                for k, v in c.most_common(n)]
    day = lambda e: datetime.fromtimestamp(e["t"]).date()   # noqa: E731
    hy, au, ve = by["hymn"], by["audio"], by["verse"]
    shown = [e for e in merged if e["k"] != "audio"]
    days, months = Counter(day(e) for e in hy), [0] * 12
    for e in hy:
        months[day(e).month - 1] += 1
    rec = days.most_common(1)
    books = Counter(os.path.basename(os.path.dirname(e["id"])) for e in hy)
    tc = Counter((topics or {}).get(e["id"], [""])[0] for e in hy if (topics or {}).get(e["id"]))
    main = books.most_common(1)[0][0] if books else ""
    sung = len({e["id"] for e in hy if os.path.basename(os.path.dirname(e["id"])) == main})
    vb = Counter(e["n"].rsplit(" ", 1)[0] for e in ve)
    return {
        "year": year, "from": day(ev[0]).isoformat() if ev else "", "days": len({day(e) for e in shown}),
        "secs": sum(e["s"] for e in shown),
        "hymns": {"n": len(hy), "distinct": len({e["id"] for e in hy}), "top": top(hy, 5), "books": books.most_common(4), "months": months,
                  "open": top([e for e in hy if e.get("r") == "apertura"]), "close": top([e for e in hy if e.get("r") == "chiusura"]),
                  "topics": [[(labels or {}).get(k, k), v] for k, v in tc.most_common(4)],
                  "record": {"date": rec[0][0].isoformat(), "n": rec[0][1]} if rec else None,
                  "book": main, "never": max(0, (total or {}).get(main, 0) - sung), "sung": sung},
        "music": {"secs": sum(e["s"] for e in au), "pause": sum(e["s"] for e in au if e.get("pm")), "tracks": len({e["id"] for e in au}), "top": top(au, 3)},
        "verses": {"n": len(ve), "distinct": len({e["id"] for e in ve}), "top": top(ve, 1), "books": vb.most_common(3)},
        "lesson": {"n": len({e["id"] for e in by["lesson"]}), "days": len({day(e) for e in by["lesson"]})},
        "decks": {"n": len({e["id"] for e in by["deck"]}), "slides": sum(e.get("c", 0) for e in by["deck"])},
        "video": {"n": len({e["id"] for e in by["video"]}), "secs": sum(e["s"] for e in by["video"])},
        "prayers": sum(e.get("c", 1) for e in by["prayer"]), "pauses": len(by["timer"]),
    }


if __name__ == "__main__":      # controllo rapido: python3 webapp/stats.py
    import tempfile
    T = [datetime(2026, 5, 2, 9).timestamp()]
    d = Diary(os.path.join(tempfile.mkdtemp(), "s.jsonl"), lambda: T[0])
    H = {"kind": "hymn", "file": "@/library/innari/A/1.pptx", "title": "Lode", "number": "001"}

    def go(s, secs, on=True, role=""):
        d.live(s, on, role)
        T[0] += secs
    go(H, 100, role="apertura"); go(dict(H, i=2), 100); go({"kind": "none"}, 60); go(H, 60)          # la stessa volta
    go({"kind": "none"}, 3000); go(H, 60); go(dict(H, file="@/library/innari/A/2.pptx"), 5)          # 5 secondi: sbagliato inno
    go(dict(H, overlay="nero"), 500); go(H, 500, on=False)                                           # la sala non vede
    go({"kind": "video", "file": "v", "label": "V", "playing": True, "pos": 0, "dur": 30}, 90)       # dura 30
    go({"kind": "verse", "label": "1 Giovanni 4:8"}, 20); go({"kind": "none"}, 1)
    for i in range(61):
        d.status({"base": {"p": "x/a.mp3", "playing": i < 60}, "baseTitle": "Base"}); T[0] += 1
    d.flush()
    r = summary(d.read(), 2026, {H["file"]: ["lode"]}, {"lode": "Lode"}, {"A": 10})
    assert (r["hymns"]["n"], r["hymns"]["distinct"], r["hymns"]["never"]) == (2, 1, 9), r
    assert r["hymns"]["open"][0]["count"] == 1 and r["hymns"]["topics"] == [["Lode", 2]], r
    assert r["video"]["secs"] == 30 and r["music"]["secs"] == 60 and r["verses"]["books"] == [("1 Giovanni", 1)], r
    assert summary(d.read(), 2025)["hymns"]["n"] == 0
    print("ok")
