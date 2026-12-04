"""Essai d'écoute : phrase mixte en 2 versions → essais/*.mp3
  A = morceaux assemblés (une voix par langue, méthode actuelle)
  B = une seule voix (celle de la phrase), le mot cité marqué <lang> en SSML"""
import base64, html, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import maths_tts as M
from langue_texte import segments
import requests

PHRASES = [("Quel animal fait « woof » ? Réponds en anglais.", 'en'), ("Que veut dire 'cake' ?", 'en'),
           ("How do you say 'montagne' in English?", 'en'), ("¿Cómo se dice 'chat' en español?", 'es'),
           ("Que signifie 'llueve' en français ?", 'es')]
LC = {'fr': 'fr-FR', 'en': 'en-GB', 'es': 'es-ES'}
out = ROOT / 'essais'; out.mkdir(exist_ok=True)
for i, (t, etr) in enumerate(PHRASES, 1):
    segs = segments(t, etr)
    print(i, segs)
    M.tts_segments(segs, out / f'{i}A_morceaux.mp3', out)
    base = max(segs, key=lambda s: len(s[0]))[1]  # langue de la phrase
    ssml = '<speak>' + ''.join(html.escape(x, quote=False) if l == base else f'<lang xml:lang="{LC[l]}">{html.escape(x.strip(), quote=False)}</lang>'
                               for x, l in segs) + '</speak>'
    lc, name = M.VOIX[base]
    r = requests.post(f'https://texttospeech.googleapis.com/v1/text:synthesize?key={M.GOOGLE_KEY}', timeout=60,
                      json={'input': {'ssml': ssml}, 'voice': {'languageCode': lc, 'name': name}, 'audioConfig': {'audioEncoding': 'MP3', 'speakingRate': 0.85}})
    print('  B', r.status_code, ssml)
    if r.status_code == 200: (out / f'{i}B_une_voix.mp3').write_bytes(base64.b64decode(r.json()['audioContent']))
for f in out.glob('_seg*'): f.unlink()
