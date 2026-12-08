# usage: shots_fermer.py <dossier démo> <préfixe sortie>  — captures des fenêtres/menus avec leur bouton Fermer (3 largeurs, clair/sombre)
import threading,http.server,functools,socketserver,sys
from playwright.sync_api import sync_playwright
D,P=sys.argv[1],sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=socketserver.TCPServer(('127.0.0.1',0),functools.partial(Q,directory=D));port=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
STATES={
 'tache':"()=>{const t=S.tasks.find(x=>!x.done);taskSheet(t.id)}",
 'projet':"()=>{const p=S.projects[0];projSheet(p.id)}",
 'durees':"()=>{const t=S.tasks.find(x=>!x.done);taskSheet([t.id,S.tasks.filter(x=>!x.done)[1].id])}",
}
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for th in ('light','dark'):
        for w,h in ((1440,900),(820,1180),(390,844)):
            pg=b.new_page(viewport={'width':w,'height':h},color_scheme=th);pg.on('pageerror',lambda e:errs.append(str(e)))
            pg.goto(f'http://127.0.0.1:{port}/');pg.wait_for_timeout(1300)
            pg.evaluate(f"()=>{{document.getElementById('demopanel')?.remove();closeModal();document.documentElement.dataset.theme='{th}'}}")
            for k,js in STATES.items():
                pg.evaluate(js);pg.wait_for_timeout(300)
                pg.screenshot(path=f'{P}_{th}_{w}_{k}.png');pg.evaluate("()=>closeModal()")
            pg.close()
print('erreurs:',errs or 'aucune')
