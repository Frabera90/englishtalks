# A soft lo-fi loop made from scratch (no samples, no licences): electric-piano chords, round bass, light kick and shaker.
import numpy as np, wave
SR = 44100; BPM = 84; beat = 60 / BPM; DUR = 55.3
t = np.arange(int(SR * DUR)) / SR
out = np.zeros_like(t)
def note(f, start, length, vol, kind='ep'):
    i0 = int(start * SR); n = int(length * SR); n = min(n, len(t) - i0)
    if n <= 0: return
    tt = np.arange(n) / SR
    if kind == 'ep':
        w = np.sin(2*np.pi*f*tt) + .35*np.sin(2*np.pi*2*f*tt)*np.exp(-tt*6) + .12*np.sin(2*np.pi*3*f*tt)*np.exp(-tt*9)
        env = np.exp(-tt * 1.6) * (1 - np.exp(-tt * 300))
    else:  # bass
        w = np.sin(2*np.pi*f*tt) + .2*np.sin(2*np.pi*2*f*tt)
        env = np.exp(-tt * 2.2) * (1 - np.exp(-tt * 200))
    rel = np.minimum(1, (n - np.arange(n)) / (0.08 * SR))
    out[i0:i0+n] += vol * w * env * rel
mid = lambda m: 440 * 2 ** ((m - 69) / 12)
# Fmaj9 - Em7 - Dm9 - Cmaj7 (warm, unresolved, friendly)
chords = [[53, 57, 60, 64, 67], [52, 55, 59, 62, 66-1], [50, 53, 57, 60, 64], [48, 52, 55, 59, 62]]
bass = [41, 40, 38, 36]
bar = 4 * beat; i = 0; s = 0.0
while s < DUR:
    c = chords[i % 4]
    for k, m in enumerate(c):  # slightly strummed
        note(mid(m), s + k * .018, bar * .98, .055)
    note(mid(c[-1] + 12), s + 2.5 * beat, beat * 1.2, .03)  # small melodic touch
    note(mid(bass[i % 4]), s, beat * 1.8, .16, 'bass'); note(mid(bass[i % 4]), s + 2.5 * beat, beat * 1.2, .11, 'bass')
    for b in range(4):  # kick on 1 and 3, shaker on the off-beats
        bt = s + b * beat
        if b in (0, 2) and bt < DUR:
            i0 = int(bt * SR); n = min(int(.25 * SR), len(t) - i0); tt = np.arange(n) / SR
            out[i0:i0+n] += .22 * np.sin(2*np.pi*(55 + 70*np.exp(-tt*30))*tt) * np.exp(-tt * 14)
        for off in (.5,):
            st = bt + off * beat
            if st < DUR:
                i0 = int(st * SR); n = min(int(.06 * SR), len(t) - i0)
                rng = np.random.default_rng(int(st * 1000)); out[i0:i0+n] += .035 * rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 60)
    s += bar; i += 1
# gentle warmth: one-pole low-pass, fades, normalise to -14 dBFS peak
y = np.zeros_like(out); a = .25
for k in range(1, len(out)): y[k] = y[k-1] + a * (out[k] - y[k-1])
fade_in = np.minimum(1, t / 1.5); fade_out = np.minimum(1, (DUR - t) / 2.5)
y *= fade_in * fade_out; y /= np.max(np.abs(y)); y *= 10 ** (-14 / 20)
with wave.open('/tmp/vid2/music.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
print('ok', DUR)
