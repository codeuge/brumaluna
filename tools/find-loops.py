# Trova in ogni brano di musica/ la sezione che si ripete e scrive musica/loops.js. Servono numpy e ffmpeg.
#   python3 tools/find-loops.py
# Il brano suona dall'inizio fino a "end" (prima della dissolvenza finale), poi torna a "start", dove la musica è la stessa.
import glob, json, os, subprocess
import numpy as np
SR, ROOT = 22050, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'musica')

def similar(x, q):  # correlazione normalizzata di q lungo x
    n = len(q); size = 1 << int(np.ceil(np.log2(len(x) + n))); c = np.fft.irfft(np.fft.rfft(x, size) * np.conj(np.fft.rfft(q, size)), size)[:len(x) - n + 1]
    s = np.concatenate([[0], np.cumsum(x * x)]); return c / (np.sqrt(np.maximum(s[n:] - s[:-n], 0) * (q @ q)) + 1e-9)

def loop(x):
    T = len(x) / SR; env = np.array([np.sqrt(np.mean(x[k * SR:(k + 1) * SR] ** 2)) for k in range(int(T))]); mid = np.median(env)
    fade = len(env)
    while fade > 1 and env[fade - 1] < mid * .85: fade -= 1  # inizio della dissolvenza
    lags = []
    for s in range(4, int(T * .65), 6):
        c = similar(x, x[s * SR:(s + 6) * SR]); c[:(s + 15) * SR] = 0; k = int(np.argmax(c))
        if c[k] > .35: lags.append((k - s * SR, c[k]))
    if len(lags) < 3: return None
    best = max({l for l, _ in lags}, key=lambda l: sum(v for m, v in lags if abs(m - l) < SR * .02)); w = int(1.5 * SR); found = None
    # Giuntura: il punto in cui i 3 secondi attorno alla fine e all'inizio della sezione si somigliano di più.
    for e in range(int((fade - 1.6) * SR), max(best + w * 2, int((fade - 45) * SR)), -SR // 5):
        q, r = x[e - w:e + w], int(.03 * SR); a = e - best - w
        if a - r < 0: break
        c = similar(x[a - r:a + 2 * w + r], q); k = int(np.argmax(c))
        if found is None or c[k] > found[0]: found = (float(c[k]), (a - r + k + w) / SR, e / SR)
    return found

out = {}
for f in sorted(p for p in glob.glob(os.path.join(ROOT, '*')) if p.endswith(('.mp3', '.ogg', '.m4a'))):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    r = loop(np.frombuffer(raw, '<i2').astype(float) / 32768); n = os.path.basename(f)
    if r and r[0] > .5: out[n] = {'start': round(r[1], 4), 'end': round(r[2], 4)}; print(f'{n}: da {r[2]:.2f} s torna a {r[1]:.2f} s (somiglianza {r[0]:.2f})')
    else: print(f'{n}: nessuna ripetizione chiara, ricomincia da capo')
open(os.path.join(ROOT, 'loops.js'), 'w').write('// Creato da tools/find-loops.py: secondi in cui ogni brano ricomincia a girare.\nwindow.LOOPS = ' + json.dumps(out, indent=2) + ';\n')
