# Mesure la vitesse et le poids de Diem sur un jeu de données chargé (fictif), pour comparer avant / après une optimisation.
# Usage : python3 dev/tools/mesure.py [--json sortie.json] [--lent 4] [--racine autre_copie]   (depuis la racine du dépôt)
#   --lent N : ralentit le processeur N fois (4 = un téléphone moyen)
# Données : celles de la démo, gonflées (environ 520 tâches, une quarantaine aujourd'hui, 4 000 lignes d'historique). Rien ne sort de la machine.
import functools, gzip, http.server, json, os, re, statistics, sys, threading
from playwright.sync_api import sync_playwright

arg = lambda k, d=None: (sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d)
R = os.path.abspath(arg('--racine') or os.path.join(os.path.dirname(__file__), '..', '..'))   # --racine : mesurer une autre copie du code (par exemple l'ancienne)
PORT = 8793
CHROME = '/usr/bin/google-chrome'
SLOW = float(arg('--lent', 1))

GONFLE = """()=>{
 const S=window.diem.state,t0=today(),base=S.tasks.slice(),chs=[...new Set(base.map(t=>t.channel).filter(Boolean))],pj=S.projects.map(p=>p.id);
 let n=0;const add=(day,o)=>{const b=base[n%base.length];n++;S.tasks.push(mk(Object.assign({id:'bench'+n,title:b.title+' '+n,channel:chs[n%chs.length],est:[5,10,15,20,30,45][n%6],day,order:100+n,
  subtasks:n%4===0?[{id:'s'+n+'a',t:'Étape une',d:n%8===0},{id:'s'+n+'b',t:'Étape deux',d:false}]:[]},o||{})))};
 for(let i=0;i<25;i++)add(t0,i<8?{done:true,doneAt:Date.now()-i*6e5,actual:600+i*60}:{});
 for(let d=-10;d<=10;d++){if(!d)continue;for(let i=0;i<12;i++)add(addDays(t0,d),d<0?{done:true,doneAt:Date.now()+d*864e5,actual:900}:{})}
 for(let i=0;i<80;i++)add(null,i%3===0?{proj:pj[i%pj.length],po:10+i}:{});
 for(let i=0;i<120;i++)add(addDays(t0,-11-(i%40)),{done:true,doneAt:Date.now()-(11+i%40)*864e5,actual:1200});
 const A=[];for(let i=0;i<4000;i++)A.push({id:'ba'+i,t:base[i%base.length].title+(i%7?'':' bis'),c:chs[i%chs.length],d:addDays(t0,-40-(i%300)),e:[10,15,30][i%3]*60,a:600+(i%9)*120});
 S.archive=A;S.settings.workEnd=24;save();persist();return S.tasks.length}"""

MES = """async(o)=>{
 const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)]};
 const run=(f,n)=>{const r=[];for(let i=0;i<n;i++){const t=performance.now();f();r.push(performance.now()-t)}return +med(r).toFixed(2)};
 // affichage complet = fabrication de la page + mise à jour de l'écran + calcul de mise en page (forcé par offsetHeight)
 const full=()=>{render();void document.body.offsetHeight};
 const out={};
 go('today');if(typeof setMulti==='function'&&multi)setMulti(false);
 out.jour=run(full,o.n);
 // premier affichage d'une vue (l'écran est reconstruit) : on alterne deux vues
 out.jour_premier=run(()=>{view='backlog';render();view='today';const t=performance.now();full();return 0},1)&&run(()=>{view='settings';render();view='today';full()},7);
 if(innerWidth>=768){setMulti(true);out.plusieurs_jours=run(full,o.n);setMulti(false)}
 for(const v of ['backlog','projects','habits','stats']){go(v);out[v]=run(full,Math.max(5,o.n>>1))}
 go('today');
 out.placement=run(()=>runFlow(),o.n);
 out.enregistrer=run(()=>persist(),o.n);
 out.horodatage=run(()=>stamp(),o.n);
 out.noeuds=document.querySelectorAll('*').length;
 return out}"""

def serve():
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(H, directory=R)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

def poids():
    idx = open(f'{R}/index.html', encoding='utf-8').read()
    files = ['index.html'] + [re.sub(r'\?.*', '', x) for x in re.findall(r'(?:src|href)="((?:js|css)/[^"]+)"', idx)]
    o = {}
    for f in files:
        b = open(f'{R}/{f}', 'rb').read(); o[f] = (len(b), len(gzip.compress(b, 9)))
    return o

def page(b, w, h):
    ctx = b.new_context(viewport={'width': w, 'height': h})
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    for u in ('https://fonts.googleapis.com/**', 'https://fonts.gstatic.com/**', 'https://www.googleapis.com/**', 'https://accounts.google.com/**', 'https://api.anthropic.com/**'):
        pg.route(u, lambda r: r.abort())
    pg.add_init_script(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'demo', 'demo-data.js'), encoding='utf-8').read())
    pg.goto(f'http://localhost:{PORT}/'); pg.wait_for_timeout(600)
    n = pg.evaluate(GONFLE)
    if SLOW > 1:
        cdp = ctx.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': SLOW})
    return ctx, pg, errs, n

def ouverture(pg, n=9):
    """Temps d'ouverture : du début du chargement à la fin du premier affichage (scripts lus, page dessinée)."""
    dcl, scr = [], []
    for _ in range(n):
        pg.reload(); pg.wait_for_timeout(700)
        t = pg.evaluate("()=>{const n=performance.getEntriesByType('navigation')[0];return [n.domContentLoadedEventEnd,n.domContentLoadedEventEnd-n.responseEnd]}")
        dcl.append(t[0]); scr.append(t[1])
    return round(statistics.median(dcl), 1), round(statistics.median(scr), 1)

def main():
    srv = serve(); res = {'lent': SLOW, 'poids': poids()}
    res['poids_total'] = [sum(v[0] for v in res['poids'].values()), sum(v[1] for v in res['poids'].values())]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        for nom, (w, h) in {'ordinateur': (1440, 900), 'telephone': (390, 844)}.items():
            ctx, pg, errs, n = page(b, w, h)
            o = ouverture(pg)
            m = pg.evaluate(MES, {'n': 21})
            m['ouverture'] = o[0]; m['ouverture_scripts'] = o[1]; m['taches'] = n
            assert not errs, errs
            res[nom] = m; ctx.close()
        b.close()
    srv.shutdown()
    print(f"Poids téléchargé : {res['poids_total'][0]/1024:.0f} Ko bruts, {res['poids_total'][1]/1024:.0f} Ko compressés (ce que le navigateur reçoit)")
    for nom in ('ordinateur', 'telephone'):
        print(f'\n{nom} (ms, médiane' + (f', processeur ralenti ×{SLOW:g}' if SLOW > 1 else '') + ')')
        for k, v in res[nom].items(): print(f'  {k:18} {v}')
    out = arg('--json')
    if out: json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
