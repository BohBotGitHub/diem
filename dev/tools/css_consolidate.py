"""Consolidation sûre de la feuille de style : retire les déclarations écrasées plus loin par le même sélecteur
dans le même contexte (@media), les règles en double et vides, et fusionne les règles identiques consécutives."""
import sys,re
src=open(sys.argv[1]).read()
def parse(s,i=0,end=None):
    items=[];buf='';n=len(s)
    while i<n:
        c=s[i]
        if s.startswith('/*',i):
            j=s.index('*/',i+2)+2; items.append(('comment',s[i:j])); i=j; continue
        if c in '"\'':
            j=i+1
            while s[j]!=c: j+= 2 if s[j]=='\\' else 1
            buf+=s[i:j+1]; i=j+1; continue
        if c=='{':
            pre=buf.strip();buf=''
            if pre.startswith('@media') or pre.startswith('@supports') or pre.startswith('@layer') or pre.startswith('@container'):
                kids,i=parse(s,i+1,True); items.append(('at',pre,kids))
            else:
                # bloc simple (règle ou @keyframes/@font-face : gardé tel quel, avec ses accolades internes)
                depth=1;j=i+1
                while depth:
                    if s.startswith('/*',j): j=s.index('*/',j+2)+2; continue
                    ch=s[j]
                    if ch in '"\'':
                        k=j+1
                        while s[k]!=ch: k+= 2 if s[k]=='\\' else 1
                        j=k+1; continue
                    if ch=='{':depth+=1
                    elif ch=='}':depth-=1
                    j+=1
                body=s[i+1:j-1]
                if pre.startswith('@'): items.append(('raw',pre,body))
                else: items.append(('rule',pre,body))
                i=j
            continue
        if c=='}':
            if buf.strip(): items.append(('stmt',buf.strip()))
            return items,i+1
        if c==';' and buf.strip().startswith('@'):
            items.append(('stmt',buf.strip()+';'));buf='';i+=1;continue
        buf+=c;i+=1
    if buf.strip(): items.append(('stmt',buf.strip()))
    return items,i
def decls(body):
    out=[];cur='';dp=0;q=None;i=0
    while i<len(body):
        c=body[i]
        if q:
            cur+=c
            if c=='\\': cur+=body[i+1];i+=1
            elif c==q:q=None
        elif body.startswith('/*',i):
            j=body.index('*/',i+2)+2;i=j;continue
        elif c in '"\'':q=c;cur+=c
        elif c=='(':dp+=1;cur+=c
        elif c==')':dp-=1;cur+=c
        elif c==';' and dp==0:
            if cur.strip():out.append(cur.strip())
            cur=''
        else:cur+=c
        i+=1
    if cur.strip():out.append(cur.strip())
    res=[]
    for d in out:
        if ':' not in d: res.append((None,d,False));continue
        p,v=d.split(':',1);p=p.strip();v=v.strip()
        imp=bool(re.search(r'!\s*important\s*$',v,re.I))
        res.append((p.lower() if not p.startswith('--') else p,p+':'+v,imp))
    return res
normsel=lambda s:re.sub(r'\s*([>+~,])\s*',r'\1',re.sub(r'\s+',' ',s.strip()))
stats={'decl':0,'rules':0,'merged':0}
def process(items):
    rules=[it for it in items if it[0]=='rule']
    parsed={id(it):decls(it[2]) for it in rules}
    # pour chaque règle, de la dernière à la première : propriétés déjà posées plus loin par le même sélecteur
    later={}
    keep={}
    for it in reversed(rules):
        k=normsel(it[1]);seen=later.setdefault(k,{})
        ds=parsed[id(it)];kept=[]
        for p,txt,imp in reversed(ds):
            if p and p in seen and (seen[p] or not imp) and '-webkit-' not in txt and '-moz-' not in txt and txt.split(':',1)[1].strip()[:1]!='-' :
                stats['decl']+=1;continue
            kept.append((p,txt,imp))
            if p and p not in seen: seen[p]=imp
            elif p and imp: seen[p]=True
        kept.reverse();keep[id(it)]=kept
    out=[]
    for it in items:
        if it[0]=='rule':
            ds=keep[id(it)]
            if not ds: stats['rules']+=1;continue
            # fusion avec la règle précédente si même sélecteur et rien entre les deux
            if out and out[-1][0]=='rule' and normsel(out[-1][1])==normsel(it[1]):
                prev=out[-1];pd=[d for d in prev[2] if not any(d[0] and d[0]==e[0] for e in ds)]
                out[-1]=('rule',prev[1],pd+ds);stats['merged']+=1;continue
            out.append(('rule',it[1],ds))
        elif it[0]=='at':
            kids=process(it[2])
            if not any(k[0]!='comment' for k in kids): stats['rules']+=1;continue
            out.append(('at',it[1],kids))
        else: out.append(it)
    return out
def ser(items,ind=''):
    o=[]
    for it in items:
        if it[0]=='comment':o.append(ind+it[1])
        elif it[0]=='stmt':o.append(ind+it[1])
        elif it[0]=='raw':o.append(ind+it[1]+'{'+it[2]+'}')
        elif it[0]=='rule':o.append(ind+it[1]+'{'+';'.join(d[1] for d in it[2])+'}')
        elif it[0]=='at':o.append(ind+it[1]+'{\n'+ser(it[2],ind)+'\n'+ind+'}')
    return '\n'.join(o)
items,_=parse(src)
res=process(items)
open(sys.argv[2],'w').write(ser(res)+'\n')
print(stats,len(src),'→',len(ser(res)))
