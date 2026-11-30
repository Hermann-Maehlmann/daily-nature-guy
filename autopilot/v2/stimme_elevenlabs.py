# ElevenLabs-Stimme "Liam" (Hermann 30.11.2026, ersetzt Chatterbox für englische Videos).
# Die Aufnahmen entstehen über den ElevenLabs-Connector (MCP), dieses Skript macht nur Vor- und Nacharbeit:
#   python3 autopilot/v2/stimme_elevenlabs.py liste out/<slug>.json
#       -> druckt je Satz eine Zeile "NN<TAB>text" (genau diesen Text an creative_generate_speech geben)
#   python3 autopilot/v2/stimme_elevenlabs.py fertig out/<slug>.json out/<slug>-urls.json
#       -> urls.json = {"00": "<content_url>", "01": ...}; lädt die mp3, schneidet Stille ab,
#          schreibt out/vo_<slug>_NN.wav und out/<slug>-cb.json (damit wie gewohnt rendern)
# Fehlende Nummern in urls.json werden übersprungen, wenn der Satz schon ein wav hat (Nachbessern einzelner Sätze).
import json, os, re, subprocess, sys, urllib.request

VOICE_ID = "VCgLBmBjldJmfphyB8sZ"  # Liam - Viral Short-Form Storyteller
MODEL_ID = "eleven_v4"


def text_of(b):
    return re.sub(r"\*", "", b.get("sprich") or b["say"]).strip()


def main():
    mode, spec_path = sys.argv[1], sys.argv[2]
    spec = json.load(open(spec_path))
    outdir = os.path.dirname(os.path.abspath(spec_path))
    slug = os.path.basename(spec_path).rsplit(".", 1)[0]
    if mode == "liste":
        print(f"# voice_id={VOICE_ID} model_id={MODEL_ID} generations_count=1")
        for i, b in enumerate(spec["beats"]):
            print(f"{i:02d}\t{text_of(b)}")
        return
    if mode != "fertig":
        sys.exit("Modus: liste | fertig")
    urls = json.load(open(sys.argv[3]))
    fehlt = []
    for i, b in enumerate(spec["beats"]):
        key = f"{i:02d}"
        fn = f"vo_{slug}_{key}.wav"
        if key not in urls:
            if b.get("wav") and os.path.exists(os.path.join(outdir, b["wav"])):
                continue
            fehlt.append(key)
            continue
        mp3 = os.path.join(outdir, f"_el_{key}.mp3")
        req = urllib.request.Request(urls[key], headers={"User-Agent": "daily-nature-autopilot"})
        with urllib.request.urlopen(req, timeout=60) as r, open(mp3, "wb") as f:
            f.write(r.read())
        # wie bei Chatterbox: Stille vorn und hinten weg, Tempo optional über "tempo"
        fx = "silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.08,areverse"
        if float(spec.get("tempo", 1)) != 1:
            fx += f",atempo={float(spec['tempo'])}"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af", fx, "-ar", "44100", "-ac", "1", os.path.join(outdir, fn)], check=True)
        os.remove(mp3)
        b["wav"] = fn
        print(fn, text_of(b), flush=True)
    if fehlt:
        sys.exit("FEHLT: Satz " + ", ".join(fehlt) + " hat keine Aufnahme")
    spec["pitch"] = 1
    spec["stimme_quelle"] = f"elevenlabs:{VOICE_ID}:{MODEL_ID}"
    out = spec_path[:-5] + "-cb.json"
    json.dump(spec, open(out, "w"), indent=1)
    print("OK Stimme:", out)


if __name__ == "__main__":
    main()
