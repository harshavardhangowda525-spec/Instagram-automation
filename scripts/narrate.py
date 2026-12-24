"""Speaks an explainer, one beat at a time, and finds when every word starts.
narrate.py <models folder> <beats.json> <out folder>
beats.json: [{"say": text as written, "speak": text as spoken}]. Writes <n>.wav for each beat and voice.json.
Voice: Supertonic 3, a stock voice. Listener: Parakeet, which checks that every word was said and when.
Needs: pip install sherpa-onnx soundfile numpy
"""
import difflib, json, os, re, sys
import numpy as np, sherpa_onnx as so, soundfile as sf

models, beats, out = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
V, L = f"{models}/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/", f"{models}/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/"
SID, SPEED, TAKES, THREADS = 5, 1.08, 3, int(os.environ.get("VOICE_THREADS", "4"))
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=THREADS, supertonic=so.OfflineTtsSupertonicModelConfig(
    duration_predictor=V + "duration_predictor.int8.onnx", text_encoder=V + "text_encoder.int8.onnx", vector_estimator=V + "vector_estimator.int8.onnx",
    vocoder=V + "vocoder.int8.onnx", tts_json=V + "tts.json", unicode_indexer=V + "unicode_indexer.bin", voice_style=V + "voice.bin"))))
asr = so.OfflineRecognizer.from_transducer(L + "encoder.int8.onnx", L + "decoder.int8.onnx", L + "joiner.int8.onnx", L + "tokens.txt", num_threads=THREADS, model_type="nemo_transducer")
plain = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())

def hear(a, sr):
    s = asr.create_stream(); pad = np.zeros(int(sr * 0.3), dtype=np.float32); s.accept_waveform(sr, np.concatenate([pad, a, pad])); asr.decode_stream(s)
    w = []
    for tok, t in zip(s.result.tokens, s.result.timestamps):
        if tok.startswith((" ", "\u2581")) or not w: w.append([tok.strip(" \u2581"), max(0, t - 0.3)])
        else: w[-1][0] += tok
    return s.result.text.strip(), w

def liveliness(a, sr):
    n, h, p = int(sr * .04), int(sr * .02), []
    for i in range(0, len(a) - n, h):
        x = a[i:i + n] - a[i:i + n].mean()
        if np.sqrt((x ** 2).mean()) < .02: continue
        c = np.fft.irfft(np.abs(np.fft.rfft(x, 2 * n)) ** 2)[:n]; lo, hi = int(sr / 300), int(sr / 70); k = lo + c[lo:hi].argmax()
        if c[k] > .5 * c[0]: p.append(12 * np.log2(sr / k))
    return float(np.std(p)) if p else 0.0

# A beat whose words have not changed keeps the recording it has.
# It is saved after every beat, so a run that is cut off carries on from there.
done, part = f"{out}/voice.json", f"{out}/voice.part.json"
if os.path.exists(done): os.replace(done, part)
old = json.load(open(part)) if os.path.exists(part) else []
voice = []
for n, b in enumerate(beats):
    if n < len(old) and old[n].get("speak") == b["speak"] and os.path.exists(f"{out}/{n}.wav"): voice.append(old[n]); continue
    want, best = b["speak"].split(), None
    for _ in range(TAKES):
        g = so.GenerationConfig(); g.sid, g.speed, g.num_steps, g.extra = SID, SPEED, 14, {"lang": "en"}
        r = tts.generate(b["speak"], g); sr, a = r.sample_rate, np.asarray(r.samples, dtype=np.float32); loud = np.flatnonzero(np.abs(a) > .012); a = a[max(0, loud[0] - int(sr * .02)):loud[-1] + int(sr * .05)]
        text, heard = hear(a, sr); m = difflib.SequenceMatcher(None, [plain(w) for w in want], [plain(w) for w, _ in heard], autojunk=False)
        got = {i + k: heard[j + k][1] for i, j, size in m.get_matching_blocks() for k in range(size)}; score = len(got) / len(want) * 100 + min(liveliness(a, sr), 5)
        if best is None or score > best[0]: best = (score, a, got, text, len(got) / len(want))
    _, a, got, text, share = best; total = len(a) / sr
    # A word the listener wrote differently (a name, a number) is placed between its neighbours by length.
    known = sorted({**({} if 0 in got else {0: 0.0}), **got}.items()) + [(len(want), total)]; at = [0.0] * len(want)
    for (i, t), (j, u) in zip(known, known[1:]):
        size = [len(w) + 1 for w in want[i:j]]; c = 0
        for k in range(i, j): at[k] = t + (u - t) * c / sum(size); c += size[k - i]
    # Several spoken words can stand for one written word: "ten thousand rupees" is one price on screen.
    say, j, words = b["say"].split(), 0, []
    for w in say: words.append(round(at[min(j, len(at) - 1)], 3)); j += b.get("spans", {}).get(w, 1)
    assert j == len(want), f"beat {n}: {j} written words for {len(want)} spoken"
    sf.write(f"{out}/{n}.wav", a / (np.abs(a).max() or 1) * .9, sr); voice.append({"seconds": round(total, 3), "words": words, "speak": b["speak"]}); print(f"{n} {total:.1f}s heard {share:.0%}: {text}", flush=True)
    json.dump(voice + old[n + 1:], open(part, "w"))
json.dump(voice, open(part, "w")); os.replace(part, done)
