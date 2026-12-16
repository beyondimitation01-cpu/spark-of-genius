from pathlib import Path
import subprocess, tempfile

VIDEO = Path('public/video')
WORK = Path('/tmp/b5-polish')
WORK.mkdir(exist_ok=True)
# Original locally synthesized narration, timed to the eight scenes.
scenes = [
 (8, 'Every day, unseen forces shape the choices we make.'),
 (8, 'Five worlds quietly decide how we live.'),
 (14, 'At the United Nations, one room brings together one hundred and ninety-three voices. Five permanent members hold a special responsibility.'),
 (12, 'Malls are more than places to shop. They are where a city meets, works, and moves.'),
 (12, 'Every path starts with one door. Skills and opportunity can turn a first step into a future.'),
 (12, 'Power has a shape. In politics, decisions shift through debate, alliances, and change.'),
 (10, 'Beyond the five are countless organizations connecting people and countries around shared challenges.'),
 (4, 'Now you see beyond the five. Explore the story.'),
]
concat = []
for i, (duration, text) in enumerate(scenes):
    raw, fit = WORK/f'voice-{i}.wav', WORK/f'voice-fit-{i}.wav'
    subprocess.run(['espeak-ng','-v','en-us+f3','-s','148','-p','42','-a','165','-w',str(raw),text],check=True)
    # Fit narration to its scene only when needed, preserving natural pauses.
    probe = subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(raw)],text=True).strip()
    speed = min(1.25, max(1.0, float(probe)/(duration-0.35))) if duration > 4 else 1.0
    filters = f'atempo={speed:.4f},apad,atrim=duration={duration},asetpts=PTS-STARTPTS'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',str(raw),'-af',filters,'-ar','48000','-ac','2',str(fit)],check=True)
    concat.append(fit)
with (WORK/'concat.txt').open('w') as f:
    for p in concat: f.write(f"file '{p.resolve()}'\n")
voice = WORK/'voiceover.wav'
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(WORK/'concat.txt'),'-c:a','pcm_s16le',str(voice)],check=True)

vtt = '''WEBVTT\n\n00:00:00.000 --> 00:00:08.000\nEvery day, unseen forces shape the choices we make.\n\n00:00:08.000 --> 00:00:16.000\nFive worlds quietly decide how we live.\n\n00:00:16.000 --> 00:00:30.000\nAt the United Nations, one room brings together 193 voices. Five permanent members hold a special responsibility.\n\n00:00:30.000 --> 00:00:42.000\nMalls are more than places to shop. They are where a city meets, works, and moves.\n\n00:00:42.000 --> 00:00:54.000\nEvery path starts with one door. Skills and opportunity can turn a first step into a future.\n\n00:00:54.000 --> 00:01:06.000\nPower has a shape. In politics, decisions shift through debate, alliances, and change.\n\n00:01:06.000 --> 00:01:16.000\nBeyond the five are countless organizations connecting people and countries around shared challenges.\n\n00:01:16.000 --> 00:01:20.000\nNow you see beyond the five. Explore the story.\n'''
(VIDEO/'beyond-the-five.vtt').write_text(vtt)
caption = "subtitles=public/video/beyond-the-five.vtt:force_style='FontName=DejaVu Sans,FontSize=22,PrimaryColour=&H00FFFFFF,OutlineColour=&HCC07101C,BorderStyle=3,Outline=1,Shadow=0,MarginV=74,Alignment=2'"
# Mix narration clearly above the original custom instrumental and burn captions into both formats.
master = VIDEO/'beyond-the-five-16x9.mp4'
subprocess.run(['ffmpeg','-y','-i',str(master),'-i',str(voice),'-filter_complex',f'[0:v]{caption}[v];[0:a]volume=0.28[music];[1:a]volume=1.35[vo];[music][vo]amix=inputs=2:duration=first:dropout_transition=2[a]','-map','[v]','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','20','-c:a','aac','-b:a','192k','-movflags','+faststart',str(WORK/'master-captioned.mp4')],check=True)
# A bespoke center crop is avoided; scale-to-fit with cinematic bars preserves every title in the portrait cut.
subprocess.run(['ffmpeg','-y','-i',str(master),'-i',str(voice),'-filter_complex',f'[0:v]scale=1080:608:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=#050a16,{caption}[v];[0:a]volume=0.28[music];[1:a]volume=1.35[vo];[music][vo]amix=inputs=2:duration=first:dropout_transition=2[a]','-map','[v]','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','22','-c:a','aac','-b:a','160k','-movflags','+faststart',str(WORK/'vertical-captioned.mp4')],check=True)
# Create cyclic clips with the same crossfade state at both boundaries.
for name in ['un','malls','jobs','politics','organizations']:
    src=VIDEO/f'chapter-{name}.mp4'
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(src)],text=True).strip())
    fade=0.8; offset=dur-fade
    out=VIDEO/f'chapter-{name}-loop.mp4'
    vf=f'[0:v]split=3[a][b][c];[a][b]xfade=transition=fade:duration={fade}:offset={offset}[ab];[ab][c]xfade=transition=fade:duration={fade}:offset={2*offset}[abc];[abc]trim=start={offset}:duration={offset},setpts=PTS-STARTPTS,scale=960:-2,format=yuv420p[v]'
    subprocess.run(['ffmpeg','-y','-i',str(src),'-filter_complex',vf,'-map','[v]','-an','-c:v','libx264','-preset','veryfast','-crf','25','-movflags','+faststart',str(out)],check=True)
# Publish both captioned masters; leave the clean originals available as source.
for src,dst in [(WORK/'master-captioned.mp4',VIDEO/'beyond-the-five-16x9.mp4'),(WORK/'vertical-captioned.mp4',VIDEO/'beyond-the-five-9x16.mp4')]:
    dst.write_bytes(src.read_bytes())
# Re-encode captioned widescreen to a web-friendly VP9 version.
subprocess.run(['ffmpeg','-y','-i',str(VIDEO/'beyond-the-five-16x9.mp4'),'-c:v','libvpx-vp9','-crf','34','-b:v','0','-c:a','libopus','-b:a','128k','-deadline','good',str(VIDEO/'beyond-the-five-16x9.webm')],check=True)
print('Narrated captioned films and five crossfade-loop clips created.')
