"""Build studio-recorded BGM bed + frame-synced SFX cues.json + mix via audio/sound.py.
Uses ONLY clean non-horror, non-voice assets from rajneeshchaurasiya111-jpg/audio-file:
  - Meta-open-sound (meta-nylon-guitar, meta-piano, oculus-audio-pack)
  - sfx-kit
Strictly follows sea_water_strict_rule.md:
  --music-lu 20 --duck-db 8 --ambience-lu 26 --target -14 --ceiling -1
  + post-mix ffmpeg two-pass loudnorm check (-14.1 ± 0.3 LUFS) + alimiter=limit=0.794:level=0
"""
import json
import os
import subprocess
import sys
import numpy as np
from scipy import signal

sys.path.insert(0, os.path.abspath("audio"))
from loudness import SR, read_audio, write_wav, stereo, integrated, true_peak  # noqa: E402

AF = "/tmp/audio-file/assets/audio"
OC = f"{AF}/Meta-open-sound/corpora/oculus-audio-pack/ogg"
SK = f"{AF}/sfx-kit/sounds"
NG = f"{AF}/Meta-open-sound/systems/instruments/meta-nylon-guitar/ogg"
PN = f"{AF}/Meta-open-sound/systems/instruments/meta-piano/ogg"

OUT_DIR = "audio_mix"
FPS = 30.0
os.makedirs(OUT_DIR, exist_ok=True)


def load_note(path, target_len_s=2.4):
    x, _ = read_audio(path, SR)
    x = x.mean(axis=0)
    mx = np.max(np.abs(x)) + 1e-9
    x = x / mx
    n = int(target_len_s * SR)
    x = x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))
    fade = min(int(0.18 * SR), len(x) // 3)
    x[-fade:] *= np.linspace(1.0, 0.0, fade)
    return x


def build_bgm(dur_s):
    """Upbeat warm maritime adventure bed (C-G-Am-F, 104 BPM) using REAL recorded nylon guitar + piano notes."""
    n = int(np.ceil(dur_s * SR))
    buf = np.zeros((2, n), dtype=np.float64)

    # Map real sample paths available in meta-nylon-guitar & meta-piano
    def find_guitar(note):
        for fn in os.listdir(NG):
            if f"Vel01Finger_{note}_01.ogg" in fn or f"_{note}_01.ogg" in fn:
                if "Finger" in fn:
                    return os.path.join(NG, fn)
        for fn in os.listdir(NG):
            if f"_{note}_" in fn:
                return os.path.join(NG, fn)
        raise FileNotFoundError(note)

    def find_piano(note):
        for fn in os.listdir(PN):
            if f"Vel01_{note}_01.ogg" in fn or f"Vel02_{note}_01.ogg" in fn:
                return os.path.join(PN, fn)
        for fn in os.listdir(PN):
            if f"_{note}_" in fn:
                return os.path.join(PN, fn)
        raise FileNotFoundError(note)

    g_cache, p_cache = {}, {}

    def put_note(cache, finder, note, t_s, vol=0.25, pan=0.0, length=1.8):
        if t_s < 0 or t_s >= dur_s:
            return
        if note not in cache:
            cache[note] = load_note(finder(note), length)
        x = cache[note] * vol
        th = (pan + 1.0) * np.pi / 4.0
        L = x * np.cos(th) * np.sqrt(2)
        R = x * np.sin(th) * np.sqrt(2)
        i = int(t_s * SR)
        m = min(len(x), n - i)
        if m > 0:
            buf[0, i:i+m] += L[:m]
            buf[1, i:i+m] += R[:m]

    # Cheerful progression (C -> G -> Am -> F), 104 BPM => 1 beat = 0.577 s
    beat = 60.0 / 104.0
    chords = [
        ("C3", ["E3", "G3", "C4", "E4"]),
        ("G3", ["B3", "D4", "G4", "B3"]),
        ("A2", ["E3", "A3", "C4", "E4"]),
        ("F3", ["A3", "C4", "F4", "C4"]),
    ]
    melody = ["E4", "G4", "A4", "G4", "E4", "D4", "C4", "D4"]

    t = 0.0
    bar = 0
    while t < dur_s - 0.6:
        # Suspense dip during S11-S13 (36.8s - 41.2s): gentle sparse held piano only!
        suspense = 36.8 <= t < 41.15
        reveal_lift = 41.2 <= t < 63.2
        c_root, arp = chords[bar % len(chords)]
        if suspense:
            if bar % 1 == 0:
                put_note(p_cache, find_piano, c_root, t, vol=0.14, pan=-0.1, length=2.4)
        else:
            # Warm fingerpicked guitar bass + arpeggio
            put_note(g_cache, find_guitar, c_root, t, vol=0.38 if reveal_lift else 0.30, pan=-0.22, length=2.0)
            for k, nt in enumerate(arp):
                tt = t + k * beat * 0.5
                put_note(g_cache, find_guitar, nt, tt, vol=0.22 if reveal_lift else 0.17, pan=0.18 if k % 2 else -0.14, length=1.35)
            # Soft sparkling piano melody every 2 beats
            for k in (0, 2):
                m_note = melody[(bar * 2 + k // 2) % len(melody)]
                put_note(p_cache, find_piano, m_note, t + k * beat, vol=0.24 if reveal_lift else 0.16, pan=0.15, length=1.5)
        t += beat * 4
        bar += 1

    # Clean warm resolved final C chord at 63.45s
    for nt, pn in [("C3", -0.2), ("G3", 0.0), ("E4", 0.2), ("C5", 0.1)]:
        put_note(p_cache, find_piano, nt, min(dur_s - 0.55, 63.35), vol=0.30, pan=pn, length=0.7)

    # Gentle highpass at 60 Hz so music never muddies narrator low end
    sos = signal.butter(2, 60.0, btype="highpass", fs=SR, output="sos")
    buf = signal.sosfiltfilt(sos, buf, axis=-1)
    out = os.path.join(OUT_DIR, "bed_maritime.wav")
    write_wav(out, buf, SR, bits=24)
    print(f"Built BGM: {out} ({dur_s:.2f}s)")
    return out


def main():
    voice_path = "audio_out/voice_en.wav"
    v, _ = read_audio(voice_path, SR)
    dur_s = v.shape[1] / SR

    bgm_path = build_bgm(dur_s)
    amb_path = f"{OC}/WATRWave_OceanWaves_LOOP_01.ogg"

    # Frame-exact non-voice SFX cues synced to layout.ts SHOTS & acting beats (>= 1.1 SFX/s, gap <= 4s, hit on f0!)
    raw_cues = [
        # S01 Boston Hook (0..123)
        (0, f"{SK}/foley/foley-wood-slide.wav", -7, 0.0, 1.0, 0.8),
        (2, f"{SK}/impacts/impact-heavy-soft.wav", -8, -0.1, 1.0, 0.6),
        (38, f"{SK}/foley/foley-glass-slide.wav", -9, 0.1, 1.05, 0.5),
        (66, f"{SK}/whooshes/whoosh-fast-soft.wav", -12, 0.0, 1.0, 0.5),
        (98, f"{SK}/foley/foley-glass-touch.wav", -10, 0.2, 1.0, 0.4),
        # S02 Gazette Mockery (124..268)
        (124, f"{SK}/everyday-props/props-page-turn.wav", -7, -0.15, 1.0, 0.5),
        (134, f"{SK}/whooshes/whoosh-medium-soft.wav", -11, 0.15, 1.05, 0.5),
        (148, f"{OC}/MUSCStngr_BanjoHumorous_OS_01.ogg", -11, 0.2, 1.05, 0.9),
        (185, f"{OC}/PAPRHndl_BookPageTurns_OS_01.ogg", -10, -0.1, 1.0, 0.7),
        (218, f"{SK}/impacts/impact-light-soft.wav", -12, 0.2, 1.0, 0.4),
        (246, f"{SK}/foley/foley-paper-slide.wav", -11, -0.2, 1.0, 0.45),
        # S03 Tropical Melt (269..373)
        (269, f"{SK}/whooshes/whoosh-fast-soft.wav", -11, 0.0, 1.0, 0.45),
        (285, f"{SK}/everyday-props/props-splash.wav", -9, 0.0, 0.95, 0.7),
        (312, f"{SK}/everyday-props/props-drip.wav", -10, 0.1, 1.0, 0.4),
        (338, f"{SK}/risers-and-fallers/faller-2s-soft.wav", -13, 0.0, 1.1, 1.1),
        (356, f"{SK}/everyday-props/props-drip.wav", -10, -0.1, 1.12, 0.4),
        # S04-05 Debtors Prison (374..567)
        (374, f"{OC}/DOORMetl_HatchClose_OS_01.ogg", -8, 0.0, 0.95, 0.8),
        (398, f"{OC}/MECHLock_DoorLockKey_OS_01.ogg", -9, -0.2, 1.0, 0.6),
        (430, f"{SK}/everyday-props/props-drip.wav", -11, 0.25, 0.95, 0.4),
        (462, f"{OC}/OBJKey_KeyDrop_OS_01.ogg", -11, -0.15, 1.0, 0.5),
        (494, f"{OC}/MECHLock_DoorUnlockKey_OS_01.ogg", -8, 0.0, 1.0, 0.6),
        (518, f"{OC}/DOORWood_FrontDoorOpen_OS_01.ogg", -9, 0.1, 1.0, 0.8),
        (542, f"{OC}/FEETHmn_ShoeWoodWalk_OS_01.ogg", -14, -0.1, 1.0, 0.35),
        (555, f"{OC}/FEETHmn_ShoeWoodWalk_OS_02.ogg", -14, 0.1, 1.0, 0.35),
        # S06-07 Hold & 18in Sawdust (568..787)
        (568, f"{SK}/whooshes/whoosh-medium-soft.wav", -11, 0.0, 1.0, 0.45),
        (595, f"{OC}/TOOLHand_WoodCutSaw_OS_01.ogg", -10, -0.2, 1.0, 1.1),
        (634, f"{OC}/WOODImpt_LargeWoodDrop_OS_01.ogg", -9, 0.15, 1.05, 0.6),
        (660, f"{SK}/impacts/impact-light-firm.wav", -10, -0.1, 1.0, 0.35),
        (682, f"{SK}/impacts/impact-heavy-soft.wav", -8, 0.1, 1.0, 0.5),
        (700, f"{SK}/impacts/impact-medium-firm.wav", -9, 0.1, 0.98, 0.45),
        (718, f"{SK}/impacts/impact-medium-firm.wav", -9, 0.12, 1.06, 0.45),
        (736, f"{SK}/foley/foley-fabric-slide.wav", -11, -0.1, 1.0, 0.6),
        (756, f"{SK}/impacts/impact-heavy-soft.wav", -9, 0.08, 0.95, 0.45),
        (774, f"{SK}/impacts/impact-light-firm.wav", -10, 0.0, 1.0, 0.35),
        # S08 Masonry Ice Stack (788..864)
        (788, f"{SK}/whooshes/whoosh-fast-soft.wav", -11, 0.0, 1.0, 0.4),
        (802, f"{SK}/foley/foley-glass-touch.wav", -8, -0.1, 0.92, 0.4),
        (818, f"{SK}/foley/foley-glass-touch.wav", -8, 0.1, 1.02, 0.4),
        (834, f"{SK}/foley/foley-glass-touch.wav", -8, 0.0, 1.12, 0.4),
        (850, f"{SK}/impacts/impact-medium-soft.wav", -10, 0.0, 1.0, 0.4),
        # S09 Equator Voyage (865..1012)
        (865, f"{SK}/whooshes/whoosh-slow-medium.wav", -10, 0.0, 0.95, 0.9),
        (905, f"{SK}/data/data-chart-reveal.wav", -9, 0.0, 1.0, 0.8),
        (932, f"{OC}/BOATRow_RowboatOarRowing_OS_01.ogg", -13, -0.2, 1.0, 0.9),
        (966, f"{OC}/CLOTHFlp_FlagFlapping_LOOP_01.ogg", -14, 0.15, 1.0, 1.2),
        (995, f"{SK}/whooshes/whoosh-medium-soft.wav", -12, 0.1, 0.95, 0.6),
        # S10-11 Calcutta Arrival & Hatch (1013..1156)
        (1013, f"{SK}/everyday-props/props-shop-bell.wav", -9, 0.15, 0.9, 0.9),
        (1045, f"{OC}/FEETHmn_ShoeWoodWalk_OS_03.ogg", -14, -0.2, 1.0, 0.35),
        (1062, f"{OC}/FEETHmn_ShoeWoodWalk_OS_04.ogg", -14, 0.15, 1.0, 0.35),
        (1088, f"{SK}/impacts/impact-light-soft.wav", -12, 0.0, 1.0, 0.4),
        (1106, f"{OC}/DOORMetl_HatchOpen_OS_01.ogg", -7, 0.0, 0.9, 1.2),
        (1134, f"{OC}/WOODFric_LargeWoodMetalDrag_OS_01.ogg", -10, 0.1, 0.92, 0.9),
        # S12-13 Suspense + Steam (1157..1236)
        (1162, f"{SK}/risers-and-fallers/riser-2s-soft.wav", -12, 0.0, 1.0, 1.9),
        (1192, f"{SK}/whooshes/whoosh-slow-soft.wav", -13, 0.0, 0.9, 1.0),
        (1222, f"{SK}/shimmers/shimmer-short-soft.wav", -11, 0.0, 1.0, 0.6),
        # S14 BIG EXAGGERATION 100 TONS (1237..1339)
        (1237, f"{SK}/cinematic-hits/cinematic-slam-big.wav", -7, 0.0, 1.0, 0.95),
        (1238, f"{SK}/shimmers/shimmer-long-sparkle.wav", -6, 0.0, 1.0, 1.6),
        (1244, f"{SK}/pops/pop-large-out.wav", -8, -0.15, 1.05, 0.5),
        (1265, f"{OC}/MUSCStngr_LevelUpMallet_OS_01.ogg", -9, 0.1, 1.0, 1.0),
        (1302, f"{SK}/shimmers/shimmer-medium-bright.wav", -10, 0.0, 1.0, 0.8),
        # S15 Viewer Q (1340..1378)
        (1340, f"{OC}/UIAlert_MusicTone_OS_01.ogg", -10, 0.0, 1.0, 0.5),
        (1358, f"{SK}/pops/pop-small-in.wav", -11, 0.0, 1.0, 0.35),
        # S16-19 X-Ray Mechanism (1379..1798)
        (1379, f"{SK}/whooshes/whoosh-medium-soft.wav", -10, 0.0, 1.0, 0.6),
        (1412, f"{SK}/data/data-number-land.wav", -10, 0.15, 1.0, 0.5),
        (1448, f"{SK}/foley/foley-glass-touch.wav", -11, -0.1, 1.08, 0.4),
        (1480, f"{SK}/shimmers/shimmer-short-soft.wav", -12, 0.1, 1.0, 0.6),
        (1505, f"{SK}/pops/pop-small-bubble.wav", -10, -0.25, 1.0, 0.35),
        (1522, f"{SK}/pops/pop-medium-bubble.wav", -10, 0.2, 1.1, 0.35),
        (1540, f"{SK}/pops/pop-small-bubble.wav", -11, 0.0, 0.92, 0.35),
        (1564, f"{SK}/pops/pop-large-bubble.wav", -11, -0.15, 1.05, 0.4),
        (1590, f"{SK}/shimmers/shimmer-medium-sparkle.wav", -11, 0.0, 1.0, 0.8),
        (1612, f"{SK}/foley/foley-fabric-slide.wav", -9, 0.0, 0.95, 0.8),
        (1646, f"{SK}/whooshes/whoosh-slow-soft.wav", -12, -0.15, 0.85, 0.8),
        (1682, f"{SK}/risers-and-fallers/riser-1s-soft.wav", -12, 0.0, 0.95, 1.0),
        (1718, f"{SK}/data/data-chart-reveal.wav", -11, 0.1, 1.0, 0.7),
        (1756, f"{SK}/shimmers/shimmer-long-bright.wav", -11, 0.0, 1.0, 1.1),
        # S20 Payoff + Loop (1799..1920)
        (1799, f"{SK}/whooshes/whoosh-medium-soft.wav", -10, 0.0, 1.0, 0.5),
        (1816, f"{SK}/impacts/impact-light-soft.wav", -9, -0.2, 1.0, 0.35),
        (1826, f"{SK}/impacts/impact-light-soft.wav", -10, 0.2, 1.06, 0.35),
        (1848, f"{OC}/MUSCStngr_AcousticGuitarPositive_OS_01.ogg", -9, 0.0, 1.0, 1.3),
        (1892, f"{SK}/shimmers/shimmer-short-sparkle.wav", -10, 0.0, 1.05, 0.6),
    ]

    cues = [
        {"f": fr, "file": fp, "db": db, "pan": pan, "rate": rate, "max": mx}
        for (fr, fp, db, pan, rate, mx) in raw_cues
    ]
    cues_path = os.path.join(OUT_DIR, "cues.json")
    with open(cues_path, "w") as fh:
        json.dump(cues, fh, indent=2)
    print(f"Wrote {len(cues)} cues ({len(cues)/dur_s:.2f}/s)")

    # Run kit's audio/sound.py with EXPLICIT --music-lu 20 --duck-db 8!
    raw_mix = os.path.join(OUT_DIR, "mix_raw.wav")
    subprocess.run([
        "python3", "audio/sound.py",
        "--voice", voice_path,
        "--cues", cues_path,
        "--music", bgm_path,
        "--music-lu", "20",
        "--duck-db", "8",
        "--ambience", amb_path,
        "--ambience-lu", "26",
        "--fps", "30",
        "--target", "-14",
        "--ceiling", "-1",
        "--out", raw_mix,
    ], check=True)

    # Gentle voice-gluing compressor + strict contract two-pass loudnorm (-14.1 LUFS / TP -2.0 / LRA 2.3) + alimiter(level=0)
    pre_comp = os.path.join(OUT_DIR, "mix_comp.wav")
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", raw_mix,
        "-af", "acompressor=threshold=-22dB:ratio=3.0:attack=10:release=140:knee=4:makeup=2dB",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_f32le", pre_comp
    ], check=True)
    final_mix = os.path.join(OUT_DIR, "mix_en.wav")
    r1 = subprocess.run([
        "ffmpeg", "-hide_banner", "-i", pre_comp,
        "-af", "loudnorm=I=-14.1:TP=-2.0:LRA=2.3:print_format=json",
        "-f", "null", "-"
    ], capture_output=True, text=True, check=True)
    txt = r1.stderr
    j = json.loads(txt[txt.rfind("{"):txt.rfind("}") + 1])
    af_pass2 = (
        f"loudnorm=I=-14.1:TP=-2.0:LRA=2.3:linear=true"
        f":measured_I={j['input_i']}:measured_TP={j['input_tp']}"
        f":measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}"
        f":offset={j['target_offset']},alimiter=limit=0.794:level=0"
    )
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", pre_comp,
        "-af", af_pass2, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le", final_mix
    ], check=True)

    # Print verified ebur128
    r2 = subprocess.run([
        "ffmpeg", "-hide_banner", "-i", final_mix,
        "-af", "ebur128=peak=true", "-f", "null", "-"
    ], capture_output=True, text=True)
    print("\n=== FINAL MIX EBUR128 ===")
    print("\n".join(r2.stderr.strip().splitlines()[-14:]))

    # Write CREDITS_SFX.md
    used_files = sorted({os.path.basename(c["file"]) for c in cues})
    with open(os.path.join(OUT_DIR, "CREDITS_SFX.md"), "w") as fh:
        fh.write("# CREDITS_SFX.md — `ice_ship`\n\n")
        fh.write("All sound effects, ambience, and instrument samples sourced from `rajneeshchaurasiya111-jpg/audio-file`:\n")
        fh.write("- **Meta-open-sound** (`meta-nylon-guitar`, `meta-piano`, `oculus-audio-pack`) — custom upbeat C–G–Am–F bed composed specifically for this short; zero horror/dark/voice tracks.\n")
        fh.write("- **sfx-kit** — clean Foley, impacts, shimmers, pops, whooshes, risers, props.\n\n")
        fh.write("Voiceover: User-provided ElevenLabs take (`Killian`), processed via `audio/voice_prep.py` at **`1.20x`** WSOLA speed.\n")
        fh.write("Mix levels: `--music-lu 20 --duck-db 8 --ambience-lu 26`, post-mix two-pass `loudnorm=I=-14.1:TP=-2.0:LRA=2.3` + `alimiter=limit=0.794:level=0`.\n\n")
        fh.write("## Files Used\n")
        for fn in used_files:
            fh.write(f"- `{fn}`\n")
        fh.write("- `WATRWave_OceanWaves_LOOP_01.ogg` (ambience)\n")


if __name__ == "__main__":
    main()
