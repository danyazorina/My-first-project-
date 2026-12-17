"""
Create a 30-second vertical medical-horror explainer about fatal familial insomnia.
Run: python video.py
Output: fatal_familial_insomnia.mp4
All visuals and the eerie ambient soundtrack are generated locally.
"""
import math
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import imageio.v2 as imageio

W, H, FPS, DURATION = 720, 1280, 24, 30
OUT = "fatal_familial_insomnia.mp4"
random.seed(7)

SCENES = [
    (0, 5, "WHAT IF\nSLEEP NEVER CAME?", "A rare disease can disrupt the brain's sleep-wake system."),
    (5, 11, "FATAL FAMILIAL\nINSOMNIA", "A very rare inherited prion disease."),
    (11, 18, "THE THALAMUS", "This brain region helps regulate the sleep-wake cycle."),
    (18, 25, "WHEN THE BODY\nLOSES ITS RHYTHM", "Sleep disturbance, cognitive changes and problems with balance may occur."),
    (25, 30, "A REAL DISEASE.\nA SOBERING STORY.", "This video is educational, not a diagnosis.")
]

def font(size):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"]:
        try:
            return ImageFont.truetype(p, size)
        except OSError:
            pass
    return ImageFont.load_default()

TITLE = font(54)
BODY = font(27)
SMALL = font(17)

def draw_brain(draw, t):
    # Stylized, non-anatomical brain-like outline made from pulsing loops.
    cx, cy = W // 2, 475
    pulse = 1 + 0.035 * math.sin(t * 3.2)
    for k in range(5):
        rx = (125 + k * 13) * pulse
        ry = (90 + k * 9) * pulse
        bbox = [cx-rx, cy-ry, cx+rx, cy+ry]
        draw.arc(bbox, start=15 + k*12 + t*18, end=340 + k*8 + t*18,
                 fill=(125 + k*18, 18, 28), width=3)
    for i in range(18):
        a = i * math.tau / 18 + t * 0.45
        x = cx + math.cos(a) * (115 + 12*math.sin(t+i))
        y = cy + math.sin(a) * (78 + 8*math.cos(t*1.3+i))
        r = 3 + 2 * (1 + math.sin(t*4+i))
        draw.ellipse((x-r, y-r, x+r, y+r), fill=(210, 38, 48))

def wrap_lines(draw, text, f, max_width):
    words, lines, line = text.split(), [], ""
    for word in words:
        test = (line + " " + word).strip()
        if draw.textbbox((0,0), test, font=f)[2] <= max_width:
            line = test
        else:
            lines.append(line); line = word
    if line: lines.append(line)
    return lines

def frame(t):
    img = Image.new("RGB", (W,H), (5,5,10))
    pix = img.load()
    # Subtle animated red haze.
    for y in range(H):
        for x in range(0, W, 8):
            glow = max(0, 1 - math.sqrt(((x-W/2)/420)**2 + ((y-470)/600)**2))
            v = int(13 * glow * (0.5 + 0.5*math.sin(t*1.4)))
            for xx in range(x, min(x+8,W)):
                pix[xx,y] = (5+v, 3, 8+v//3)
    d = ImageDraw.Draw(img)
    draw_brain(d, t)
    scene = next(s for s in SCENES if s[0] <= t < s[1])
    start, end, heading, caption = scene
    alpha = min(1, (t-start)/0.7, (end-t)/0.5)
    if alpha < 0: alpha = 0
    y0 = 770
    for j, line in enumerate(heading.split("\n")):
        box = d.textbbox((0,0), line, font=TITLE)
        d.text(((W-(box[2]-box[0]))/2, y0+j*67), line, font=TITLE,
               fill=(int(235*alpha), int(220*alpha), int(220*alpha)))
    lines = wrap_lines(d, caption, BODY, 590)
    for j, line in enumerate(lines):
        box = d.textbbox((0,0), line, font=BODY)
        d.text(((W-(box[2]-box[0]))/2, 930+j*39), line, font=BODY, fill=(185,175,180))
    d.text((32, 1215), "MEDICAL HORROR • EDUCATIONAL", font=SMALL, fill=(125,95,105))
    d.text((W-190, 1215), "FFI / 01", font=SMALL, fill=(125,95,105))
    # Film grain / occasional scanline.
    if int(t*FPS) % 9 == 0:
        d.line((0, int((t*173)%H), W, int((t*173)%H)), fill=(65,20,28), width=2)
    return np.asarray(img)

def soundtrack():
    n = int(DURATION * FPS)
    audio = np.zeros((n*2000, 2), dtype=np.float32)
    sr = 48000
    for i in range(len(audio)):
        t = i / sr
        fade = min(1, t/2, (DURATION-t)/2)
        drone = (0.11*math.sin(2*math.pi*55*t) +
                 0.055*math.sin(2*math.pi*56.7*t) +
                 0.025*math.sin(2*math.pi*(110+2*math.sin(t*.3))*t))
        pulse = 0.035 * math.sin(2*math.pi*0.22*t) * math.sin(2*math.pi*38*t)
        v = (drone + pulse) * max(0,fade)
        audio[i,0] = v
        audio[i,1] = v * 0.94
    return audio

def main():
    writer = imageio.get_writer(OUT, fps=FPS, codec="libx264", quality=8,
                                macro_block_size=16, audio_codec="aac")
    try:
        for i in range(DURATION*FPS):
            writer.append_data(frame(i/FPS))
    finally:
        writer.close()
    # Add the generated eerie ambient soundtrack using ffmpeg.
    import subprocess, tempfile, os
    wav = "ambient.wav"
    import wave
    samples = soundtrack()
    pcm = np.clip(samples, -1, 1)
    with wave.open(wav, "wb") as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(48000)
        f.writeframes((pcm*32767).astype("<i2").tobytes())
    temp = "with_audio.mp4"
    subprocess.run(["ffmpeg","-y","-i",OUT,"-i",wav,"-c:v","copy",
                    "-c:a","aac","-shortest",temp], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.replace(temp, OUT)
    os.remove(wav)
    print(f"Created {OUT}")

if __name__ == "__main__":
    main()
