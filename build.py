"""Validate the local official-photo catalogue. Optionally retrieve missing photos."""
from pathlib import Path
import argparse,json,urllib.request,shutil
ROOT=Path(__file__).resolve().parent
PUBLIC=ROOT/'public'
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--download',action='store_true',help='Retrieve missing photographs from the recorded Audi URLs')
    args=parser.parse_args()
    manifest=json.loads((ROOT/'photo-manifest.json').read_text(encoding='utf-8'))
    models=json.loads((ROOT/'models.json').read_text(encoding='utf-8'))
    total=0
    for model in models:
        entries=manifest[model['id']]
        if not entries:raise ValueError('Missing photographs: '+model['id'])
        for entry in entries:
            target=PUBLIC/entry['src'].lstrip('/')
            if not target.exists() and args.download:
                target.parent.mkdir(parents=True,exist_ok=True)
                request=urllib.request.Request(entry['url'],headers={'User-Agent':'Mozilla/5.0'})
                with urllib.request.urlopen(request,timeout=30) as response:data=response.read()
                if not data.startswith(b'\xff\xd8'):raise ValueError('Invalid JPEG')
                target.write_bytes(data)
            if not target.exists() or target.read_bytes()[:2]!=b'\xff\xd8':
                raise ValueError('Missing or invalid JPEG: '+str(target))
            total+=1
    shutil.copyfile(ROOT/'models.json',PUBLIC/'models.json')
    shutil.copyfile(ROOT/'photo-manifest.json',PUBLIC/'photo-manifest.json')
    print(f'{len(models)} modèles, {total} photographies officielles vérifiées.')
if __name__=='__main__':main()
