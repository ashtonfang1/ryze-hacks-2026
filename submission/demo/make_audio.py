"""Build the demo narration, the music bed, the master audio and the timeline.

One source of truth for the 3-minute video: segment lengths, voice lines,
captions and the music. The recorder reads timeline.json and waits for the same
clock, so picture and voice stay together.
"""

from __future__ import annotations

import json
import math
import os
import subprocess
import sys
import time
import wave
from array import array

import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
HERE = os.path.dirname(os.path.abspath(__file__))
AUDIO_DIR = os.path.join(HERE, "audio")
VOICE = "en-US-AndrewNeural"
RATE = "-4%"
PITCH = "-2Hz"
SR = 24000

SEGMENTS = [
    {
        "id": "intro",
        "seconds": 3,
        "caption": None,
        "lines": [],
    },
    {
        "id": "setup",
        "seconds": 15,
        "caption": None,
        "lines": [
            "Most study apps are built for a student at a hundred percent.",
            "Real students open one at thirty. After school. After a shift.",
            "Then they close the tab, and the app calls it a broken streak.",
        ],
    },
    {
        "id": "pace",
        "seconds": 15,
        "caption": None,
        "lines": [
            "CogniPace asks one question first. How much energy do you have?",
            "It changes the card, the check, and the sprint. Never the idea.",
        ],
    },
    {
        "id": "today",
        "seconds": 21,
        "caption": "One real minute counts as a full day.",
        "lines": [
            "Today starts with a floor, not a dashboard.",
            "One real minute, or one check, is a complete day.",
            "The daily goal is an aim, not a debt.",
        ],
    },
    {
        "id": "breath",
        "seconds": 17,
        "caption": "The whole idea. One sentence.",
        "lines": [
            "This is the floor. One sentence, and your place stays.",
            "Unfold it when you have more in you.",
        ],
    },
    {
        "id": "card",
        "seconds": 31,
        "caption": "The drawing carries the mechanism.",
        "lines": [
            "Every preset concept has a hand-drawn idea map, so the page can say less.",
            "Glucose in, two pyruvate out, and two ATP banked. The drawing carries the mechanism.",
            "Tap a key term for plain words.",
            {"text": "And the card keeps the same exam words at every depth.", "gap": 4.0},
            {"text": "Your note stays private on this device.", "gap": 3.2},
        ],
    },
    {
        "id": "practice",
        "seconds": 25,
        "caption": None,
        "lines": [
            "At low energy, the check gives two choices, not four.",
            "A miss does not reset you. It comes back in ten minutes.",
            {"text": "A right answer moves the idea one step further out.", "gap": 6.5},
        ],
    },
    {
        "id": "counts",
        "seconds": 12,
        "caption": "One check made today count.",
        "lines": [
            "One check just made today count.",
            "The rest of the plan is extra.",
            "The review queue already knows what is due.",
        ],
    },
    {
        "id": "progress",
        "seconds": 12,
        "caption": "Evidence, not a score.",
        "lines": [
            "Progress shows floor days, your checks, and what comes back this week.",
            "No score to protect. Just evidence.",
        ],
    },
    {
        "id": "search",
        "seconds": 14,
        "caption": "Search everything with Control K.",
        "lines": [
            "Press Control K. Any concept, any page, or a word from your notes.",
            {"text": "Every result is a real link.", "gap": 2.6},
        ],
    },
    {
        "id": "close",
        "seconds": 15,
        "caption": None,
        "lines": [
            "No account. No server. It works offline.",
            "CogniPace. Study at the energy you have.",
        ],
    },
]

LEAD_IN = 0.7
GAP = 0.42
LOOP = 32.0


def tts(text: str, path: str) -> None:
    """Synthesize one line. Edge TTS drops connections now and then, so retry."""
    last = ""
    for attempt in range(4):
        result = subprocess.run(
            [
                sys.executable,
                "-m",
                "edge_tts",
                "--voice",
                VOICE,
                f"--rate={RATE}",
                f"--pitch={PITCH}",
                "--text",
                text,
                "--write-media",
                path,
            ],
            capture_output=True,
            text=True,
        )
        if result.returncode == 0 and os.path.exists(path) and os.path.getsize(path) > 0:
            return
        last = (result.stderr or "").strip().splitlines()[-1] if result.stderr else "no output"
        time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"edge-tts failed for {text!r}: {last}")


def to_wav(src: str, dst: str) -> None:
    subprocess.run(
        [FF, "-y", "-loglevel", "error", "-i", src, "-ac", "1", "-ar", str(SR), dst],
        check=True,
    )


def wav_samples(path: str) -> array:
    with wave.open(path, "rb") as handle:
        assert handle.getnframes() > 0
        data = handle.readframes(handle.getnframes())
    samples = array("h")
    samples.frombytes(data)
    return samples


def add_tone(
    buf: list[float],
    start: float,
    length: float,
    freq: float,
    amp: float,
    attack: float,
    release: float,
    detune: float = 0.0,
    harmonic: float = 0.0,
) -> None:
    """Add a soft tone into a looping buffer, wrapping the tail to the start."""
    size = len(buf)
    first = int(start * SR) % size
    count = int(length * SR)
    attack_n = max(1, int(attack * SR))
    release_n = max(1, int(release * SR))
    sustain = max(1, count - attack_n - release_n)
    roots = (freq * (1.0 - detune), freq * (1.0 + detune))
    for i in range(count):
        if i < attack_n:
            env = i / attack_n
        elif i < attack_n + sustain:
            env = 1.0
        else:
            env = max(0.0, (count - i) / release_n)
        env = env * env * (3 - 2 * env)
        t = i / SR
        wave_sum = 0.0
        for root in roots:
            angle = 2.0 * math.pi * root * t
            wave_sum += math.sin(angle)
            if harmonic:
                wave_sum += harmonic * math.sin(2.0 * angle)
        value = (wave_sum / (2.0 * len(roots))) * amp * env
        index = first + i
        if index >= size:
            index -= size
        buf[index] += value


def build_music(seconds: float) -> list[float]:
    """A calm, consonant pad. Low level by design: it sits under the voice."""
    size = int(LOOP * SR)
    loop = [0.0] * size
    chords = [
        (0.0, [130.81, 164.81, 196.00, 246.94], 65.41),   # Cmaj7
        (8.0, [110.00, 130.81, 164.81, 196.00], 55.00),   # Am7
        (16.0, [87.31, 110.00, 130.81, 164.81], 43.65),   # Fmaj7
        (24.0, [98.00, 123.47, 146.83, 164.81], 49.00),   # G6
    ]
    for start, notes, root in chords:
        add_tone(loop, start, 9.8, root, 0.055, 2.4, 2.8)
        for index, note in enumerate(notes):
            add_tone(loop, start, 9.6, note, 0.038, 2.4, 2.6, detune=0.0016)
            add_tone(loop, start, 8.4, note * 2, 0.0075, 2.8, 2.2, detune=0.0021)
        add_tone(loop, start + 4.0, 4.2, notes[-1] * 2, 0.006, 1.6, 1.4, detune=0.002)

    # Sparse plucked notes, an octave above the chord, for gentle movement.
    step = 0.8
    index = 0
    at = 0.4
    while at < LOOP:
        chord = chords[int(at // 8) % len(chords)][1]
        note = chord[index % len(chord)] * 2
        add_tone(loop, at, 1.6, note, 0.012, 0.01, 1.2, harmonic=0.25)
        index += 1
        at += step

    # Soft one-pole low pass, then tile the loop across the whole track.
    smoothed = 0.0
    for i, value in enumerate(loop):
        smoothed += (value - smoothed) * 0.36
        loop[i] = smoothed

    fade_in = 2.6
    fade_out = 4.0
    out = [0.0] * int(seconds * SR)
    for i in range(len(out)):
        t = i / SR
        gains = 1.0
        if t < fade_in:
            gains = t / fade_in
        if t > seconds - fade_out:
            gains = min(gains, max(0.0, (seconds - t) / fade_out))
        value = loop[i % size]
        # Gentle breathing, so the bed is not a flat drone.
        value *= 0.88 + 0.12 * math.sin(2.0 * math.pi * t / 11.0)
        out[i] = value * gains
    peak = max(1e-9, max(abs(value) for value in out))
    scale = 0.022 / peak
    return [value * scale for value in out]


def main() -> None:
    os.makedirs(AUDIO_DIR, exist_ok=True)

    total = sum(segment["seconds"] for segment in SEGMENTS)
    master = array("h", [0]) * (total * SR)

    timeline = []
    cursor = 0.0
    problems: list[str] = []

    for segment in SEGMENTS:
        start = cursor
        cursor += segment["seconds"]
        placed = []
        at = start + LEAD_IN
        for index, entry in enumerate(segment["lines"]):
            if isinstance(entry, dict):
                line = entry["text"]
                gap_before = entry.get("gap", GAP)
            else:
                line = entry
                gap_before = GAP
            if index > 0:
                at += gap_before
            name = f"{segment['id']}-{index}"
            mp3 = os.path.join(AUDIO_DIR, f"{name}.mp3")
            wav = os.path.join(AUDIO_DIR, f"{name}.wav")
            if not os.path.exists(wav):
                if not os.path.exists(mp3):
                    tts(line, mp3)
                to_wav(mp3, wav)
            samples = wav_samples(wav)
            seconds = len(samples) / SR
            end = at + seconds
            if end > cursor - 0.25:
                problems.append(f"{name}: line ends at {end:.2f}s, segment ends at {cursor:.2f}s")
            offset = int(at * SR)
            for i, value in enumerate(samples):
                target = offset + i
                if target >= len(master):
                    break
                mixed = master[target] + int(value * 0.92)
                master[target] = max(-32768, min(32767, mixed))
            placed.append({"text": line, "start": round(at, 2), "end": round(end, 2)})
            at = end
        timeline.append(
            {
                "id": segment["id"],
                "start": start,
                "end": cursor,
                "duration": segment["seconds"],
                "caption": segment["caption"],
                "lines": placed,
            }
        )

    music = build_music(total)
    for i, value in enumerate(music):
        master[i] = max(-32768, min(32767, master[i] + int(value * 32767)))

    with wave.open(os.path.join(HERE, "narration.wav"), "wb") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        handle.writeframes(master.tobytes())

    with open(os.path.join(HERE, "timeline.json"), "w", encoding="utf-8") as handle:
        json.dump({"total": total, "segments": timeline}, handle, indent=2)

    script = ["# CogniPace demo — voice script", "", f"Total: {total}s. Voice: {VOICE}, rate {RATE}, pitch {PITCH}.", ""]
    for segment in timeline:
        script.append(f"## {segment['id']} — {segment['start']:.0f}s to {segment['end']:.0f}s")
        if segment["caption"]:
            script.append(f"*On screen: {segment['caption']}*")
        elif segment["id"] == "intro":
            script.append("*On screen: title card — CogniPace, study at the energy you have, Ryze Hacks 2026.*")
        for line in segment["lines"]:
            script.append(f"- {line['text']}")
        script.append("")
    with open(os.path.join(HERE, "demo-script.md"), "w", encoding="utf-8") as handle:
        handle.write("\n".join(script))

    print(f"wrote narration.wav ({total}s)")
    if problems:
        print("TIMING PROBLEMS:")
        for problem in problems:
            print(" -", problem)
    else:
        print("all lines fit their segments")


if __name__ == "__main__":
    main()
