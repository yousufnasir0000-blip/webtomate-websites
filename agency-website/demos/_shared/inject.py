# Adds the Webtomate language (+currency) switcher to every page of a demo.  python3 _shared/inject.py
import os,shutil
SITES={'alder':('.site-head .menu-btn',None),'halden':('',None),'aurum':('header.site #mode','AED'),
 'sahra':('header.site #mode','AED'),'harrow-vale':('.hdr .icobtn.mode',None),'vance-sterling':('.hdr .icobtn.mode',None),
 'kade-rowe':('.hdr .icobtn.lang',None),'freshcart':('#cartToggle',None)}
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
for site,(mount,cur) in SITES.items():
    base=os.path.join(ROOT,site)
    if not os.path.isdir(base): continue
    shutil.copy(os.path.join(HERE,'wt-tools.js'),os.path.join(base,'wt-tools.js'))
    n=0
    for dp,_,fs in os.walk(base):
        for f in fs:
            if not f.endswith('.html'): continue
            p=os.path.join(dp,f); s=open(p,encoding='utf-8').read()
            if 'wt-tools.js' in s or '</body>' not in s: continue
            rel=os.path.relpath(base,dp).replace(os.sep,'/'); rel='' if rel=='.' else rel+'/'
            tag=f'<script src="{rel}wt-tools.js" data-mount="{mount}"'+(f' data-cur="{cur}"' if cur else '')+' defer></script>'
            s=s.replace('</body>',tag+'\n</body>',1); open(p,'w',encoding='utf-8').write(s); n+=1
    print(site,n)
