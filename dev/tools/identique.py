# Vérifie qu'une optimisation ne change RIEN à l'écran : même parcours joué sur deux copies du code (avant / après),
# puis comparaison du contenu de la page (HTML) et des captures, à 1440, 820 et 390, en clair et en sombre.
# Usage : python3 dev/tools/identique.py <dossier_avant> [dossier_apres=.] [--captures dossier]
#   dossier_avant : par exemple « git worktree add /tmp/avant <SHA> »
# Données fictives (celles de la démo, gonflées), horloge et hasard figés pour que les deux passages soient comparables.
import functools, hashlib, http.server, io, os, sys, threading
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesure as M

CHROME = '/usr/bin/google-chrome'
args = [a for i, a in enumerate(sys.argv[1:]) if not a.startswith('--') and sys.argv[i] not in ('--polices', '--captures')]
A = os.path.abspath(args[0] if args else M.R); B = os.path.abspath(args[1] if len(args) > 1 else M.R)
SHOTS = M.arg('--captures')

# hasard figé (les numéros des éléments créés pendant le parcours sont les mêmes des deux côtés)
SEED = "(()=>{let s=12345;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296}})();"

# le parcours : (nom, action). Chaque étape est affichée deux fois (le 2e passage exerce la mise à jour partielle).
STEPS = [
 ('jour', "go('today')"),
 ('jour-coche', "{const t=dayTasks(today()).find(t=>!t.done&&!t.recurId&&!t.habitId);t.done=true;t.doneAt=Date.now();save();render()}"),
 ('jour-ajout', "{S.tasks.push(newTask({id:'idq1',title:'Tâche ajoutée pendant le parcours',day:today(),est:25}));save();render()}"),
 ('jour-ordre', "{const l=dayTasks(today()).filter(t=>!t.done);l[3].order=l[0].order-0.5;renorm(today());save();render()}"),
 ('jour-suppr', "{S.tasks=S.tasks.filter(t=>t.id!=='idq1');save();render()}"),
 ('lendemain', "{pickDay(addDays(today(),1));render()}"),
 ('retour', "{pickDay(today());render()}"),
 ('plusieurs-jours', "{if(innerWidth>=768)setMulti(true)}"),
 ('plusieurs-jours-coche', "{if(innerWidth>=768){const t=dayTasks(addDays(today(),1)).find(t=>!t.done);t.done=true;t.doneAt=Date.now();save();render()}}"),
 ('un-jour', "{if(multi)setMulti(false)}"),
 ('grand-agenda', "{layout='cal';scrolledBig=false;render()}"),
 ('liste', "{layout='tasks';render()}"),
 ('plus-tard', "go('backlog')"),
 ('plus-tard-vers-jour', "{const t=S.tasks.find(t=>!t.day&&!t.done&&!t.proj);moveTask(t.id,today());save();render()}"),
 ('projets', "go('projects')"),
 ('projets-coche', "{const t=S.tasks.find(t=>t.proj&&!t.done);t.done=true;t.doneAt=Date.now();save();render()}"),
 ('habitudes', "go('habits')"),
 ('stats', "go('stats')"),
 ('reglages', "go('settings')"),
 ('arbre', "go('tree')"),
 ('braindump', "go('dump')"),
 ('volet-genie', "{go('today');sideTab='ai';renderSide()}"),
 ('volet-todo', "{sideTab='todo';renderSide()}"),
 ('volet-mails', "{sideTab='mail';renderSide()}"),
 ('volet-agenda', "{sideTab='cal';renderSide()}"),
 ('fiche', "openTask(dayTasks(today()).find(t=>!t.done&&t.subtasks.length).id)"),
 ('fiche-fermee', "closeModal()"),
 ('menu-tache', "taskSheet(dayTasks(today()).find(t=>!t.done).id)"),
 ('menu-ferme', "closeModal()"),
 ('routine', "recSheet(S.recurring[0].id)"),
 ('routine-fermee', "closeModal()"),
 ('rituel-matin', "startRitual('plan',today())"),
 ('rituel-ferme', "{closeModal();ritual=null;render()}"),
 ('focus', "openFocus(dayTasks(today()).find(t=>!t.done).id)"),
]

def serve(root, port):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(H, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

POLICES = sys.argv[sys.argv.index('--polices') + 1] if '--polices' in sys.argv else None

def parcours(b, port, w, h, scheme):
    ctx = b.new_context(viewport={'width': w, 'height': h}, color_scheme=scheme)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    for u in ('https://fonts.googleapis.com/**', 'https://fonts.gstatic.com/**', 'https://www.googleapis.com/**', 'https://accounts.google.com/**', 'https://api.anthropic.com/**'):
        pg.route(u, lambda r: r.abort())
    if POLICES:   # --polices <dossier> : l'ancienne copie reçoit les polices de Google depuis ce dossier (g.css + fonts/), pour comparer à polices égales
        import re as _re
        css = open(POLICES + '/g.css').read(); noms = {}
        for sub, blk in _re.findall(r'/\* ([a-z-]+) \*/\n(@font-face \{.*?\})', css, _re.S):
            noms.setdefault(_re.search(r'url\((https[^)]+)\)', blk).group(1), ('inter-tight' if 'Inter Tight' in blk else 'inter') + '-' + sub + '.woff2')
        pg.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(status=200, content_type='text/css', body=css))
        pg.route('https://fonts.gstatic.com/**', lambda r: r.fulfill(status=200, content_type='font/woff2', headers={'access-control-allow-origin': '*'}, body=open(POLICES + '/fonts/' + noms[r.request.url], 'rb').read()))
    pg.clock.install(time=M_at(10, 7)); pg.clock.pause_at(M_at(10, 7))   # l'heure n'avance que par run_for
    pg.add_init_script(SEED + open(f'{M.R}/dev/demo/demo-data.js', encoding='utf-8').read())
    pg.goto(f'http://localhost:{port}/'); pg.wait_for_timeout(300); pg.clock.run_for(1500)
    pg.evaluate(M.GONFLE); pg.clock.run_for(500)
    out = []
    for nom, js in STEPS:
        pg.evaluate('()=>{' + js + '}'); pg.clock.run_for(400)
        pg.evaluate('()=>{render()}'); pg.clock.run_for(400)
        html = pg.evaluate("()=>document.body.outerHTML.replace(/\\?v=\\d+/g,'').replace(/localhost:\\d+/g,'localhost')")
        png = pg.screenshot(animations='disabled', caret='hide')
        out.append((nom, html, png))
    ctx.close()
    return out, errs

def M_at(h, m):
    import datetime
    return datetime.datetime.combine(datetime.date.today(), datetime.time(h, m)).astimezone()

def pixels(a, b):
    """Nombre de pixels visiblement différents entre deux captures (0 = identiques)."""
    if a == b: return 0
    from PIL import Image, ImageChops
    ia, ib = Image.open(io.BytesIO(a)).convert('RGB'), Image.open(io.BytesIO(b)).convert('RGB')
    if ia.size != ib.size: return -1
    # un écart de 1 à 8 niveaux sur 255 est du bruit de tracé (lissage), invisible : on ne compte que les vrais écarts
    d = ImageChops.difference(ia, ib).convert('L').point(lambda v: 255 if v > 8 else 0)
    return sum(d.histogram()[255:])

def main():
    sa, sb = serve(A, 8795), serve(B, 8796); bad = 0; n = 0; bruit = 0
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        for (w, h) in ((1440, 900), (820, 1180), (390, 844)):
            for scheme in ('light', 'dark'):
                ra, ea = parcours(b, 8795, w, h, scheme); rb, eb = parcours(b, 8796, w, h, scheme)
                if ea or eb: print('❌ erreur de page', w, scheme, ea, eb); bad += 1
                for (nom, ha, pa), (_, hb, pb) in zip(ra, rb):
                    n += 1; px = pixels(pa, pb); same = ha == hb
                    if SHOTS:
                        os.makedirs(SHOTS, exist_ok=True)
                        if px or not same:
                            open(f'{SHOTS}/{w}-{scheme}-{nom}-avant.png', 'wb').write(pa); open(f'{SHOTS}/{w}-{scheme}-{nom}-apres.png', 'wb').write(pb)
                            open(f'{SHOTS}/{w}-{scheme}-{nom}-avant.html', 'w').write(ha); open(f'{SHOTS}/{w}-{scheme}-{nom}-apres.html', 'w').write(hb)
                    # contenu identique et 4 pixels au plus : lissage d'un coin d'icône tracé à un autre instant (vérifié le 24/12 : icône fixe « Mails »), pas un changement
                    if same and 0 < px <= 4: bruit += 1; continue
                    if px or not same:
                        bad += 1; print(f'❌ {w} {scheme} {nom} : ' + ('contenu différent ; ' if not same else '') + (f'{px} pixels différents' if px else 'image identique'))
        b.close()
    print(f'\n{n - bad}/{n} écrans identiques (contenu et image), 3 largeurs × clair et sombre' + (f' ; dont {bruit} avec 1 à 4 pixels de lissage, contenu identique' if bruit else ''))
    sys.exit(1 if bad else 0)

if __name__ == '__main__':
    main()
