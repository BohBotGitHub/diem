import json,glob,sys
root,out=sys.argv[1:3];want=sys.argv[3:];S={};hit={}
for f in glob.glob(out+'/*.json'):
    for x in json.load(open(f)):
        u=x['u']
        if u not in S: S[u]=open(root+'/js/'+u,encoding='utf-8').read();hit[u]=bytearray(len(S[u].encode('utf-16-le'))//2)
        n=len(hit[u]);m=bytearray(n)
        for fn in sorted(x['f'],key=lambda r:(r[0][0],-r[0][1])):
            for a,b,c in fn: m[a:b]=(b'\1' if c else b'\0')*(min(b,n)-a)
        hit[u]=bytearray((int.from_bytes(hit[u],'big')|int.from_bytes(m,'big')).to_bytes(n,'big'))
T=C=0
for k in sorted(hit):
    n=len(hit[k]);c=sum(hit[k]);T+=n;C+=c;print(f'{k:14}{c/n:6.1%} {n-c:6} non testés')
print('TOTAL',f'{C/T:.2%}',C,T)
for k in want:
    h=hit[k];s=S[k];i=0;print('=====',k)
    while i<len(h):
        if not h[i]:
            j=i
            while j<len(h) and not h[j]: j+=1
            if j-i>60: print(f'[{s.count(chr(10),0,i)+1}] {s[i:j][:230]!r}')
            i=j
        else: i+=1
