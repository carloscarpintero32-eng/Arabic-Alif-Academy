"""
Batch-generate Sun & Moon `.wav` audio files for Alif Academy using the local
Chatterbox Multilingual V3 installation and Rania reference voice.

Usage examples (from repo root):
  # Test with just 2 clips first (1 Sun + 1 Moon) to verify pronunciation:
  py scripts/generate_sun_moon_audio.py --only sun-shams moon-qamar

  # Generate all 31 clips (1 voice lesson + 2 anchor words + 28 الـ Alphabet words):
  py scripts/generate_sun_moon_audio.py

  # Re-generate specific clips even if they already exist:
  py scripts/generate_sun_moon_audio.py --only sun-moon-3 sun-moon-12 --overwrite
"""

import argparse
import inspect
import os
import sys
from pathlib import Path

import torch
import torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_REF_AUDIO = REPO_ROOT / "voice-reference" / "Ar_F114_Rania.mp3"
DEFAULT_OUT_DIR = REPO_ROOT / "public" / "lessons"

# Each entry: (clip_id, filename, language_id, text, description)
CLIPS = [
    # Voice lesson + Tab 1 anchor words
    (
        "sun-moon",
        "sun-moon.wav",
        "en",
        (
            "In Arabic, the word the is written Al at the start of a noun. "
            "Before Moon letters, like Al-Qamar, you pronounce the L clearly. "
            "Before Sun letters, like Ash-Shams, the L goes silent and the next letter is doubled."
        ),
        "Sun & Moon Voice Lesson (English)",
    ),
    ("sun-shams", "sun-shams.wav", "ar", "الشَّمْس.", "Ash-Shams (The Sun)"),
    ("moon-qamar", "moon-qamar.wav", "ar", "الْقَمَر.", "Al-Qamar (The Moon)"),
    # 14 Moon Letters (الْـ pronounced clearly) — matching ALPHABET_DATA initial words
    ("sun-moon-1", "sun-moon-1.wav", "ar", "الْأَسَد.", "Alif - Al-Asad (The Lion)"),
    ("sun-moon-2", "sun-moon-2.wav", "ar", "الْبَطَّة.", "Ba - Al-Battah (The Duck)"),
    ("sun-moon-5", "sun-moon-5.wav", "ar", "الْجَمَل.", "Jeem - Al-Jamal (The Camel)"),
    ("sun-moon-6", "sun-moon-6.wav", "ar", "الْحَلِيب.", "Haa - Al-Haleeb (The Milk)"),
    ("sun-moon-7", "sun-moon-7.wav", "ar", "الْخَيْمَة.", "Khaa - Al-Khaymah (The Tent)"),
    ("sun-moon-18", "sun-moon-18.wav", "ar", "الْعَسَل.", "Ayn - Al-Asal (The Honey)"),
    ("sun-moon-19", "sun-moon-19.wav", "ar", "الْغَزَال.", "Ghayn - Al-Ghazal (The Gazelle)"),
    ("sun-moon-20", "sun-moon-20.wav", "ar", "الْفِيل.", "Fa - Al-Feel (The Elephant)"),
    ("sun-moon-21", "sun-moon-21.wav", "ar", "الْقَلَم.", "Qaaf - Al-Qalam (The Pen)"),
    ("sun-moon-22", "sun-moon-22.wav", "ar", "الْكِتَاب.", "Kaaf - Al-Kitaab (The Book)"),
    ("sun-moon-24", "sun-moon-24.wav", "ar", "الْمَوْز.", "Meem - Al-Mawz (The Banana)"),
    ("sun-moon-26", "sun-moon-26.wav", "ar", "الْهِلَال.", "He - Al-Hilaal (The Crescent)"),
    ("sun-moon-27", "sun-moon-27.wav", "ar", "الْوَلَد.", "Waw - Al-Walad (The Boy)"),
    ("sun-moon-28", "sun-moon-28.wav", "ar", "الْيَد.", "Ya - Al-Yad (The Hand)"),
    # 14 Sun Letters (ل silent + Shadda on next letter) — matching ALPHABET_DATA initial words
    ("sun-moon-3", "sun-moon-3.wav", "ar", "التِّمْسَاح.", "Ta - At-Timsaah (The Crocodile)"),
    ("sun-moon-4", "sun-moon-4.wav", "ar", "الثَّعْلَب.", "Tha - Ath-Thalab (The Fox)"),
    ("sun-moon-8", "sun-moon-8.wav", "ar", "الدِّيك.", "Dal - Ad-Deek (The Rooster)"),
    ("sun-moon-9", "sun-moon-9.wav", "ar", "الذِّئْب.", "Thal - Adh-Dhib (The Wolf)"),
    ("sun-moon-10", "sun-moon-10.wav", "ar", "الرُّمَّان.", "Ra - Ar-Rummaan (The Pomegranate)"),
    ("sun-moon-11", "sun-moon-11.wav", "ar", "الزَّرَافَة.", "Zay - Az-Zaraafah (The Giraffe)"),
    ("sun-moon-12", "sun-moon-12.wav", "ar", "السَّمَكَة.", "Seen - As-Samakah (The Fish)"),
    ("sun-moon-13", "sun-moon-13.wav", "ar", "الشَّمْعَة.", "Sheen - Ash-Shamah (The Candle)"),
    ("sun-moon-14", "sun-moon-14.wav", "ar", "الصَّقْر.", "Saad - As-Saqr (The Falcon)"),
    ("sun-moon-15", "sun-moon-15.wav", "ar", "الضِّفْدَع.", "Daad - Ad-Difda (The Frog)"),
    ("sun-moon-16", "sun-moon-16.wav", "ar", "الطَّيَّارَة.", "Taa - At-Tayyaarah (The Plane)"),
    ("sun-moon-17", "sun-moon-17.wav", "ar", "الظَّرْف.", "Zaa - Az-Zarf (The Envelope)"),
    ("sun-moon-23", "sun-moon-23.wav", "ar", "اللَّيْمُون.", "Laam - Al-Laymoon (The Lemon)"),
    ("sun-moon-25", "sun-moon-25.wav", "ar", "النَّحْلَة.", "Noon - An-Nahlah (The Bee)"),
]


def trim_single_word_tail(wav: torch.Tensor, sr: int) -> torch.Tensor:
    """Trim leading silence and any hallucinated noise occurring after a pause."""
    mono = wav[0] if wav.ndim == 2 else wav
    win = max(1, int(sr * 0.02))  # 20ms frames
    n_frames = mono.numel() // win
    if n_frames < 5:
        return wav

    frames = mono[: n_frames * win].view(n_frames, win)
    rms = torch.sqrt(torch.mean(frames * frames, dim=1))
    peak = float(rms.max().item())
    if peak <= 1e-5:
        return wav

    active = rms > max(0.015, peak * 0.08)
    active_idx = torch.nonzero(active, as_tuple=False).flatten()
    if active_idx.numel() == 0:
        return wav

    start_frame = max(0, int(active_idx[0].item()) - 2)

    # For single-word clips, stop right after the first spoken utterance if followed by >= 220ms of silence
    silence_run = 0
    end_frame = int(active_idx[-1].item())
    for f in range(int(active_idx[0].item()), n_frames):
        if active[f]:
            silence_run = 0
            end_frame = f
        else:
            silence_run += 1
            if silence_run >= 11:  # 220ms pause after word finished
                break

    start_sample = start_frame * win
    end_sample = min(mono.numel(), (end_frame + 4) * win)  # 80ms natural tail
    trimmed = wav[..., start_sample:end_sample].clone()

    # Smooth 20ms fade-out to prevent any end click
    fade_len = min(int(sr * 0.02), trimmed.shape[-1])
    if fade_len > 1:
        fade = torch.linspace(1.0, 0.0, fade_len, device=trimmed.device, dtype=trimmed.dtype)
        trimmed[..., -fade_len:] *= fade

    return trimmed


def load_model(device: str) -> ChatterboxMultilingualTTS:
    fp_params = inspect.signature(ChatterboxMultilingualTTS.from_pretrained).parameters
    fp_kwargs = {"device": device}
    if "t3_model" in fp_params:
        fp_kwargs["t3_model"] = "v3"
    print(f"Loading ChatterboxMultilingualTTS on {device} ({fp_kwargs})...")
    return ChatterboxMultilingualTTS.from_pretrained(**fp_kwargs)


def main() -> int:
    parser = argparse.ArgumentParser(description="Batch-generate Sun & Moon audio via local Chatterbox AI.")
    parser.add_argument("--only", nargs="+", help="Generate only specific clip IDs (e.g. sun-shams moon-qamar sun-moon-3)")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing .wav files")
    parser.add_argument("--ref", type=Path, default=DEFAULT_REF_AUDIO, help="Reference voice audio file")
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR, help="Output directory for .wav files")
    parser.add_argument("--exaggeration", type=float, default=0.4)
    parser.add_argument("--cfg-weight", type=float, default=0.35)
    parser.add_argument("--temperature", type=float, default=0.65)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    if not args.ref.exists():
        print(f"ERROR: Reference voice file not found: {args.ref}", file=sys.stderr)
        return 1

    args.out_dir.mkdir(parents=True, exist_ok=True)

    selected = CLIPS
    if args.only:
        wanted = set(args.only)
        selected = [c for c in CLIPS if c[0] in wanted]
        missing = wanted - {c[0] for c in selected}
        if missing:
            print(f"WARNING: Unknown clip IDs ignored: {sorted(missing)}")
        if not selected:
            print("No matching clips to generate.")
            return 1

    to_generate = []
    for clip in selected:
        out_path = args.out_dir / clip[1]
        if out_path.exists() and not args.overwrite:
            print(f"[SKIP] {clip[1]} already exists (use --overwrite to regenerate)")
        else:
            to_generate.append(clip)

    if not to_generate:
        print("All requested clips already exist.")
        return 0

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = load_model(device)
    sig = inspect.signature(model.generate).parameters

    for idx, (clip_id, filename, lang_id, text, desc) in enumerate(to_generate, start=1):
        out_path = args.out_dir / filename
        print(f"[{idx}/{len(to_generate)}] Generating {filename} ({lang_id}) — {desc} ...")

        if args.seed >= 0:
            torch.manual_seed(args.seed)
            if torch.cuda.is_available():
                torch.cuda.manual_seed_all(args.seed)

        kwargs = {
            "language_id": lang_id,
            "audio_prompt_path": str(args.ref),
            "exaggeration": args.exaggeration,
            "cfg_weight": args.cfg_weight,
        }
        if "temperature" in sig:
            kwargs["temperature"] = args.temperature

        wav = model.generate(text, **kwargs)
        if lang_id == "ar":
            wav = trim_single_word_tail(wav, model.sr)
        ta.save(str(out_path), wav, model.sr, encoding="PCM_S", bits_per_sample=16)
        dur = wav.shape[-1] / model.sr
        print(f"    -> Saved {out_path} ({os.path.getsize(out_path):,} bytes, {dur:.2f}s, 16-bit PCM)")

    print("Done!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
