import sys,json;sys.argv=['x'];sys.path.insert(0,'/home/user/journee/tests')
import e2e
from playwright.sync_api import sync_playwright
out=sys.stdin.readline().strip()
srv=e2e.serve()
JS="""()=>{const r={};let i=0;for(const el of document.querySelectorAll('body *')){if(el.closest('svg')&&el.tagName!=='svg')continue;const cs=getComputedStyle(el);let s='';for(let k=0;k<cs.length;k++){const p=cs[k];if(p.startsWith('transition')||p.startsWith('animation'))continue;s+=p+':'+cs.getPropertyValue(p)+';'}
 for(const ps of ['::before','::after']){const c2=getComputedStyle(el,ps);s+=ps+c2.content+c2.display+c2.width+c2.height+c2.background+c2.color+c2.transform+c2.position}
 r[(i++)+':'+el.tagName+'.'+el.className.toString().slice(0,40)]=s}return r}"""
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=e2e.CHROME,args=['--no-sandbox'])
    for w,h in [(1440,900),(820,1180),(390,844)]:
        for sch in ['light','dark']:
            ctx,pg,errs=e2e.new_page(b,w,h,clock=e2e.at(10,0),scheme=sch)
            if pg.is_visible('#modal:not(.hidden)'): pg.keyboard.press('Escape')
            pg.evaluate("()=>{S.projects=S.projects||[];S.projects.push({id:'PX',name:'Atelier',end:null,done:false});addTask('Peindre +atelier',null);S.habits.push({id:'hz',name:'Lire',kind:'build',freq:'daily',icon:'book',est:10,toDay:true,log:{},skip:[],created:Date.now()});S.recurring.push({id:'rt',title:'Courrier',rule:'daily',from:today(),skip:[],est:5});genRecurring();save()}")
            for v in ['today','week','backlog','habits','projects','settings','stats','tree','sheet','cal','rit']:
                if v=='sheet': pg.evaluate("()=>{go('today');taskSheet(dayTasks(today())[0].id)}")
                elif v=='cal': pg.evaluate("()=>{closeModal();toggleLayout()}")
                elif v=='rit': pg.evaluate("()=>{toggleLayout();startRitual('plan',today())}")
                else: pg.evaluate(f"()=>{{closeModal&&closeModal();go('{v}')}}")
                e2e.tick(pg,300)
                res[f'{w}-{sch}-{v}']=pg.evaluate(JS)
            ctx.close()
json.dump(res,open(out,'w'))
print('ok',len(res))
