(function(){
  var KEY='ayami_v1';
  var data={};
  try{ data=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){ data={}; }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(data)); }catch(e){} }
  function pad(n){ return n<10?'0'+n:''+n; }
  function dk(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
  function todayKey(){ return dk(new Date()); }
  function shift(d,n){ var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()); x.setDate(x.getDate()+n); return x; }
  function parseKey(k){ var p=k.split('-'); return new Date(+p[0],+p[1]-1,+p[2]); }
  function diffDays(a,b){ return Math.round((parseKey(b)-parseKey(a))/86400000); }

  function streak(){
    var d=new Date();
    if(!data[dk(d)]) d=shift(d,-1);
    var n=0;
    while(data[dk(d)]){ n++; d=shift(d,-1); }
    return n;
  }
  function best(){
    var keys=Object.keys(data).filter(function(k){return data[k];}).sort();
    var b=0,cur=0,prev=null;
    for(var i=0;i<keys.length;i++){
      if(prev && diffDays(prev,keys[i])===1){ cur++; } else { cur=1; }
      if(cur>b) b=cur;
      prev=keys[i];
    }
    return b;
  }

  var streakNum=document.getElementById('streakNum');
  var bestNum=document.getElementById('bestNum');
  var checkBtn=document.getElementById('checkBtn');
  var checkCap=document.getElementById('checkCap');
  var grid=document.getElementById('grid');
  var dow=document.getElementById('dow');
  var DOW=['أ','ن','ث','ر','خ','ج','س'];

  function render(){
    var t=todayKey();
    var on=!!data[t];
    streakNum.textContent=streak();
    bestNum.textContent=best();
    checkBtn.classList.toggle('on',on);
    checkCap.classList.toggle('on',on);
    checkCap.textContent = on ? 'تم ✓ — دوس لو عايز تلغي' : 'عدّيت النهاردة؟';

    // weekday header aligned to the real weekdays (week starts Sunday)
    dow.innerHTML='';
    for(var i=0;i<7;i++){ var c=document.createElement('div'); c.textContent=DOW[i]; dow.appendChild(c); }

    grid.innerHTML='';
    var start=shift(new Date(),-29);
    var lead=start.getDay(); // 0=Sunday
    for(var b=0;b<lead;b++){ var e=document.createElement('div'); e.className='cell blank'; grid.appendChild(e); }
    for(var n=0;n<30;n++){
      var d=shift(start,n);
      var k=dk(d);
      var cell=document.createElement('div');
      cell.className='cell'+(data[k]?' on':'')+(k===t?' today':'');
      cell.textContent=d.getDate();
      cell.dataset.key=k;
      grid.appendChild(cell);
    }
  }

  function toggle(k){
    if(k>todayKey()) return;
    if(data[k]) delete data[k]; else data[k]=1;
    save(); render();
  }

  checkBtn.addEventListener('click',function(){ toggle(todayKey()); });
  grid.addEventListener('click',function(ev){
    var el=ev.target.closest ? ev.target.closest('.cell') : null;
    if(!el || !el.dataset.key) return;
    toggle(el.dataset.key);
  });
  document.getElementById('resetBtn').addEventListener('click',function(){
    if(confirm('متأكد تحذف كل البيانات؟')){ data={}; save(); render(); }
  });
  document.getElementById('hintBtn').addEventListener('click',function(){
    document.getElementById('hint').classList.toggle('show');
  });
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) render(); });
  window.addEventListener('pageshow',render);
  setInterval(render,60000);

  render();

  if('serviceWorker' in navigator){
    window.addEventListener('load',function(){
      navigator.serviceWorker.register('./sw.js').catch(function(){});
    });
  }
})();
