# Construit la démo (données fictives) dans /tmp/diem-demo à partir du dépôt.
# Usage : python3 dev/tools/build_demo.py   (depuis la racine du dépôt)
import re,shutil,os,sys
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));D=next((a for a in sys.argv[1:] if not a.startswith('--')),'/tmp/diem-demo')
shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
for x in ('js','css','fonts'):shutil.copytree(f'{R}/{x}',f'{D}/{x}')
shutil.copy(f'{R}/about.html',f'{D}/about.html')
for x in ('lampe.svg','lampe-192.png'):shutil.copy(f'{R}/{x}',f'{D}/{x}')
for f in os.listdir(f'{R}/dev/demo'):shutil.copy(f'{R}/dev/demo/{f}',f'{D}/{f}')
s=open(f'{R}/index.html').read()
s=re.sub(r'<link rel="manifest"[^>]*>','',s)
s=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',s) # la page qui héberge la démo ajoute son propre code (enregistrement des verdicts)
s=s.replace('<script src="js/core.js','<script src="demo-data.js"></script>\n<script src="js/core.js',1)
s=s.replace('</body>','<script src="demo-events.js"></script>\n<script src="demo-panel.js"></script>\n</body>',1)
# 8/12 : l'étiquette du menu de la démo annonce la version en cours (dev/demo/version.txt, à monter avec la version), pas la dernière en ligne
import datetime
vt=open(f'{R}/dev/demo/version.txt').read().strip()
s=re.sub(r'<b>v\d+\.\d+ · \d\d/\d\d</b>',f'<b>v{vt} · {datetime.date.today():%d/%m}</b>',s)
open(f'{D}/index.html','w').write(s)
m=open(f'{D}/js/main.js').read()
m=m.replace("if('serviceWorker' in navigator&&location.protocol.startsWith('http')){navigator.serviceWorker.register('sw.js').catch(()=>{})}",'')
# 8/12 : plus de rituel du matin forcé dans la démo (elle s'ouvre sur une journée entamée, cf. demo-data.js)
open(f'{D}/js/main.js','w').write(m);print('démo construite dans',D)

# --ecrans : la démo sur 3 écrans (ordinateur en haut, tablette et téléphone en dessous), « Montrer » va au même endroit sur les trois
if '--ecrans' in sys.argv:
    os.replace(f'{D}/index.html',f'{D}/app.html')
    open(f'{D}/index.html','w').write(open(f'{R}/dev/demo/ecrans.html').read())
    print('3 écrans : index.html = cadre, app.html = appli')

# --cadre : index.html = page d'accueil avec le choix ordinateur (MacBook Pro 16") / tablette / téléphone (HMD XR21) et le panneau « à tester » (qui peut enregistrer les réponses) ; l'appli est dans app.html, chargée dans le cadre (?mini=1, sans panneau)
if '--cadre' in sys.argv:
    os.replace(f'{D}/index.html',f'{D}/app.html')
    c=open(f'{R}/dev/demo/cadre.html').read().replace('window.DEMO_OUTER=1;',f'window.DEMO_OUTER=1;window.DEMO_VER={vt!r};')
    open(f'{D}/index.html','w').write(c)
    print('cadre : index.html = accueil, app.html = appli')
