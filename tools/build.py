from pathlib import Path
import re, sys, html, markdown
import glob
sys.dont_write_bytecode = True
from graphics import graphic
files=sorted(glob.glob("manuscript/*.md"))
md=markdown.Markdown(extensions=['tables'])
def clean(t):
    t=re.sub(r'\n---\s*\n+#{2,3} 집필 메모.*','',t,flags=re.S)
    t=re.sub(r'^\*?초고 v[^\n]*\n','',t,flags=re.M)
    t=t.replace('\\~','~')
    return t.strip()+'\n'
parts=[];toc=[];body=[];chap_i=0;cur_part=None
def sectionize(h):
    # wrap pattern card and questions
    h, _, bridge = h.partition('<!-- next-chapter -->')
    segs=re.split(r'(?=<h3>)',h)
    out=[]
    for s in segs:
        if s.startswith('<h3>패턴 카드'):
            s='<aside class="card">'+s.replace('<h3>패턴 카드: ','<h3><span>패턴 카드</span>')+'</aside>'
        elif s.startswith('<h3>독자에게'):
            s='<aside class="qs">'+s+'</aside>'
        out.append(s)
    if bridge:
        out.append('<footer class="bridge">'+bridge+'</footer>')
    return ''.join(out)
for f in files:
    t=clean(open(f,encoding='utf-8').read())
    m=re.match(r'# (제(\d)부) (.+)\n',t)
    if m:
        t=t[m.end():]
        if m.group(1)!=cur_part:
            cur_part=m.group(1)
            pid='part-'+m.group(2)
            body.append(f'<section class="part" id="{pid}"><p class="pn">{m.group(1)}</p><h1>{html.escape(m.group(3))}</h1></section>')
            toc.append(('part',pid,m.group(1),m.group(3)))
        cm=re.match(r'\s*## (\d+)장 (.+)\n',t); t=t[cm.end():]
        num,title=cm.group(1),cm.group(2); cid='ch-'+num
        toc.append(('ch',cid,num+'장',title))
        head=f'<header class="ch-h"><p class="cn">{num}장</p><h2>{html.escape(title)}</h2></header>'
    else:
        hm=re.match(r'# (\S+) — (.+)\n',t); t=t[hm.end():]
        cid='prologue' if '프롤' in hm.group(1) else 'epilogue'
        toc.append(('ch',cid,hm.group(1),hm.group(2)))
        head=f'<header class="ch-h"><p class="cn">{hm.group(1)}</p><h2>{html.escape(hm.group(2))}</h2></header>'
    md.reset(); h=md.convert(t)
    if cid == 'ch-1' and Path('shorts/01/film.mp4').is_file():
        player = """<figure id="short-01" style="text-align:center">
<video controls playsinline preload="none" poster="shorts/01/poster.jpg"
       style="width:min(100%,360px);aspect-ratio:9/16" aria-label="봉이 김선달 설화 각색">
<source src="shorts/01/film.mp4" type="video/mp4">
<a href="shorts/01/film.mp4">영상 다운로드</a></video>
<figcaption>봉이 김선달 · 4천 냥에 산 대동강, 첫날 수입은?</figcaption></figure>"""
        h = h.replace('<!-- graphic -->', player + '<!-- graphic -->', 1)
    if '<!-- graphic -->' in h:
        h=h.replace('<!-- graphic -->',graphic(int(f.split('/')[-1][:2])))
    h=h.replace('<table>','<div class="scroll"><table class="stack">').replace('</table>','</table></div>')
    body.append(f'<article class="chapter" id="{cid}">{head}<div class="txt">{sectionize(h)}</div></article>')
tochtml=''
for k,i,a,b in toc:
    if k=='part': tochtml+=f'<li class="tp"><a href="#{i}"><b>{a}</b> {html.escape(b)}</a></li>'
    else: tochtml+=f'<li><a href="#{i}"><span>{a}</span>{html.escape(b)}</a></li>'
tpl=open("tools/template.html",encoding='utf-8').read()
tpl=tpl.replace("%%GRAPHICS_CSS%%",open("tools/graphics.css",encoding="utf-8").read())
tpl=tpl.replace("%%GRAPHICS_JS%%",open("tools/graphics.js",encoding="utf-8").read())
notes=open("tools/notes.html",encoding="utf-8").read()
notes=notes.replace("%%COMMENTS%%",open("tools/comments.js",encoding="utf-8").read())
notes=notes.replace("%%SELECTION%%",open("tools/selection.js",encoding="utf-8").read())
notes=notes.replace("%%MARGIN%%",open("tools/margin.js",encoding="utf-8").read())
out=tpl.replace("%%NOTES%%",notes).replace('%%TOC%%',tochtml).replace('%%BODY%%','\n'.join(body))
open('index.html','w',encoding='utf-8').write(out)
print(len(out), len(toc))
