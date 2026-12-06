# Démo de la branche design (artefact à part de la démo principale) : python3 dev/design/build_design_demo.py
import os,re,subprocess,sys
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));D=sys.argv[1] if len(sys.argv)>1 else '/tmp/diem-design'
subprocess.run([sys.executable,f'{R}/dev/tools/build_demo.py',D],check=True,stdout=subprocess.DEVNULL)
p=open(f'{D}/demo-panel.js').read()
p=re.sub(r"const ITEMS=\[.*?\]\];","const ITEMS=window.DESIGN_ITEMS;",p,count=1,flags=re.S)
p=p.replace("diem.demo33.checks","diem.design.checks").replace("Démo · à tester","Design · à tester")
p=p.replace("Version de test avec des tâches fictives. Teste chaque point, puis dis-moi dans la conversation ce qui va ou pas.","Branche design, tâches fictives. Harmonisation du design, sans nouveautés.")
p=p.replace("${ITEMS.map(([t,p,k],i)=>`<div class=\"it\"><b>${i+1}. ${t}","${ITEMS.map(([t,p,k,sx],i)=>`<div class=\"it\"><b>${i+1}. ${sx?'<span class=\"tag\" style=\"background:#c2410c;color:#fff;border:0\">✦ Surprise</span> ':''}${t}")
p=p.replace(">Ça me va</button>",">${sx?'Je garde':'Ça me va'}</button>").replace(">Pas bon</button>",">${sx?'Je refuse':'Pas bon'}</button>")
p=p.replace(" function show(k){",""" function show(k){
  if(k==='week'||k==='backlog'||k==='projects'){layout='tasks';view=k;render();return}
  if(k==='bigcal'){layout='cal';view='today';render();return}
  if(/^arbre[ABC]$/.test(k)){arbrePistes(k.slice(-1));return}
  if(k==='genie'){geniePistes();return}
  if(k==='side'){layout='tasks';view='today';sideTab='cal';render();return}""",1)
p=p.replace("'diem.demo321.checks'","'diem.design.checks'")
assert 'DESIGN_ITEMS' in p and "k==='bigcal'" in p
open(f'{D}/demo-panel.js','w').write(p)
import shutil;shutil.copy(f'{R}/dev/design/items.js',f'{D}/design-items.js');shutil.copy(f'{R}/dev/design/arbre-pistes.js',f'{D}/arbre-pistes.js');shutil.copy(f'{R}/dev/design/genie-pistes.js',f'{D}/genie-pistes.js')
s=open(f'{D}/index.html').read().replace('<script src="demo-panel.js">','<script src="design-items.js"></script>\n<script src="arbre-pistes.js"></script>\n<script src="genie-pistes.js"></script>\n<script src="demo-panel.js">',1)
s=re.sub(r'<title>[^<]*</title>','<title>Diem · design</title>',s,count=1);open(f'{D}/index.html','w').write(s)
print('démo design construite dans',D)
