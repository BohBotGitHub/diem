# Sécurité : aucun texte venu de l'extérieur (mail, agenda, To Do, Claude, import, partage) ne doit devenir du code dans la page.
# Chaque texte de l'état est piégé avec une balise <xss-p data-f="champ">, puis on visite tous les écrans, menus et fenêtres ;
# si une balise piégée apparaît dans la page, le champ n'est pas protégé. Usage : python3 dev/tools/injection.py [dossier=.] [--ids]
#   --ids : piège aussi les numéros, couleurs et valeurs fermées (cas d'un fichier importé trafiqué)
import os, sys
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mesure as M, identique as I

IDS = '--ids' in sys.argv
POISON = r"""()=>{
 const IDS=%s, hit=window.__hit={};
 const P=f=>`"'><xss-p data-f="${f}"></xss-p>`;
 new MutationObserver(()=>document.querySelectorAll('xss-p').forEach(x=>{const h=x.parentElement;hit[x.dataset.f]=hit[x.dataset.f]||(window.__step+' '+(h?h.outerHTML.slice(0,160):''))})).observe(document,{subtree:true,childList:true});
 // textes libres ; en mode --ids, tout le reste sauf dates, clés de liaison et réglages techniques
 const FREE=/^(title|name|notes|t|text|reason|summary|label|intent|note|where|location|description|q|displayName|subject|from|snippet|date|c|p|email|desc|dump|wins|better|grat|cat|channel_name|src)$/;
 const walk=(o,path,k)=>{for(const i in o){const v=o[i],key=Array.isArray(o)?k:i,f=path+'.'+key;
  if(v&&typeof v==='object')walk(v,f,key);
  else if(typeof v==='string'&&!/^\d{4}-\d\d-\d\d/.test(v)&&!/P(ath)?oison/.test(v)){if(FREE.test(key)&&!(key==='c'&&path.includes('archive'))||(IDS&&/^(icon|color|prio|where|kind|rule|freq|cal|calendarId|todoList|id2)$/.test(key)))o[i]=v+P(f)}}};
 const t0=today(),E=(id,s,e,x)=>Object.assign({id:id+(IDS?P('ev.id'):''),summary:'Rdv'+P('ev.summary'),location:'Lieu'+P('ev.location'),description:'d'+P('ev.desc'),status:'confirmed',htmlLink:'https://calendar.google.com/x'+P('ev.link'),organizer:{displayName:'o'+P('ev.org'),email:'a@b'},attendees:[{email:'x'+P('ev.att'),displayName:'y'+P('ev.attn')}],start:{dateTime:new Date(t0+'T'+s).toISOString()},end:{dateTime:new Date(t0+'T'+e).toISOString()}},x||{});
 for(let n=-1;n<4;n++){const d=addDays(t0,n);gEvents[d]=[E('e1'+n,'14:00','15:00',{start:{dateTime:new Date(d+'T14:00').toISOString()},end:{dateTime:new Date(d+'T15:00').toISOString()}}),E('e2'+n,'08:00','09:00',{start:{date:d},end:{date:addDays(d,1)}})]}
 gLogin=()=>{};msLogin=()=>{}; // la visite ne quitte jamais la page
 gCals=[{id:'primary',name:'Perso'+P('cal.name'),color:IDS?'#fff'+P('cal.color'):'#2f9e6a',primary:true,selected:true,write:true}];
 S.chat=[{role:'user',text:'u',at:1},{role:'assistant',from:'claude',text:'t',at:2,prop:{message:'m',new_items:[{type:'task',title:'x',est:5,reason:'r'},{type:'project',name:'pp',tasks:['a']},{type:'routine',title:'rr',rule:'weekly'},{type:'habit',name:'hh'}],new_projects:[{name:'np',tasks:['z']}],new_tasks:[{title:'nt',est:5,reason:'r'}],objectives:['ob'+P('prop.obj')],intent:'int',cx:[{type:'task',title:'cx',reason:'r'}],cxBase:'cx1',updates:S.tasks.slice(0,3).map(t=>({id:t.id,title:'nt',at:'10:00'+P('prop.at'),project:'z'+P('prop.project'),channel:'c'+P('prop.channel'),subtasks:['s'+P('prop.sub')],notes:'n',reason:'r',repeat:'weekly'}))}}];
 S.tasks.slice(0,12).forEach((t,i)=>{t.cx=1;t.notes=t.notes||'n';if(!t.subtasks.length)t.subtasks.push({id:'q'+i,t:'st',d:false});t.src=t.src||null;if(i%%3===0)t.aiSug={channel:S.channels[0]&&S.channels[0].id,est:15,why:'w'+P('aiSug.why'),reason:'r'}});
 (S.projects||[]).slice(0,2).forEach(p=>{p.cx=1;p.notes='n'});S.recurring.slice(0,1).forEach(r=>r.cx=1);(S.habits||[]).slice(0,1).forEach(h=>h.cx=1);
 S.dump='ligne un\nligne deux';S.settings.inboxFolder='';
 S.days[t0]=Object.assign(S.days[t0]||{},{intent:'i',note:'n'});
 walk(S,'S','');
 todo.lists=[{id:'l1',displayName:'L'+P('todo.list')}];todo.tasks={l1:[{id:'x1',title:'T'+P('todo.title'),body:{content:'c'+P('todo.body')},status:'notStarted'}]};lsSet('diem.m','{"t":"x","exp":9e15,"scope":"Mail.Read"}');S.settings.todoList='l1';
 try{mailList=[{id:'m1',src:'Gmail',from:'f'+P('mail.from'),subject:'s'+P('mail.subject'),date:'d'+P('mail.date'),snippet:'sn'+P('mail.snippet')},{src:'Outlook',from:'f'+P('mail.from'),subject:'s'+P('mail.subject'),date:'',snippet:''}]}catch(e){hit['mailList']=String(e)}
 lsSet('diem.g.email','e'+P('g.email'));gErr='err'+P('gErr');inboxState='x'+P('inboxState');
 render()}""" % ('true' if IDS else 'false')

EXTRA = [
 ('ajout', "openAdd(today())"), ('ajout-saisie', "{const i=document.querySelector('[data-adtitle]');i.value='abc \"\\'><xss-p data-f=\"saisie\"></xss-p> 20min';i.dispatchEvent(new Event('input',{bubbles:true}))}"), ('ajout-x', "closeModal()"),
 ('palette', "{pal={q:'an',sel:0};renderPal()}"), ('palette-x', "closePal()"),
 ('projet', "{go('projects');const b=document.querySelector('[data-act=\"projopen\"],[data-act=\"projview\"]');if(b)b.click()}"),
 ('toast', "toast('x\"><xss-p data-f=\"toast\"></xss-p>')"),
 ('soir', "startRitual('shutdown',today())"), ('soir-x', "{closeModal();ritual=null;render()}"),
 ('maintenant', "gnSheet()"), ('maintenant-x', "closeModal()"),
 ('remarque', "{lsSet('diem.remarks.draft','x</textarea><xss-p data-f=\"brouillon\"></xss-p>');remOpen()}"), ('remarque-x', "closeModal()"),
 ('reclasser', "{S.tasks.slice(0,5).forEach(t=>t.channel=null);S.settings.recatAt=1;go('settings')}"),
 ('confetti', "{document.querySelectorAll('#main details').forEach(d=>d.open=true)}"),
]
# ouvre tout ce qui s'ouvre : chaque bouton distinct de la page (hors actions qui quittent la page), puis referme
CLICKS = r"""async(v)=>{const out=[];window.__step=v;const skip=/^(reset|tour|gin|gout|hardrefresh|export|goset|mslogin|msin|gmail|gmailallow|inboxallow|inboxstop|remsend|mailstop|gmailstop|gmailmodallow|play|pip)/;
 const acts=[...new Set([...document.querySelectorAll('[data-act]')].map(b=>b.dataset.act))].filter(a=>!skip.test(a));
 for(const a of acts){const b=document.querySelector('[data-act="'+a+'"]');if(!b)continue;window.__step=v+' › '+a;console.log('act:'+v+' '+a);try{b.click()}catch(e){}await Promise.resolve();try{closeModal()}catch(e){}}
 return acts.length}"""

def main():
    root = next((a for a in sys.argv[1:] if not a.startswith('--')), M.R); srv = I.serve(root, 8797); hits = {}; n = 0; last = ['']
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=I.CHROME, args=['--no-sandbox'])
        for w, h in ((1440, 900), (390, 844)):
            ctx = b.new_context(viewport={'width': w, 'height': h}); pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            pg.route(lambda u: not u.startswith('http://localhost'), lambda r: r.abort())
            pg.clock.install(time=I.M_at(10, 7)); pg.clock.pause_at(I.M_at(10, 7))
            pg.add_init_script(I.SEED + open(f'{M.R}/dev/demo/demo-data.js', encoding='utf-8').read())
            pg.on('console', lambda m: last.__setitem__(0, m.text) if m.text.startswith('act:') else None)
            pg.goto('http://localhost:8797/'); pg.wait_for_timeout(300); pg.clock.run_for(1500)
            pg.evaluate(M.GONFLE); pg.evaluate("()=>{window.__step='départ'}"); pg.evaluate(POISON); pg.clock.run_for(500)
            for nom, js in I.STEPS + EXTRA:
                try: pg.evaluate('([s])=>{window.__step=s;' + js + '}', [nom])
                except Exception as e: errs.append(nom + ' : ' + str(e).split('\n')[0][:140])
                pg.clock.run_for(400); n += 1
            for v in ('today', 'backlog', 'projects', 'habits', 'stats', 'settings', 'tree', 'dump'):
                pg.evaluate("v=>{try{closeModal();ritual=null;focusOn=null;focusNext=null}catch(e){}go(v)}", v); n += pg.evaluate(CLICKS, v)
                try: pg.clock.run_for(300)
                except Exception as e: errs.append(v + ' : ' + str(e)[:200].replace('\n', ' '))
            for k, x in pg.evaluate('()=>window.__hit').items(): hits.setdefault(k, x)
            print(w, 'erreurs :', sorted(set(errs))[:12]); ctx.close()
        b.close()
    print(f'{n} écrans et actions visités ; {len(hits)} champ(s) non protégé(s)')
    for k, x in hits.items(): print('  ❌', k, '→', x)
    srv.shutdown(); sys.exit(1 if hits else 0)
if __name__ == '__main__': main()
