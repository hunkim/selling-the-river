// Changing figures stay outside the text offsets used for sentence comments.
(() => {
 const fmt = n => n.toLocaleString('ko-KR',{maximumFractionDigits:2});
 const balance = (n, unit, even, over, under) => n === 0 ? even : fmt(Math.abs(n))+unit+' '+(n>0?over:under);
 // title, control, input range, display unit, two series, explanation, calculation
 const models = {
  3:['1천 권을 미리 찍었다면','팔린 책','권',[0,1000,1,429],'원',['총비용','판매대금'],'한 권에 7천 원씩 429권을 팔아야 인쇄비 300만 원을 모두 회수한다.',n=>[3000000,7000*n,balance(7000*n-3000000,'원','인쇄비 전액 회수','인쇄비를 빼고 남음','더 받아야 인쇄비 회수')]],
  4:['얼음이 몇 덩이 남아야 할까','녹은 얼음','덩이',[0,100,1,20],'달러',['운송비','판매대금'],'100덩이를 싣고 도착한 얼음을 한 덩이에 1달러씩 판다. 얼음을 떠서 보관한 비용은 따로 든다.',n=>[60,100-n,balance(40-n,'달러','뱃삯만 충당','뱃삯을 내고 남음','뱃삯에 부족')]],
  6:['할인표를 팔면 매출이 늘어날까','할인표로 바꾼 기존 승객','명',[0,70,1,15],'달러',['할인 전 매출','할인 후 매출'],'새 승객 30명은 100달러씩 낸다. 기존 승객이 할인표로 바꿀 때마다 200달러씩 줄어든다.',n=>[21000,24000-200*n,n===15?'매출이 같다':fmt(Math.abs(3000-200*n))+'달러 '+(n<15?'증가':'감소')]],
  7:['비싼 반지만 팔면 더 남을까','600만 원짜리 판매량','개',[0,100,1,50],'만 원',['지난달 · 개당 100만 원 × 100개','이번 달 · 개당 150만 원 × 판매량'],'반지 값에서 재료비와 세공비를 뺀 금액이다. 월세와 직원 월급은 두 달 모두 같다.',n=>[10000,150*n,'지난달보다 '+fmt(Math.abs(150*n-10000))+'만 원 '+(150*n>10000?'더 남는다':'덜 남는다')]],
  10:['몇 번째 면도날부터 돈이 남을까','같은 회사에서 산 면도날','개',[0,20,1,6],'원',['손잡이에서 본 손해','면도날에서 남긴 돈'],'면도날 하나에 500원씩 남는 가상의 계약이다.',n=>[3000,n*500,balance(n*500-3000,'원','손잡이에서 본 손해를 모두 메움','남음','손해')]],
  11:['복사한 장수와 청구액','한 달 복사량','장',[0,12000,100,3000],'달러',['기본료','초과 요금'],'2천 장을 넘을 때만 한 장에 4센트씩 더 낸다.',n=>{const extra=Math.max(n-2000,0)*.04;return [95,extra,'이번 달 청구액 '+fmt(95+extra)+'달러']}],
  12:['서버를 몇 달이나 더 써야 할까','서버 100대가 필요한 기간','개월',[0,12,1,1],'만 원',['100대 연중 보유','필요한 만큼 임대'],'나머지 달에는 10대만 쓴다. 한 대의 월 보유 비용은 2만 원, 임대료는 5만 원이다.',n=>[2400,600+450*n,n===4?'연간 비용이 같다':(n<4?'임대하면 ':'보유하면 ')+fmt(Math.abs(1800-450*n))+'만 원 절약']],
  14:['배 100척의 보험을 맡았다면','침몰한 배','척',[0,100,1,3],'파운드',['받은 보험료','지급할 보험금'],'한 척당 50파운드를 받고 침몰하면 1천 파운드를 지급한다. 운영비는 제외했다.',n=>[5000,n*1000,balance(5000-n*1000,'파운드','보험료와 보험금이 같다','남음','손해')]],
  17:['무료 게임의 운영비를 누가 낼까','1천 명 중 결제한 손님','명',[0,1000,1,50],'원',['전체 운영비','결제액 합계'],'한 달 운영비는 손님 한 명당 100원이다. 결제한 손님은 한 달에 2천 원씩 쓴다.',n=>[100000,n*2000,balance(n*2000-100000,'원','월 운영비 충당','흑자','적자')]],
  20:['100석 중 몇 석을 빌려줘야 할까','사용 중인 자리','석',[0,100,1,80],'만 원',['건물주에게 내는 월세','회원에게 받는 월 이용료'],'한 자리당 월 125만 원이다. 인건비와 관리비를 더하면 본전을 찾는 데 더 많은 손님이 필요하다.',n=>[10000,125*n,balance(125*n-10000,'만 원','월세만 충당','월세를 내고 남음','월세에 부족')]],
  21:['문의가 다시 열리면 청구액은','처리한 700건 중 다시 열린 문의','건',[0,700,1,100],'달러',['처음 처리한 건 기준','재문의 제외 기준'],'해결 한 건에 1달러로 가정한다. 재문의는 첫 문의와 같은 문제에 한한다.',n=>[700,700-n,'두 계약의 차이 '+fmt(n)+'달러']],
  23:['100번 뽑으면 한 번은 나올까','뽑은 횟수','번',[1,500,1,100],'%',['한 번도 나오지 않을 확률','한 번 이상 나올 확률'],'매번 독립적으로 1% 확률이다. 이전에 몇 번 빗나갔든 바로 다음 한 번의 확률은 그대로 1%다.',n=>{const miss=100*.99**n;return [miss,100-miss,'지출 합계 '+fmt(n*300)+'엔']}],
  25:['기사 이용료를 월정액으로 받는다면','한 달 동안 가져간 횟수','만 번',[0,600,10,300],'만 원',['월정액 계약','한 번에 1원씩 받는 계약'],'이용량이 변할 때 수입이 흔들리는 쪽은 어느 신문사일까?',n=>[300,n,n===300?'수입이 같다':(n<300?'월정액이 ':'건별 계약이 ')+fmt(Math.abs(300-n))+'만 원 더 많다']]
 };
 for(const host of document.querySelectorAll('[data-calc]')){
  const [title,label,suffix,[min,max,step,start],unit,series,hint,calc]=models[host.dataset.calc];
  const root=host.attachShadow({mode:'open'});
  root.innerHTML='<style>'+document.getElementById('charts').textContent+'</style>'+
   '<aside class="diagram"><small>숫자를 바꿔 보세요</small><strong>'+title+'</strong>'+
   '<label for="slider">'+label+'<output for="slider"></output></label>'+
   '<input id="slider" type="range" aria-label="'+label+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+start+'">'+
   '<div aria-live="polite" aria-atomic="true">'+series.map(s=>'<div class="quantity">'+s+'<b></b></div><div class="track"><i></i></div>').join('')+
   '<div class="balance"></div></div><div class="why">'+hint+'</div></aside>';
  const input=root.querySelector('input'), bars=root.querySelectorAll('i'), nums=root.querySelectorAll('b');
  function render(){
   const n=input.valueAsNumber, values=calc(n);
   const scale=unit==='%'?100:Math.max(1,values[0],values[1]);
   root.querySelector('output').textContent=fmt(n)+suffix;
   input.setAttribute('aria-valuetext',fmt(n)+suffix);
   bars.forEach((bar,i)=>{
    bar.style.width=100*values[i]/scale+'%';
    nums[i].textContent=fmt(values[i])+unit;
   });
   root.querySelector('.balance').textContent=values[2];
  }
  input.addEventListener('input',render);
  render();
 }
})();
