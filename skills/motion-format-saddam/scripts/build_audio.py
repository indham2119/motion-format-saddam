#!/usr/bin/env python3
"""build_audio.py — VO per scene (Edge-TTS) + musik latar + SFX -> mix.mp3 + plan.json

Pakai:
  python3 build_audio.py naskah.txt --voice id-ID-ArdiNeural --mood dark --boom s01:2.1,s07:0.3

naskah.txt: satu scene per baris, format  id|teks VO   (contoh: s01|Dijajah 350 tahun...)
Output (di folder kerja):
  vo/<id>.mp3   VO per scene (dilewati kalau file sudah ada -> bisa pakai VO buatan sendiri)
  plan.json     [{id,a,b,voDur,text}]  -> dipakai motion-kit.js
  mix.mp3       VO + musik (di-duck di bawah suara) + whoosh tiap transisi + boom opsional
Kalau Edge-TTS gagal (server diblok), durasi diperkirakan dari jumlah kata dan mix berisi musik + SFX saja.
Mood: dark | epic | upbeat | calm | none
"""
import argparse, json, os, subprocess, sys
import numpy as np

SR = 44100
ap = argparse.ArgumentParser()
ap.add_argument('naskah'); ap.add_argument('--voice', default='id-ID-ArdiNeural'); ap.add_argument('--rate', default='+4%')
ap.add_argument('--mood', default='dark'); ap.add_argument('--pad', type=float, default=0.5); ap.add_argument('--end', type=float, default=2.5)
ap.add_argument('--min', type=float, default=0, help='durasi minimum per scene (detik)')
ap.add_argument('--boom', default='', help='daftar id:detik, mis. s01:2.1,s07:0.3')
ap.add_argument('--music-gain', type=float, default=0.2); ap.add_argument('--no-whoosh', action='store_true')
a = ap.parse_args()

rows = [l.split('|', 1) for l in open(a.naskah, encoding='utf-8').read().splitlines() if '|' in l]
os.makedirs('vo', exist_ok=True)

def tts(i, text):
    f = f'vo/{i}.mp3'
    if os.path.exists(f) and os.path.getsize(f) > 1000: return f
    r = subprocess.run([sys.executable, '-m', 'edge_tts', '--voice', a.voice, f'--rate={a.rate}', '--text', text, '--write-media', f], capture_output=True)
    return f if r.returncode == 0 and os.path.exists(f) and os.path.getsize(f) > 1000 else None

def load(f):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()

vo, ok = [], True
for i, text in rows:
    ex = f'vo/{i}.mp3'
    f = ex if os.path.exists(ex) and os.path.getsize(ex) > 1000 else (tts(i, text) if ok else None)
    if f is None:
        if ok: print('! Edge-TTS gagal / diblok: scene tanpa file vo/ dibuat tanpa suara (durasi dari jumlah kata)')
        ok = False; vo.append(np.zeros(int(len(text.split()) / 2.6 * SR)))
    else: vo.append(load(f))

pads = [a.pad] * (len(rows) - 1) + [a.end]
D = [max(len(v) / SR + p, a.min) for v, p in zip(vo, pads)]
starts = np.cumsum([0] + D[:-1]); T = float(sum(D)); N = int(T * SR) + SR
plan = [{'id': r[0], 'a': round(float(starts[k]), 3), 'b': round(float(starts[k] + D[k]), 3), 'voDur': round(len(vo[k]) / SR, 3), 'text': r[1]} for k, r in enumerate(rows)]
json.dump(plan, open('plan.json', 'w'), ensure_ascii=False, indent=1)

t = np.arange(N) / SR; voc = np.zeros(N)
for v, s in zip(vo, starts): i = int((s + .12) * SR); voc[i:i + len(v)] += v[:max(0, N - i)]

# envelope suara per frame (30 fps) untuk lip sync -> vo_env.json
fr = SR // 30; nf = int(T * 30); env = np.array([np.sqrt(np.mean(voc[i*fr:(i+1)*fr]**2)) if (i+1)*fr <= N else 0 for i in range(nf)])
ref = np.percentile(env[env > 0], 95) if (env > 0).any() else 1
json.dump([round(float(min(1, v / ref)), 3) for v in env], open('vo_env.json', 'w'))

MOODS = {  # bpm, [(bass, chord)], drums, arp
 'dark':   (84,  [(73.42,[146.83,174.61,220]),(58.27,[116.54,146.83,174.61]),(87.31,[174.61,220,261.63]),(55,[110,138.59,164.81])], 'half', False),
 'epic':   (90,  [(55,[220,261.63,329.63]),(43.65,[174.61,220,261.63]),(65.41,[261.63,329.63,392]),(49,[196,246.94,293.66])], 'full', True),
 'upbeat': (100, [(55,[220,261.63,329.63]),(43.65,[174.61,220,261.63]),(65.41,[261.63,329.63,392]),(49,[196,246.94,293.66])], 'full', True),
 'calm':   (70,  [(65.41,[261.63,329.63,392]),(49,[196,246.94,293.66]),(55,[220,261.63,329.63]),(43.65,[174.61,220,261.63])], None, True)}
mus = np.zeros(N); rng = np.random.default_rng(7)
if a.mood in MOODS:
    bpm, prog, drums, arp = MOODS[a.mood]; beat = 60 / bpm; bar = beat * 4
    for k in range(int(T / bar) + 2):
        r, ch = prog[k % 4]; s0 = int(k * bar * SR)
        if s0 >= N: break
        e = min(N, int((k + 1) * bar * SR)); tt = t[s0:e] - k * bar
        env = np.minimum(1, tt / .5) * np.minimum(1, (bar - tt) / .35)
        pad = sum(np.sin(2*np.pi*f*tt*(1+d)) + .3*np.sin(4*np.pi*f*tt*(1+d)) for f in ch for d in (-.004, .004)) / 8
        mus[s0:e] += (pad * .55 + np.sin(2 * np.pi * r * tt) * .65) * env
    if arp:
        step = beat / 2
        for k in range(int(T / step)):
            ch = prog[int(k * step / bar) % 4][1]; s0 = int(k * step * SR); n = int(.25 * SR)
            if s0 + n > N: break
            tt = np.arange(n) / SR; mus[s0:s0 + n] += np.sin(2 * np.pi * ch[k % 3] * 2 * tt) * np.exp(-tt * 12) * .1
    if drums:
        for k in range(int(T / beat)):
            st = k * beat
            if st < 2 or st > T - 2.5: continue
            s0 = int(st * SR); n = int(.4 * SR); tt = np.arange(n) / SR
            if s0 + n > N: break
            if drums == 'full' or k % 2 == 0: mus[s0:s0 + n] += np.sin(2*np.pi*(45+80*np.exp(-tt*28))*tt) * np.exp(-tt*8) * .9
            h = int((st + beat / 2) * SR); m = int(.05 * SR); mus[h:h + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / SR * 70) * .07
    envv = np.convolve(np.abs(voc), np.ones(4410) / 4410, 'same'); mus *= 1 - .5 * np.clip(envv * 12, 0, 1)

sfx = np.zeros(N)
def whoosh(s):
    n = int(.6 * SR); s0 = int((s - .45) * SR)
    if s0 < 0 or s0 + n > N: return
    x = rng.standard_normal(n); tt = np.arange(n) / SR; env = np.sin(np.pi * tt / .6) ** 2; y = np.zeros(n); c = 0.
    for i in range(n): c += (.02 + .3 * tt[i] / .6) * (x[i] - c); y[i] = c
    sfx[s0:s0 + n] += y * env * .5
def boom(s, g=.8):
    n = int(1.4 * SR); s0 = int(s * SR)
    if s0 + n > N: return
    tt = np.arange(n) / SR; sfx[s0:s0 + n] += (np.sin(2*np.pi*(38+70*np.exp(-tt*7))*tt) * np.exp(-tt*2.5) + rng.standard_normal(n) * np.exp(-tt*25) * .4) * g
if not a.no_whoosh:
    for s in starts[1:]: whoosh(s)
ids = [r[0] for r in rows]
for spec in filter(None, a.boom.split(',')):
    sid, off = spec.split(':'); boom(starts[ids.index(sid)] + float(off))

mix = voc + mus * a.music_gain + sfx * .35
fl = int(2.2 * SR); mix[N - SR - fl:N - SR] *= np.linspace(1, 0, fl); mix = mix[:int(T * SR)]; mix /= max(1, np.abs(mix).max() / .95)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', 'mix.mp3'], input=mix.astype(np.float32).tobytes())
print(f'+ vo_env.json (lip sync)'); print(f'OK durasi {T:.1f} dtk, {len(rows)} scene, VO={"ya" if ok else "tidak"} -> plan.json, mix.mp3')
