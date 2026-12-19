import subprocess
from pathlib import Path

source = Path("Recording (2).m4a")
output = Path("test_voice.wav")

if not source.exists():
    raise SystemExit("ERROR: Recording (2).m4a not found in project root.")

try:
    subprocess.run([
        "ffmpeg", "-y",
        "-i", str(source),
        "-ac", "1",
        "-ar", "16000",
        str(output)
    ], check=True)

    print("SUCCESS: WAV created:", output.resolve())

except FileNotFoundError:
    raise SystemExit("FFmpeg not found. Restart VS Code and try again.")
except subprocess.CalledProcessError:
    raise SystemExit("Audio conversion failed. Check the FFmpeg output.")
