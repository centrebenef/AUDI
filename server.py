"""Local Audi Studio server. Requests are stored in SQLite."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from datetime import date, datetime, timezone
import json, sqlite3, uuid, re, os
ROOT=Path(__file__).resolve().parent
PUBLIC=ROOT/'public'
DB=Path(os.environ.get('STUDIO_DB',str(ROOT/'studio.sqlite3')))
MODELS={m['id'] for m in json.loads((ROOT/'models.json').read_text(encoding='utf-8-sig'))}
def init_db():
    with sqlite3.connect(DB) as db:
        db.execute('CREATE TABLE IF NOT EXISTS requests (reference TEXT PRIMARY KEY, kind TEXT NOT NULL, payload TEXT NOT NULL, created TEXT NOT NULL)')
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(PUBLIC),**kwargs)
    def respond(self,status,data):
        body=json.dumps(data,ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def do_POST(self):
        if self.path!='/api/requests':
            return self.respond(404,{'error':'Route inconnue.'})
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=16000: raise ValueError('Taille de demande invalide.')
            data=json.loads(self.rfile.read(size))
            if not isinstance(data,dict): raise ValueError('Demande invalide.')
            kind=data.get('kind')
            name=str(data.get('name','')).strip()
            email=str(data.get('email','')).strip()
            message=str(data.get('message','')).strip()
            if kind not in ('essai','contact') or not 1<=len(name)<=120 or len(email)>254 or not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+',email) or len(message)>3000:
                raise ValueError('Vérifiez les champs du formulaire.')
            payload={'name':name,'email':email,'message':message}
            if kind=='essai':
                if data.get('model') not in MODELS: raise ValueError('Modèle invalide.')
                try: requested=date.fromisoformat(data.get('date',''))
                except (ValueError,TypeError): raise ValueError('Date invalide.')
                if requested<date.today(): raise ValueError('La date doit être à venir.')
                payload.update(model=data['model'],date=requested.isoformat())
            elif not message: raise ValueError('Le message est requis.')
            ref=uuid.uuid4().hex[:12].upper()
            with sqlite3.connect(DB) as db:
                db.execute('INSERT INTO requests VALUES (?,?,?,?)',(ref,kind,json.dumps(payload,ensure_ascii=False),datetime.now(timezone.utc).isoformat()))
            self.respond(201,{'reference':ref})
        except (ValueError,TypeError,UnicodeError) as e:
            self.respond(400,{'error':str(e)})
        except sqlite3.Error:
            self.respond(500,{'error':'Enregistrement indisponible.'})
if __name__=='__main__':
    init_db()
    port=int(os.environ.get('PORT','8000'))
    print(f'Audi Studio : http://localhost:{port}',flush=True)
    ThreadingHTTPServer(('127.0.0.1',port),Handler).serve_forever()
