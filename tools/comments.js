// No login. A per-note editing key stays in the writer's browser and a non-readable document.
const comments=(()=>{
 const root='projects/selling-river-notes/databases/(default)/documents';
 const prefix='selling-the-river:owner:';
 const random=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('');
 async function call(path,payload){
  const response=await fetch('https://firestore.googleapis.com/v1/'+root+path,{
   method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)
  });
  if(!response.ok)throw new Error(response.status===429?'잠시 후 다시 시도해 주세요.':'댓글 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.');
  return response.json();
 }
 function own(id){try{return !!localStorage.getItem(prefix+id)}catch{return false}}
 async function read(){
  const results=[];
  let startAt;
  do {
   const page=await call(':runQuery',{structuredQuery:{from:[{collectionId:'notes'}],orderBy:[{field:{fieldPath:'updated'},direction:'DESCENDING'},{field:{fieldPath:'__name__'},direction:'DESCENDING'}],limit:200,startAt}});
   const docs=page.map(row=>row.document).filter(Boolean);
   for(const {name,fields:f} of docs){
    const key=name.split('/').pop();
    results.push({key,mine:own(key),chapter:f.chapter.stringValue,index:Number(f.pos.integerValue),quote:f.quote.stringValue,body:f.body.stringValue,time:Date.parse(f.updated.timestampValue)});
   }
   if(docs.length<200)break;
   const last=docs.at(-1);
   startAt={values:[last.fields.updated,{referenceValue:last.name}],before:false};
  }while(true);
  return results;
 }
 async function write(id,n){
  const creating=!id;
  id=id||random(16);
  let secret;
  try{
   if(creating)localStorage.setItem(prefix+id,random(32));
   secret=localStorage.getItem(prefix+id);
  }catch{}
  if(!secret)throw new Error('수정 키를 저장할 수 없습니다. 브라우저의 사이트 데이터 설정을 확인해 주세요.');
  const name=root+'/notes/'+id;
  const stamp=fieldPath=>[{fieldPath,setToServerValue:'REQUEST_TIME'}];
  const note=n?{update:{name,fields:{chapter:{stringValue:n.chapter},pos:{integerValue:String(n.index)},quote:{stringValue:n.quote},body:{stringValue:n.body}}},updateTransforms:stamp('updated'),currentDocument:{exists:!creating}}:{delete:name,currentDocument:{exists:true}};
  await call(':commit',{writes:[
   {update:{name:root+'/keys/'+id,fields:{secret:{stringValue:secret}}},updateTransforms:stamp('touched'),currentDocument:{exists:!creating}},
   note
  ]});
  if(!n)localStorage.removeItem(prefix+id);
  return id;
 }
 return {read,write};
})();
