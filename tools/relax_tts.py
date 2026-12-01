"""Voix des méditations de l'onglet Relaxation (data/relax.json) : un MP3 par étape → R2 audio/relax/<id>_<n>_<empreinte>.mp3.
Voix posée : fr-FR-Neural2-D, débit 0,82, hauteur -2. Les pauses restent gérées par l'appli (durée réglable).
Manifeste data/relax_audio.json : {empreinte du texte (parle.empreinte = _atxHash de l'appli) : "relax/<id>_<n>_<empreinte>"}.
Incrémental : une étape n'est refaite que si son texte change.
  python3 tools/relax_tts.py [--dry-run]
"""
import base64, json, os, re, sys, html
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from parle import empreinte  # noqa: E402

MAN = ROOT / 'data' / 'relax_audio.json'


def etapes():
    d = json.loads((ROOT / 'data' / 'relax.json').read_text(encoding='utf-8'))
    for m in d.get('meditations', []):
        for i, e in enumerate(m.get('etapes', [])):
            t = (e.get('t') or '').strip()
            if t and t != '[CLOCHE]':
                yield f"{m['id']}_{i}", t


def ssml(t):
    t = html.escape(re.sub(r'[\U0001F300-\U0001FAFF☀-➿]', '', t), quote=False)
    t = t.replace('…', '<break time="700ms"/>')
    return f'<speak>{t}</speak>'


def main():
    dry = '--dry-run' in sys.argv
    man = json.loads(MAN.read_text()) if MAN.exists() else {}
    a_faire = list({empreinte(t): (k, t) for k, t in etapes() if empreinte(t) not in man}.values())
    print(len(a_faire), 'étapes à enregistrer,', sum(len(ssml(t)) for _, t in a_faire), 'caractères')
    if dry or not a_faire: return
    import boto3
    from botocore.config import Config
    gk = os.environ['GOOGLE_TTS_API_KEY'].strip()
    s3 = boto3.client('s3', endpoint_url='https://8ea67fd06083effd6f76efdefb92092f.r2.cloudflarestorage.com',
                      aws_access_key_id=os.environ['R2_ACCESS_KEY'].strip(), aws_secret_access_key=os.environ['R2_SECRET_KEY'].strip(),
                      config=Config(region_name='auto'))
    for k, t in a_faire:
        r = requests.post(f'https://texttospeech.googleapis.com/v1/text:synthesize?key={gk}', timeout=120,
                          json={'input': {'ssml': ssml(t)}, 'voice': {'languageCode': 'fr-FR', 'name': 'fr-FR-Neural2-D'},
                                'audioConfig': {'audioEncoding': 'MP3', 'speakingRate': 0.82, 'pitch': -2.0}})
        if r.status_code != 200: print('  ✗', k, r.text[:150]); continue
        s3.put_object(Bucket='pocketsage-audio', Key=f'audio/relax/{k}_{empreinte(t)}.mp3', Body=base64.b64decode(r.json()['audioContent']),
                      ContentType='audio/mpeg', CacheControl='public, max-age=31536000')
        man = {h: v for h, v in man.items() if not v.startswith(f'relax/{k}_')}
        man[empreinte(t)] = f'relax/{k}_{empreinte(t)}'; print('  ✓', k)
        MAN.write_text(json.dumps(man, ensure_ascii=False, indent=0, sort_keys=True))
    print('✅ méditations')


if __name__ == '__main__':
    main()
