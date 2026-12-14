# Dec 2026: fill empty sections with photos (run from the vance-sterling folder)
import glob,re
def im(n,alt,sizes="(max-width:900px) 92vw, 40vw"):
    return f'<img src="assets/img/{n}-1800.webp" srcset="assets/img/{n}-900.webp 900w, assets/img/{n}-1800.webp 1800w, assets/img/{n}-2600.webp 2600w" sizes="{sizes}" alt="{alt}" loading="lazy" decoding="async">'
for f in glob.glob('*.html'):
    s=open(f,encoding='utf-8').read(); o=s
    if 'data-xim' in s: continue
    # statement
    a='Every case we take is built for a courtroom — that is why so few of them need one.</p></div></section>'
    s=s.replace(a,a.replace('</p></div></section>','</p><figure class="xim stim" data-xim>'+im('gavel','Judge\'s gavel resting on a law book')+'</figure></div></section>'))
    # process path
    m=re.search(r'(<section class="path" data-path><div class="wrap">.*?</div></div>)(<div class="pwrap">.*?</div></div>)(</div></section>)',s,re.S)
    if m:
        s=s[:m.start()]+m.group(1)+'<div class="pgrid">'+m.group(2)+'<figure class="xim pfig" data-xim>'+im('sign','Client signing a settlement agreement')+'<figcaption>Every step, signed off by your attorney</figcaption></figure></div>'+m.group(3)+s[m.end():]
    # FAQ
    a='Straight <em>answers.</em></h2></div><div></div></div>'
    s=s.replace(a,a+'<figure class="xim faqim" data-xim>'+im('library','Law library with a spiral staircase')+'</figure>')
    # consult
    s=re.sub(r'(<a href="book.html">Book a time</a></div>)(</div>\s*<form class="form")',lambda m:m.group(1)+'<figure class="xim conim" data-xim>'+im('court','Courthouse columns at dusk')+'</figure>'+m.group(2),s)
    if s!=o: open(f,'w',encoding='utf-8').write(s); print('patched',f)
