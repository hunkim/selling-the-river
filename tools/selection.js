// Use DOM text offsets so inline emphasis and selections spanning paragraphs work.
const add=$('addNote'), chapters=new Map();
let chosen=null;
for(const chapter of document.querySelectorAll('#book .chapter')){
 const label=chapter.querySelector('.cn').textContent+' · '+chapter.querySelector('h2').textContent;
 const group=[];byChapter.set(chapter.id,group);
 for(const node of chapter.querySelectorAll('.ch-h,.txt p,.txt h3,.txt li,.txt figure,.txt .scroll')){
  if(node.parentElement.closest('[data-noteable]'))continue;
  const text=clean(node.textContent).slice(0,2800);
  if(!text)continue;
  const item={node,chapter:chapter.id,label,text,index:group.length};
  node.dataset.noteable='';group.push(item);
  if(node.matches('.scene')){
   const img=node.querySelector('img');
   img.tabIndex=0;img.setAttribute('role','button');img.title='삽화에 댓글 달기';
   img.addEventListener('click',()=>{if(getSelection().isCollapsed)showBlock(item)});
   img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();showBlock(item)}};
  }
 }
 const walker=document.createTreeWalker(chapter,NodeFilter.SHOW_TEXT);
 const spans=[];let text='';
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(node.parentElement.closest('nav')||!node.length)continue;
  spans.push({node,start:text.length});text+=node.data;
 }
 chapters.set(chapter.id,{chapter,label,text,spans,group});
}
function rangeAt(info,start,length){
 const first=info.spans.find(s=>s.start+s.node.length>start);
 const last=info.spans.find(s=>s.start+s.node.length>=start+length);
 if(!first||!last)return null;
 const r=document.createRange();
 r.setStart(first.node,start-first.start);r.setEnd(last.node,start+length-last.start);
 return r;
}
function occurrences(text,quote){
 const hits=[];
 if(quote)for(let i=text.indexOf(quote);i>=0;i=text.indexOf(quote,i+1))hits.push(i);
 return hits;
}
function attach(note){
 const info=chapters.get(note.chapter), {group,text}=info;
 const old=group[note.index];
 const hits=occurrences(text,note.quote);
 let offset=hits.length===1?hits[0]:undefined;
 // 0–499 retain the original paragraph IDs. 500–999 distinguish repeated excerpts.
 if(note.index>=500)offset=hits[note.index-500];
 else if(hits.length>1&&old)offset=hits.find(i=>old.node.contains(rangeAt(info,i,1).startContainer));
 if(offset!==undefined){
  const range=rangeAt(info,offset,note.quote.length);
  return {node:range.startContainer.parentElement,range,chapter:note.chapter,label:info.label,index:note.index,text:note.quote};
 }
 // Keep old whole-block comments with normalized whitespace readable.
 const match=old?.text===note.quote?old:group.find(b=>b.text===note.quote);
 if(!match)return null;
 const range=document.createRange();range.selectNodeContents(match.node);
 return {...match,range};
}
function selection(){
 const sel=getSelection();
 if(dialog.open||!sel?.rangeCount||sel.isCollapsed)return null;
 const range=sel.getRangeAt(0);
 const chapter=(range.commonAncestorContainer.parentElement?.closest('article.chapter')||
  range.commonAncestorContainer.closest?.('article.chapter'));
 if(!chapter)return null;
 const nav=chapter.querySelector('nav');
 if(nav&&range.intersectsNode(nav))return null;
 const info=chapters.get(chapter.id),raw=range.toString(),text=raw.trim();
 if(!text)return null;
 const before=document.createRange();before.selectNodeContents(chapter);
 before.setEnd(range.startContainer,range.startOffset);
 const start=before.toString().length+raw.length-raw.trimStart().length;
 const hits=occurrences(info.text,text);
 const first=rangeAt(info,start,1);
 if(!first||!hits.includes(start))return null;
 const item=info.group.find(b=>b.node.contains(first.startContainer));
 const index=hits.length>1?500+hits.indexOf(start):(item?.index??0);
 return {range:range.cloneRange(),chapter:chapter.id,label:info.label,text,index};
}
function position(){
 if(!chosen||dialog.open){add.hidden=true;return}
 const rects=chosen.range.getClientRects();
 const last=Array.from(rects).reverse().find(r=>r.bottom>52&&r.top<innerHeight&&r.width);
 if(!last){add.hidden=true;return}
 add.hidden=false;
 add.classList.toggle('side',margin.wide());
 if(margin.wide()){
  const first=Array.from(rects).find(r=>r.bottom>52&&r.top<innerHeight&&r.width),{x,y}=margin.addAt(first);
  add.style.left=x+'px';add.style.top=Math.max(58,y)+'px';return;
 }
 const x=last.right+10, y=last.bottom+10;
 add.style.left=Math.max(8,Math.min(innerWidth-add.offsetWidth-8,x))+'px';
 add.style.top=Math.max(56,y+add.offsetHeight<innerHeight-8?y:last.top-add.offsetHeight-10)+'px';
}
function compose(){
 if(!chosen)return;
 if(chosen.text.length>2800||chosen.index>=1000){flash('조금 더 짧거나 구체적인 문구를 선택해 주세요.');return}
 const ref=chosen;chosen=null;add.hidden=true;
 getSelection().removeAllRanges();showBlock(ref);
}
add.onpointerdown=e=>e.preventDefault();
add.onmousedown=e=>e.preventDefault();
add.onclick=compose;
document.addEventListener('selectionchange',()=>{
 if(document.activeElement===add&&!getSelection().rangeCount)return;
 chosen=selection();
 if(chosen&&margin.wide())margin.activate(null);
 position();
});
window.addEventListener('scroll',position,{passive:true,capture:true});
window.addEventListener('resize',position);
document.addEventListener('keydown',e=>{
 if(dialog.open)return;
 if(e.key==='Escape'){chosen=null;add.hidden=true}
 if((e.ctrlKey||e.metaKey)&&e.altKey&&e.code==='KeyM'&&(chosen=selection())){
  e.preventDefault();compose();
 }
});
$('book').addEventListener('click',e=>{
 if(margin.wide()||!getSelection().isCollapsed||e.target.closest('img,a,button'))return;
 for(const n of records){
  if(!n.block?.range||!e.target.closest('#'+n.chapter))continue;
  if([...n.block.range.getClientRects()].some(r=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)){
   showBlock(n.block);break;
  }
 }
});
function refresh(){
 if(window.CSS?.highlights&&window.Highlight){
  const marks=new Highlight();
  for(const n of records)if(n.block?.range)marks.add(n.block.range);
  CSS.highlights.set('comments',marks);
 }
 inbox.textContent='댓글'+(records.length?' '+records.length:' 보기');
 margin.render();
}
