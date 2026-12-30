"""Generates Tori's original study-music loops (assets/music/*.mp3).

Usage: python3 scripts/make-music.py [track ...]   (tracks: cozy rain sunny piano night lake jazz bossa box adventure battle boss party win nap; default all)
Story Mode tracks: adventure, battle, boss and party are loops; win and nap are short one-shot stings.
Needs numpy and ffmpeg. Every loop wraps seamlessly (reverb tails and notes wrap to the start).
"""
import numpy as np, wave, sys, subprocess, os, tempfile

SR = 32000
NOTE = {'C': -9, 'C#': -8, 'D': -7, 'Eb': -6, 'E': -5, 'F': -4, 'F#': -3, 'G': -2, 'Ab': -1, 'G#': -1, 'A': 0, 'Bb': 1, 'B': 2}
N = lambda name: 440.0 * 2 ** ((NOTE[name[:-1]] + 12 * (int(name[-1]) - 4)) / 12)


def lowpass(x, cutoff, width=400):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * np.clip(1 - (f - cutoff) / width, 0, 1), len(x))


def bandpass(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * ((f > lo) & (f < hi)), len(x))


def reverb(x, rng, secs=2.2, mix=0.25):
    n = int(SR * secs); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-3.2 * t / secs); ir = lowpass(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)
    out = x * (1 - mix) + y[:len(x)] * mix * 0.8
    tail = y[len(x):] * mix * 0.8; out[:len(tail)] += tail[:len(out)]
    return out


def env(n, a=0.01, d=0.3, s=0.6, r=0.4):
    t = np.arange(n) / SR; T = n / SR
    e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / d))
    return e * np.clip((T - t) / r, 0, 1)


def epiano(f, dur, vel=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + 0.12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 5)
    return vel * y * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * t)) * env(n, 0.005, 0.8, 0.25, 0.3)


def pad(f, dur, vel=0.3):
    n = int(SR * dur); t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * (1 + d) * t + p) for d, p in [(0, 0), (0.004, 1.1), (-0.004, 2.3)]) / 3
    return vel * (y + 0.25 * np.sin(4 * np.pi * f * t)) * env(n, 1.2, 2, 0.9, 1.5)


def bass(f, dur, vel=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    return vel * (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(4 * np.pi * f * t)) * env(n, 0.01, 0.5, 0.5, 0.15)


def pluck(f, dur, vel=0.4):
    n = int(SR * dur); t = np.arange(n) / SR
    return vel * (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 8)) * np.exp(-t * 4.5) * np.minimum(1, t / 0.003)


def kick(vel=0.6):
    n = int(SR * 0.35); t = np.arange(n) / SR; f = 55 + 70 * np.exp(-t * 25)
    return vel * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def hat(rng, vel=0.08):
    n = int(SR * 0.06); return vel * bandpass(rng.standard_normal(n), 6000, 12000) * np.exp(-np.arange(n) / SR * 60)


def snare(rng, vel=0.12):
    n = int(SR * 0.2); t = np.arange(n) / SR
    return vel * (bandpass(rng.standard_normal(n), 1200, 6000) * np.exp(-t * 18) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25))


def drip(f, vel):
    n = int(SR * 0.25); t = np.arange(n) / SR
    fr = f * (1 + 0.3 * np.exp(-t * 40))  # tiny pitch drop, like a water drop
    return vel * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 22) * np.minimum(1, t / 0.002)


def soft_rain(rng, L):
    # Brown noise (much warmer than white noise), low-passed, with slow gentle swells.
    b = np.cumsum(rng.standard_normal(L)); b -= lowpass(b, 20, 20)  # remove drift
    b = lowpass(b, 1100, 600); b /= np.max(np.abs(b)) + 1e-9
    swell = 0.75 + 0.25 * np.sin(2 * np.pi * np.arange(L) / L * 3)  # whole cycles → loops cleanly
    return b * swell


def place(buf, sig, start):
    i = int(start * SR) % len(buf); j = min(len(buf), i + len(sig)); buf[i:j] += sig[:j - i]
    rest = sig[j - i:]
    if len(rest): buf[:len(rest)] += rest


def track(rng, bpm, chords, bars_per_chord, melody, style):
    beat = 60 / bpm; bar = 4 * beat
    L = int(SR * bar * len(chords) * bars_per_chord * 2)
    mus = np.zeros(L); drums = np.zeros(L); amb = np.zeros(L)
    for rep in range(2):
        for ci, ch in enumerate(chords):
            notes = [N(x) for x in ch]
            for b in range(bars_per_chord):
                tb = ((rep * len(chords) + ci) * bars_per_chord + b) * bar
                if style == 'cozy':
                    for k, f in enumerate(notes[1:]): place(mus, epiano(f, bar * 0.95, 0.16), tb + k * 0.025)
                    place(mus, epiano(notes[1] * 2, beat * 1.2, 0.07), tb + 2.5 * beat)
                    place(mus, bass(notes[0], beat * 1.8, 0.33), tb); place(mus, bass(notes[0], beat * 0.9, 0.25), tb + 2.5 * beat)
                    for q in range(4):
                        if q in (0, 2): place(drums, kick(0.45 if q == 0 else 0.3), tb + q * beat)
                        if q in (1, 3): place(drums, snare(rng, 0.09), tb + q * beat)
                        place(drums, hat(rng, 0.04), tb + q * beat + 0.5 * beat + (0.06 * beat if q % 2 else 0))
                elif style == 'rain':
                    for f in notes[1:]: place(mus, pad(f, bar * 1.05, 0.1), tb)
                    place(mus, pad(notes[0], bar * 1.05, 0.12), tb)
                    place(mus, epiano(notes[2] * 2, beat * 2, 0.05), tb + beat)  # soft café piano
                else:
                    arp = notes[1:] + [notes[2] * 2]
                    for q in range(8): place(mus, pluck(arp[q % len(arp)], beat * 0.9, 0.13), tb + q * beat / 2)
                    place(mus, bass(notes[0], beat * 1.6, 0.28), tb); place(mus, bass(notes[0] * 1.5, beat * 0.8, 0.2), tb + 2 * beat)
                    for q in range(8): place(drums, hat(rng, 0.03 if q % 2 else 0.02), tb + q * beat / 2)
                    if b % 2 == 0: place(drums, kick(0.3), tb)
    for pos, name, dur in melody:
        place(mus, (pluck if style == 'sunny' else epiano)(N(name), dur * beat, 0.11 if style != 'rain' else 0.08), pos * beat)
    if style == 'rain':
        amb = soft_rain(rng, L) * 0.05
        for _ in range(int(L / SR * 1.2)):  # occasional soft drips, not static
            place(amb, drip(rng.uniform(1400, 2600), rng.uniform(0.008, 0.02)), rng.uniform(0, L / SR))
    if style == 'cozy':  # very soft, warm vinyl dust
        for _ in range(int(L / SR * 1.5)): place(amb, lowpass(hat(rng, rng.uniform(0.006, 0.012)), 3500, 800), rng.uniform(0, L / SR))
    x = reverb(mus, rng, 2.4, 0.3) + drums * 0.9 + amb
    x = lowpass(x, {'cozy': 6500, 'rain': 6000, 'sunny': 10000}[style], 1500)
    x = x / np.max(np.abs(x)) * 0.6
    return x


SPECS = {
    'cozy': (72, [['F2', 'A3', 'C4', 'E4'], ['E2', 'G3', 'B3', 'D4'], ['D2', 'F3', 'A3', 'C4'], ['C2', 'E3', 'G3', 'B3']], 1,
             [(2, 'C5', 1), (3, 'A4', 1), (6, 'G4', 2), (10, 'E5', 1), (11, 'D5', 1), (12, 'C5', 2), (18, 'A4', 1), (19, 'G4', 1), (22, 'E4', 2), (26, 'G4', 1), (28, 'A4', 3)]),
    'rain': (60, [['A2', 'C4', 'E4', 'G4'], ['F2', 'A3', 'C4', 'E4'], ['C2', 'E3', 'G3', 'B3'], ['G2', 'B3', 'D4', 'E4']], 2,
             [(3, 'E5', 2), (9, 'D5', 2), (14, 'C5', 3), (19, 'B4', 2), (24, 'A4', 3), (30, 'G4', 2), (37, 'E5', 2), (44, 'C5', 3), (52, 'A4', 3), (58, 'G4', 2)]),
    'sunny': (88, [['C2', 'E3', 'G3', 'B3'], ['G2', 'B3', 'D4', 'G4'], ['A2', 'C4', 'E4', 'A4'], ['F2', 'A3', 'C4', 'E4']], 1,
              [(0, 'E5', 1), (1, 'G5', 1), (2, 'A5', 2), (4, 'G5', 1), (5, 'E5', 1), (6, 'D5', 2), (8, 'C5', 1), (9, 'D5', 1), (10, 'E5', 2), (12, 'G5', 1), (13, 'E5', 1), (14, 'D5', 2)]),
}

# ---------- more study music: six calm loops, each with its own instruments ----------
def piano(f, dur, vel=0.3):
    # struck string: more overtones when it starts, a long quiet tail
    n = int(SR * dur); t = np.arange(n) / SR
    y = sum((0.55 ** (k - 1)) * np.sin(2 * np.pi * f * k * (1 + 0.00035 * k * k) * t) * np.exp(-t * (1.1 + 0.75 * k)) for k in range(1, 7) if f * k < 9000)
    return vel * y * np.minimum(1, t / 0.004) * np.clip((dur - t) / 0.25, 0, 1)


def nylon(f, dur, vel=0.3):
    n = int(SR * dur); t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * k * t) * a * np.exp(-t * (2.4 + 1.5 * k)) for k, a in ((1, 1), (2, 0.55), (3, 0.3), (4, 0.12)) if f * k < 9000)
    return vel * y * np.minimum(1, t / 0.003) * np.clip((dur - t) / 0.08, 0, 1)


def musicbox(f, dur, vel=0.3):
    n = int(SR * dur); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6) + 0.3 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 7) + 0.1 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 14)
    return vel * y * np.minimum(1, t / 0.002) * np.clip((dur - t) / 0.2, 0, 1)


def brush(rng, vel=0.05, secs=0.28):
    n = int(SR * secs); t = np.arange(n) / SR
    return vel * bandpass(rng.standard_normal(n), 2500, 9000) * np.sin(np.pi * t / t[-1]) ** 1.5


def rim(vel=0.06):
    n = int(SR * 0.05); t = np.arange(n) / SR
    return vel * np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 90)


def waves(rng, L, times=5):
    # water on a shore: soft noise that comes and goes, a whole number of times
    x = lowpass(rng.standard_normal(L), 1400, 900); x /= np.max(np.abs(x))
    p = np.arange(L) / L * times
    return x * (0.18 + 0.82 * np.clip(np.sin(2 * np.pi * p), 0, 1) ** 1.6)


MORE = {
    # name: bpm, beats in a bar, chords (one a bar, played twice), melody [(beat, note, beats)]
    'piano': (66, 4, [['C2', 'G3', 'C4', 'E4'], ['A2', 'E3', 'A3', 'C4'], ['F2', 'C4', 'F4', 'A4'], ['G2', 'B3', 'D4', 'G4'], ['E2', 'G3', 'B3', 'E4'], ['A2', 'A3', 'C4', 'E4'], ['D2', 'A3', 'D4', 'F4'], ['G2', 'G3', 'B3', 'F4']],
              [(0, 'E5', 2), (2, 'G5', 2), (4, 'C5', 3), (8, 'A5', 2), (10, 'G5', 1), (11, 'F5', 1), (12, 'D5', 3), (16, 'G5', 2), (18, 'E5', 2), (20, 'C5', 3), (24, 'F5', 2), (26, 'E5', 1), (27, 'D5', 1), (28, 'B4', 3)]),
    'night': (54, 4, [['D2', 'A3', 'D4', 'F#4'], ['B2', 'F#3', 'B3', 'D4'], ['G2', 'B3', 'D4', 'F#4'], ['A2', 'A3', 'C#4', 'E4']],
              [(1, 'A5', 3), (5, 'F#5', 3), (9, 'D5', 3), (13, 'E5', 2), (17, 'D6', 3), (21, 'B5', 3), (25, 'A5', 3), (29, 'C#5', 2)]),
    'lake': (62, 4, [['G2', 'B3', 'D4', 'A4'], ['E2', 'G3', 'B3', 'D4'], ['C2', 'E3', 'G3', 'D4'], ['D2', 'F#3', 'A3', 'E4']],
             [(2, 'D5', 2), (6, 'B4', 2), (10, 'G4', 2), (13, 'A4', 3), (18, 'E5', 2), (22, 'D5', 2), (26, 'B4', 2), (29, 'F#4', 3)]),
    'jazz': (92, 4, [['D2', 'F3', 'A3', 'C4', 'E4'], ['G2', 'F3', 'B3', 'E4'], ['C2', 'E3', 'G3', 'B3', 'D4'], ['A2', 'G3', 'C4', 'E4'], ['D2', 'F3', 'A3', 'C4'], ['G2', 'F3', 'A3', 'B3'], ['E2', 'G3', 'B3', 'D4'], ['A2', 'G3', 'C#4', 'F4']],
             [(0.67, 'A4', 1), (1.67, 'C5', 1), (3, 'E5', 2), (6, 'D5', 1), (6.67, 'B4', 1), (9, 'G4', 2), (13, 'E4', 1), (14, 'G4', 2), (16.67, 'A4', 1), (18, 'F5', 1.5), (20.67, 'E5', 1), (22, 'D5', 1), (25, 'B4', 2), (29, 'C#5', 1), (30, 'A4', 2)]),
    'bossa': (84, 4, [['A2', 'G3', 'C4', 'E4'], ['D2', 'F3', 'C4', 'E4'], ['G2', 'F3', 'B3', 'D4'], ['C3', 'E3', 'B3', 'D4'], ['F2', 'E3', 'A3', 'C4'], ['B2', 'F3', 'A3', 'D4'], ['E2', 'D3', 'G#3', 'C4'], ['A2', 'G3', 'C4', 'E4']],
              [(1, 'E5', 1.5), (3, 'D5', 0.5), (3.5, 'C5', 2.5), (8.5, 'B4', 1), (10, 'D5', 2), (13, 'G4', 2.5), (17, 'A4', 1), (18, 'C5', 1.5), (20.5, 'A4', 2), (24.5, 'G#4', 1), (26, 'B4', 1.5), (28.5, 'A4', 3)]),
    'box': (76, 3, [['F3', 'A4', 'C5', 'F5'], ['D3', 'A4', 'D5', 'F5'], ['Bb2', 'Bb4', 'D5', 'F5'], ['C3', 'G4', 'C5', 'E5'], ['A2', 'A4', 'C5', 'E5'], ['D3', 'A4', 'D5', 'F5'], ['G2', 'Bb4', 'D5', 'G5'], ['C3', 'Bb4', 'C5', 'E5']],
            [(0, 'C6', 2), (2, 'A5', 1), (3, 'F5', 3), (6, 'D6', 2), (8, 'C6', 1), (9, 'G5', 3), (12, 'E5', 1), (13, 'G5', 1), (14, 'C6', 1), (15, 'A5', 3), (18, 'Bb5', 2), (20, 'A5', 1), (21, 'G5', 3)]),
}


def more_track(rng, style):
    bpm, beats, prog, melody = MORE[style]
    beat = 60 / bpm; bar = beats * beat; reps = 2 if len(prog) > 4 else 4
    L = int(SR * bar * len(prog) * reps)
    mus = np.zeros(L); drums = np.zeros(L); amb = np.zeros(L)
    for rep in range(reps):
        for ci, ch in enumerate(prog):
            n = [N(x) for x in ch]; tb = (rep * len(prog) + ci) * bar
            if style == 'piano':
                place(mus, piano(n[0], bar * 1.1, 0.2), tb); place(mus, piano(n[0] * 2, bar, 0.09), tb)
                for q, k in enumerate((1, 2, 3, 2, 1, 2, 3, 2)): place(mus, piano(n[k], beat * 2.2, 0.075), tb + q * beat / 2)
            elif style == 'night':
                for f in n[1:]: place(mus, pad(f, bar * 1.15, 0.09), tb)
                place(mus, pad(n[0], bar * 1.1, 0.13), tb)
                for q in range(4): place(mus, musicbox(n[1 + q % 3] * 4, beat * 1.6, 0.018), tb + (q + 0.5) * beat)
            elif style == 'lake':
                for q, k in enumerate((1, 2, 3, 2, 3, 2, 1, 2)): place(mus, nylon(n[k], beat * 2, 0.13), tb + q * beat / 2)
                place(mus, nylon(n[0] * 2, beat * 3, 0.16), tb); place(mus, pad(n[1], bar * 1.05, 0.035), tb)
            elif style == 'jazz':
                for at, v in ((0, 0.085), (1.67, 0.06)):
                    for k, f in enumerate(n[1:]): place(mus, epiano(f, beat * 1.3, v), tb + at * beat + k * 0.012)
                nxt = N(prog[(ci + 1) % len(prog)][0])
                for q, f in enumerate((n[0], n[0] * 1.5, n[0] * 2, nxt * 1.0595)): place(mus, bass(f, beat * 0.92, 0.26), tb + q * beat)  # walking bass
                for q in range(4):
                    place(drums, brush(rng, 0.05), tb + q * beat)
                    if q in (1, 3): place(drums, hat(rng, 0.045), tb + q * beat); place(drums, hat(rng, 0.022), tb + (q + 0.67) * beat)
            elif style == 'bossa':
                for at in ((0, 1, 2.5) if ci % 2 == 0 else (0.5, 2, 3)):
                    for k, f in enumerate(n[1:]): place(mus, nylon(f, beat * 1.1, 0.1), tb + at * beat + k * 0.006)
                for at, f in ((0, n[0]), (1.5, n[0] * 1.5), (2, n[0] * 1.5), (3.5, n[0])): place(mus, bass(f, beat * (1.4 if at in (0, 2) else 0.45), 0.26), tb + at * beat)
                for q in range(8): place(drums, shaker(rng, 0.03 if q % 2 == 0 else 0.018), tb + q * beat / 2)
                for at in ((0, 1.5, 3) if ci % 2 == 0 else (1, 2.5)): place(drums, rim(0.05), tb + at * beat)
            else:  # box: a little waltz
                place(mus, musicbox(n[0] * 2, bar, 0.12), tb)
                for q in (1, 2): place(mus, musicbox(n[1], beat, 0.05), tb + q * beat); place(mus, musicbox(n[2], beat, 0.05), tb + q * beat)
                place(mus, pad(n[0], bar * 1.1, 0.03), tb)
    voice = {'piano': piano, 'night': musicbox, 'lake': epiano, 'jazz': epiano, 'bossa': epiano, 'box': musicbox}[style]
    vel = {'piano': 0.15, 'night': 0.06, 'lake': 0.09, 'jazz': 0.12, 'bossa': 0.11, 'box': 0.14}[style]
    span = len(prog) * beats * beat * (1 if len(prog) > 4 else 2)
    for r in range(int(round(L / SR / span))):
        if style != 'night' and r % 2 and reps == 4 and style == 'lake': continue  # the lake is quiet for a while
        for pos, nm, d in melody: place(mus, voice(N(nm), max(d * beat * 1.2, 0.8), vel), r * span + pos * beat)
    if style == 'lake': amb = waves(rng, L, 6) * 0.075
    if style == 'night':
        for _ in range(int(L / SR * 0.5)): place(amb, musicbox(N(['A6', 'D6', 'F#6', 'E6'][rng.integers(4)]), 1.6, rng.uniform(0.006, 0.014)), rng.uniform(0, L / SR))
    wet = {'piano': 0.28, 'night': 0.45, 'lake': 0.3, 'jazz': 0.18, 'bossa': 0.16, 'box': 0.34}[style]
    x = reverb(mus, rng, 2.6, wet) + drums * 0.9 + amb
    x = lowpass(x, {'piano': 7000, 'night': 6000, 'lake': 6500, 'jazz': 8000, 'bossa': 9000, 'box': 9000}[style], 1500)
    # the same loudness for every track, with the loudest notes rounded off
    x = x / np.sqrt((x ** 2).mean()) * 0.095
    return 0.6 * np.tanh(x / 0.6)


# ---------- Story Mode: adventure, battle, boss, party loops + win/nap stings ----------
def marimba(f, dur, vel=0.3):
    n = int(SR * dur); t = np.arange(n) / SR
    return vel * (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * np.exp(-t * 7) * np.minimum(1, t / 0.002)


def square(f, dur, vel=0.2):
    # soft, band-limited square (odd harmonics only), chiptune-lite
    n = int(SR * dur); t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 3, 5, 7) if f * k < 9000)
    return vel * y * env(n, 0.005, 0.15, 0.55, 0.05)


def brass(f, dur, vel=0.2):
    n = int(SR * dur); t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * k * t) * (0.7 ** k) for k in range(1, 7)) * (1 - np.exp(-t * 18))
    return vel * y * env(n, 0.04, 0.4, 0.7, 0.1)


def clap(rng, vel=0.1):
    n = int(SR * 0.16); t = np.arange(n) / SR
    burst = sum(np.exp(-np.maximum(t - d, 0) * 120) * (t >= d) for d in (0, 0.01, 0.02))
    return vel * bandpass(rng.standard_normal(n), 900, 5000) * (burst + np.exp(-t * 20) * 0.5)


def shaker(rng, vel=0.03):
    n = int(SR * 0.08); t = np.arange(n) / SR
    return vel * bandpass(rng.standard_normal(n), 5000, 11000) * np.sin(np.pi * t / t[-1])


def story_track(rng, style):
    # battle, boss and party are calm on purpose: they play for a long time behind questions
    bpm = {'adventure': 100, 'battle': 84, 'boss': 80, 'party': 88}[style]
    beat = 60 / bpm; bar = 4 * beat
    prog = {
        'adventure': [['G2', 'B3', 'D4', 'G4'], ['C3', 'C4', 'E4', 'G4'], ['E2', 'B3', 'E4', 'G4'], ['D2', 'A3', 'D4', 'F#4']],
        'battle': [['C2', 'C4', 'E4', 'G4'], ['A2', 'A3', 'C4', 'E4'], ['F2', 'A3', 'C4', 'F4'], ['G2', 'B3', 'D4', 'G4']],
        'boss': [['A2', 'A3', 'C4', 'E4'], ['F2', 'A3', 'C4', 'F4'], ['D2', 'A3', 'D4', 'F4'], ['E2', 'G#3', 'B3', 'E4']],
        'party': [['F2', 'A3', 'C4', 'F4'], ['Bb2', 'Bb3', 'D4', 'F4'], ['G2', 'Bb3', 'D4', 'G4'], ['C3', 'C4', 'E4', 'G4']],
    }[style]
    hook = {
        'adventure': ['D5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'B4'],
        'battle': ['G5', 'E5', 'G5', 'C6', 'A5', 'G5', 'E5', 'D5'],
        'boss': ['E5', 'C5', 'E5', 'A5', 'G#5', 'E5', 'B4', 'E5'],
        'party': ['C5', 'F5', 'A5', 'C6', 'A5', 'G5', 'F5', 'G5'],
    }[style]
    L = int(SR * bar * len(prog) * 2)
    mus = np.zeros(L); drums = np.zeros(L)
    for rep in range(2):
        for ci, ch in enumerate(prog):
            notes = [N(x) for x in ch]; tb = (rep * len(prog) + ci) * bar
            if style == 'adventure':
                arp = notes[1:] + [notes[2] * 2]
                for q in range(8): place(mus, pluck(arp[(q * 3) % len(arp)], beat * 0.7, 0.12), tb + q * beat / 2)
                place(mus, marimba(notes[1] * 2, beat, 0.1), tb + 1.5 * beat); place(mus, marimba(notes[3] * 2, beat, 0.08), tb + 3.5 * beat)
                place(mus, bass(notes[0], beat * 1.5, 0.3), tb); place(mus, bass(notes[0] * 1.5, beat * 0.8, 0.22), tb + 2 * beat)
                for q in range(8): place(drums, shaker(rng, 0.035 if q % 2 else 0.022), tb + q * beat / 2)
                place(drums, kick(0.28), tb); place(drums, kick(0.2), tb + 2 * beat)
            else:
                # soft and steady: a warm pad, a slow marimba arpeggio, a round bass, a light shaker
                for f in notes[1:]: place(mus, pad(f, bar * 1.05, 0.07), tb)
                arp = notes[1:] + [notes[2] * 2]
                for q in range(4): place(mus, marimba(arp[q % len(arp)] * 2, beat * 1.4, 0.06), tb + q * beat)
                place(mus, bass(notes[0], beat * 2.5, 0.2), tb); place(mus, bass(notes[0] * 1.5, beat * 1.5, 0.14), tb + 2 * beat)
                for q in range(4): place(drums, shaker(rng, 0.014), tb + q * beat + beat / 2)
                if style != 'boss': place(drums, kick(0.12), tb)
        # the hook: 2 bars, played in the first and third bar of each pass
        for half in (0, 2):
            t0 = (rep * len(prog) + half) * bar
            if style == 'adventure':
                for k, nm in enumerate(hook): place(mus, pluck(N(nm), beat * 0.9, 0.13), t0 + k * beat)
            else:
                # a gentle melody: half the notes, longer and quieter (epiano)
                for k, nm in enumerate(hook[::2]): place(mus, epiano(N(nm), beat * 1.8, 0.07), t0 + k * 2 * beat)
    calm = style != 'adventure'
    x = reverb(mus, rng, 2.4 if calm else 1.6, 0.32 if calm else 0.22) + drums * 0.9
    x = lowpass(x, 5500 if calm else 9000, 1500)
    return x / np.max(np.abs(x)) * (0.45 if calm else 0.6)


def sting(rng, style):
    if style == 'win':
        bpm = 132; beat = 60 / bpm; L = int(SR * 4.2); x = np.zeros(L)
        for k, nm in enumerate(['C5', 'E5', 'G5', 'C6']): seg = brass(N(nm), beat * 0.5, 0.18); i = int(k * beat / 2 * SR); x[i:i + len(seg)] += seg
        t0 = int(2 * beat * SR)
        for nm in ['C4', 'E4', 'G4', 'C5', 'E5']: seg = brass(N(nm), 2.4, 0.12); x[t0:t0 + len(seg)] += seg[:L - t0]
        seg = clap(rng, 0.12); x[t0:t0 + len(seg)] += seg
    else:  # nap: sleepy descending lullaby with a little yawn
        L = int(SR * 3.4); x = np.zeros(L)
        for k, nm in enumerate(['G5', 'E5', 'C5', 'G4']): seg = marimba(N(nm), 1.2, 0.2); i = int(k * 0.45 * SR); x[i:i + len(seg)] += seg[:L - i]
        n = int(SR * 1.2); t = np.arange(n) / SR; f = 520 - 260 * t / t[-1]
        yawn = 0.08 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]); i = int(2.0 * SR); x[i:i + n] += yawn[:L - i]
    x = x * np.minimum(1, (len(x) - np.arange(len(x))) / (0.3 * SR))
    return x / np.max(np.abs(x)) * 0.6


STORY = ['adventure', 'battle', 'boss', 'party', 'win', 'nap']
SEEDS = {'piano': 31, 'night': 32, 'lake': 33, 'jazz': 34, 'bossa': 35, 'box': 36, 'cozy': 7, 'rain': 11, 'sunny': 5, 'adventure': 21, 'battle': 22, 'boss': 23, 'party': 24, 'win': 25, 'nap': 26}


if __name__ == '__main__':
    out_dir = os.path.join(os.path.dirname(__file__), '..', 'assets', 'music')
    for name in sys.argv[1:] or list(SPECS) + list(MORE) + STORY:
        rng = np.random.default_rng(SEEDS[name])
        x = track(rng, *SPECS[name], name) if name in SPECS else more_track(rng, name) if name in MORE else sting(rng, name) if name in ('win', 'nap') else story_track(rng, name)
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
            with wave.open(tmp.name, 'w') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp.name, '-c:a', 'libmp3lame', '-b:a', '96k', os.path.join(out_dir, f'{name}.mp3')], check=True)
        os.unlink(tmp.name)
        print(name, round(len(x) / SR, 1), 's')
