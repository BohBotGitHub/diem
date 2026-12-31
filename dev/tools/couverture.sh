# $1 = copie du code, $2 = port, $3 = sortie
cd $1; export COVOUT=$3 PORTX=$2; rm -rf $3; mkdir -p $3
python3 - <<'P'
import os,re
s=open('tests/e2e.py').read()
s=s.replace("PORT = 8791","PORT = %s"%os.environ['PORTX'])
hook='''
import uuid as _u
def _cov(ctx,pg):
    try:
        cd=ctx.new_cdp_session(pg); cd.send('Profiler.enable'); cd.send('Profiler.startPreciseCoverage',{'callCount':False,'detailed':True})
    except Exception: return
    real=ctx.close
    def close(*a,**k):
        try:
            r=cd.send('Profiler.takePreciseCoverage')['result']
            out=[{'u':x['url'].split('/js/')[1].split('?')[0],'f':[[[q['startOffset'],q['endOffset'],q['count']] for q in f['ranges']] for f in x['functions']]} for x in r if '/js/' in x['url']]
            json.dump(out,open(os.environ['COVOUT']+'/'+_u.uuid4().hex+'.json','w'))
        except Exception as e: pass
        return real(*a,**k)
    ctx.close=close
'''
s=s.replace("RESULTS = []\n",hook+"RESULTS = []\n",1)
s=s.replace("ctx.new_page(); errs = []\n","ctx.new_page(); errs = []; _cov(ctx,pg)\n",1)
open('/tmp/e2e_cov_%s.py'%os.environ['PORTX'],'w').write(s.replace("os.path.dirname(os.path.dirname(os.path.abspath(__file__)))",repr(os.getcwd())))
P
JOBS=4 timeout 900 python3 /tmp/e2e_cov_$2.py > $3.txt 2>/dev/null
grep "❌\|réussis" $3.txt
