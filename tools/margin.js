// Google Docs-style comment cards in the right margin. Narrow screens keep the dialog.
const margin=(()=>{
 const book=$('book'), rail=document.createElement('div'), query=matchMedia('(min-width:1180px)');
 rail.id='rail';rail.setAttribute('role','complementary');rail.setAttribute('aria-label','댓글');book.append(rail);
 const threads=new Map();
 let activeKey=null, draft=null, menu=null, raf=0;
 const wide=()=>query.matches;
 const keyOf=(chapter,index,quote)=>chapter+'\n'+index+'\n'+quote;
 const current=()=>activeKey==='draft'?draft:threads.get(activeKey);
 const cards=()=>draft?[...threads.values(),draft]:[...threads.values()];
 const firstRect=range=>[...range.getClientRects()].find(r=>r.width||r.height);
 function when(t){
  const d=new Date(t), now=new Date();
  if(d.toDateString()===now.toDateString())return d.toLocaleTimeString('ko-KR',{hour:'numeric',minute:'2-digit'})+' 오늘';
  return d.toLocaleDateString('ko-KR',{year:d.getFullYear()===now.getFullYear()?undefined:'numeric',month:'long',day:'numeric'});
 }
 function head(parent,n){
  const h=el(parent,'div','','hd');
  const av=el(h,'span',n.mine?'나':'익','av');av.setAttribute('aria-hidden','true');
  av.style.setProperty('--h',n.mine?212:parseInt(n.key.slice(0,4),16)%360);
  const who=el(h,'div','');el(who,'b',n.mine?'나':'익명 독자');
  if(n.time)el(who,'small',when(n.time));
  return h;
 }
 function grow(box){box.style.height='auto';box.style.height=Math.min(box.scrollHeight+2,240)+'px'}
 const keys=(form,escape)=>e=>{
  if(e.isComposing)return;
  if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();form.requestSubmit()}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();escape()}
 };
 // A form whose buttons appear once the reader starts typing, as in Docs.
 function composer(parent,label,placeholder,submit,cancel){
  const form=el(parent,'form','','reply');
  const box=el(form,'textarea','');box.rows=1;box.maxLength=1500;box.placeholder=placeholder;box.setAttribute('aria-label',placeholder);
  const say=el(form,'div','','err');say.setAttribute('role','status');
  const row=el(form,'div','','actions');
  const ok=el(row,'button',label,'primary');ok.type='submit';ok.disabled=true;
  button(row,'취소',()=>cancel(form,box));
  const sync=()=>{ok.disabled=!box.value.trim();grow(box);layout()};
  box.oninput=sync;
  box.onfocus=()=>{if(!form.classList.contains('typing')){form.classList.add('typing');layout()}};
  box.onkeydown=keys(form,()=>cancel(form,box));
  form.onsubmit=async e=>{
   e.preventDefault();const body=box.value.trim();
   if(!body){box.focus();return}
   await submit(body,text=>{say.textContent=text;layout()},form);
  };
  return {form,box,ok};
 }
 function closeMenu(){menu?.remove();menu=null}
 function openMenu(t,n,c,anchor){
  const again=menu?.parentElement===c;closeMenu();if(again)return;
  menu=el(c,'div','','menu');menu.setAttribute('role','menu');
  const item=(label,action,cls)=>{const b=button(menu,label,e=>{e.stopPropagation();closeMenu();action()},cls);b.setAttribute('role','menuitem');return b};
  item('수정',()=>edit(t,n,c)).focus();
  item('삭제',async()=>{
   const ask=t.notes.length>1&&n===t.notes[0]?'이 댓글을 삭제할까요? 답글은 남습니다.':'이 댓글을 삭제할까요?';
   if(confirm(ask)&&await update(n.key,null,t.el,text=>{t.el.querySelector('.err').textContent=text}))flash('댓글을 삭제했습니다.');
  },'danger');
  menu.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();closeMenu();anchor.focus()}};
 }
 function edit(t,n,c){
  activate(t.key);
  const body=c.querySelector('.bd');
  const {form,box,ok}=composer(c,'저장','댓글 수정',async(text,say)=>{
   const value={chapter:n.chapter,label:n.label,index:n.index,quote:n.quote,body:text,time:n.time};
   if(await update(n.key,value,c,say))flash('댓글을 수정했습니다.');
  },()=>{form.replaceWith(body);layout()});
  form.classList.add('typing');box.value=n.body;ok.disabled=false;
  body.replaceWith(form);grow(box);box.focus();box.setSelectionRange(box.value.length,box.value.length);layout();
 }
 function build(t){
  const card=t.el||document.createElement('div');
  card.className='cc';card.tabIndex=0;card.replaceChildren();
  card.setAttribute('aria-label','댓글 '+t.notes.length+'개: '+t.notes[0].quote.slice(0,40));
  t.notes.forEach((n,i)=>{
   const c=el(card,'div','','cm');
   const h=head(c,n);
   if(n.mine){
    const more=button(h,'⋮',e=>{e.stopPropagation();openMenu(t,n,c,more)},'more');
    more.setAttribute('aria-label','댓글 옵션');more.setAttribute('aria-haspopup','menu');
   }
   el(c,'p',n.body,'bd');
   if(i===0&&t.notes.length>1)el(card,'div','답글 '+(t.notes.length-1)+'개','count');
  });
  const root=t.notes[0];
  composer(card,'답글','답글 달기',async(body,say)=>{
   const value={chapter:root.chapter,label:root.label,index:root.index,quote:root.quote,body,time:Date.now()};
   if(await update(null,value,card,say))flash('답글을 저장했습니다.');
  },(form,box)=>{
   if(box.value.trim()&&!confirm('저장하지 않은 답글을 버릴까요?'))return;
   box.value='';grow(box);form.classList.remove('typing');box.blur();layout();
  });
  card.onclick=e=>{if(activeKey!==t.key&&!e.target.closest('.menu'))activate(t.key)};
  card.onkeydown=e=>{if(e.target===card&&e.key==='Enter'){e.preventDefault();activate(t.key);card.querySelector('.reply textarea').focus()}};
  t.el=card;
 }
 function render(){
  const next=new Map();
  for(const n of records){
   if(!n.block?.range)continue;
   const k=keyOf(n.chapter,n.index,n.quote);
   if(!next.has(k))next.set(k,{key:k,range:n.block.range,notes:[]});
   next.get(k).notes.push(n);
  }
  for(const t of next.values()){
   t.notes.sort((a,b)=>a.time-b.time);
   t.sig=t.notes.map(n=>[n.key,n.time,n.body,n.mine].join('\t')).join('\n');
   const old=threads.get(t.key);
   t.el=old?.el;
   if(!old||old.sig!==t.sig)build(t);
   if(!t.el.isConnected)rail.append(t.el);
  }
  for(const [k,t] of threads)if(!next.has(k))t.el.remove();
  threads.clear();next.forEach((t,k)=>threads.set(k,t));
  if(activeKey&&!current())activeKey=null;
  paint();
 }
 function paint(){
  for(const t of cards())t.el.classList.toggle('on',t.key===activeKey);
  if(window.CSS?.highlights&&window.Highlight){
   const t=current();
   if(t){const mark=new Highlight(t.range);mark.priority=1;CSS.highlights.set('current-note',mark)}
   else CSS.highlights.delete('current-note');
  }
  layout();
 }
 function dropDraft(ask){
  if(!draft)return true;
  if(ask&&draft.el.querySelector('textarea').value.trim()&&!confirm('저장하지 않은 댓글을 버릴까요?'))return false;
  draft.el.remove();draft=null;
  if(activeKey==='draft')activeKey=null;
  paint();return true;
 }
 function activate(k){
  if(k===activeKey)return;
  closeMenu();
  const prev=current();
  if(prev&&prev!==draft){
   const form=prev.el.querySelector('.reply.typing');
   if(form&&!form.querySelector('textarea').value.trim())form.classList.remove('typing');
  }
  activeKey=k;
  if(draft&&k!=='draft'&&!draft.el.querySelector('textarea').value.trim()){draft.el.remove();draft=null}
  paint();
 }
 function openDraft(item){
  if(!dropDraft(true))return;
  let range=item.range;
  if(!range){range=document.createRange();range.selectNodeContents(item.node)}
  const card=document.createElement('div');card.className='cc draft';
  head(card,{mine:true});
  const {form,box}=composer(card,'댓글','댓글 입력',async(body,say)=>{
   const value={chapter:item.chapter,label:item.label,index:item.index,quote:item.text,body,time:Date.now()};
   if(await update(null,value,card,say)){
    card.remove();draft=null;activeKey=keyOf(item.chapter,item.index,item.text);
    render();flash('공개 댓글을 저장했습니다.');
   }
  },()=>dropDraft(true));
  form.classList.add('typing');
  el(card,'small','로그인 없이 누구나 읽는 공개 댓글입니다. 개인정보는 적지 마세요.','note');
  card.onclick=()=>{if(activeKey!=='draft')activate('draft')};
  rail.append(card);draft={key:'draft',range,el:card};
  activeKey=null;activate('draft');box.focus({preventScroll:true});
 }
 function open(item){
  const t=threads.get(keyOf(item.chapter,item.index,item.text));
  if(!t)return openDraft(item);
  activate(t.key);t.el.querySelector('.reply textarea').focus({preventScroll:true});
 }
 // Each card sits beside its text. The active card is exact; the others make room around it.
 function layout(){
  rail.hidden=!wide();
  if(rail.hidden)return;
  const base=book.getBoundingClientRect(), chapter=book.querySelector('.chapter');
  if(!chapter)return;
  rail.style.left=chapter.getBoundingClientRect().right-base.left+4+'px';
  const list=[];
  for(const t of cards()){
   const r=firstRect(t.range);
   t.el.hidden=!r;
   if(r)list.push({t,want:r.top-base.top-12,h:t.el.offsetHeight});
  }
  list.sort((a,b)=>a.want-b.want);
  const gap=8, a=list.findIndex(x=>x.t.key===activeKey);
  let y=-Infinity;
  if(a<0)for(const x of list){x.top=Math.max(x.want,y);y=x.top+x.h+gap}
  else{
   list[a].top=list[a].want;y=list[a].top+list[a].h+gap;
   for(let i=a+1;i<list.length;i++){list[i].top=Math.max(list[i].want,y);y=list[i].top+list[i].h+gap}
   y=list[a].top-gap;
   for(let i=a-1;i>=0;i--){list[i].top=Math.min(list[i].want,y-list[i].h);y=list[i].top-gap}
  }
  for(const x of list)x.t.el.style.top=x.top+'px';
 }
 const soon=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(layout)};
 new ResizeObserver(soon).observe(book);
 document.fonts?.ready.then(soon);
 query.addEventListener('change',()=>{layout();position()});
 document.addEventListener('pointerdown',e=>{if(menu&&!e.target.closest('.menu,.more'))closeMenu()},true);
 document.addEventListener('click',e=>{
  if(!wide()||!getSelection().isCollapsed||e.target.closest('#rail,#addNote,dialog,a,button,img,input,textarea,.bar,.drawer'))return;
  const hit=cards().find(t=>[...t.range.getClientRects()].some(r=>e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom));
  activate(hit?hit.key:null);
 });
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!activeKey||dialog.open||e.target.closest?.('textarea'))return;
  activate(null);
 });
 // The margin "add comment" button sits just right of the text, level with the selection.
 function addAt(rect){return {x:book.querySelector('.chapter').getBoundingClientRect().right+4,y:rect.top-6}}
 return {wide,open,render,activate,addAt,key:n=>keyOf(n.chapter,n.index,n.quote)};
})();
