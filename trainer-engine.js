'use strict';

const {T,D,DAY}=MF;
const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x??'').trim().toLowerCase().replaceAll(' ','').replaceAll('−','-').replaceAll('×','*').replaceAll('÷','/').replaceAll('²','^2').replaceAll('³','^3');
const clamp=n=>Math.max(0,Math.min(100,n));
const goal=l=>180+Math.floor(l**1.35*42);
const now=()=>Date.now();
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;

const blank=id=>({
  learned:id==='multiplication',
  u:id==='multiplication'?30:0,
  e:id==='multiplication'?16:0,
  r:id==='multiplication'?22:0,
  m:id==='multiplication'?22:0,
  c:0,a:0,last:0,due:0,int:0,lapses:0,hints:0
});
const calc=s=>(s.m=clamp(Math.round(s.u*.34+s.e*.43+s.r*.23)));

function fresh(){
  return {
    version:3,level:1,xp:0,coins:0,best:0,c:0,a:0,
    topics:Object.fromEntries(MF.topics.map(t=>[t.id,blank(t.id)])),
    history:[]
  };
}
function migrate(o,id){
  const s=blank(id); if(!o)return s;
  const m=o.m??o.mastery??0;
  s.learned=!!o.learned;
  s.u=o.u??o.understanding??(s.learned?Math.max(28,m):0);
  s.e=o.e??o.execution??m;
  s.r=o.r??o.retention??(s.learned?Math.max(18,m*.75):0);
  s.c=o.c||0;s.a=o.a||0;s.last=o.last||0;s.due=o.due||0;
  s.int=o.int??o.intervalDays??0;s.lapses=o.lapses||0;s.hints=o.hints||0;
  calc(s);return s;
}
function load(){
  try{
    for(const k of [MF.KEY,MF.V2,MF.V1]){
      const o=JSON.parse(localStorage.getItem(k)||'null');
      if(!o)continue;
      const state=fresh();
      Object.assign(state,{level:o.level||1,xp:o.xp||0,coins:o.coins||0,best:o.best||0,c:o.c||0,a:o.a||0});
      for(const t of MF.topics)state.topics[t.id]=migrate(o.topics?.[t.id],t.id);
      state.history=Array.isArray(o.history)?o.history.slice(-100):[];
      return state;
    }
  }catch(err){console.warn('MathForge storage read unavailable; using in-memory progress.',err)}
  return fresh();
}

let p=load(),tab='forge',screen='home',run=null,q=null,fb=null,last=null,lesson=null,hint=false,start=0;
function save(){try{localStorage.setItem(MF.KEY,JSON.stringify(p));return true}catch(err){console.warn('MathForge storage write unavailable; progress remains in memory for this session.',err);return false}}
function log(type,id,note=''){p.history.push({time:now(),type,id,note});p.history=p.history.slice(-100)}
function xp(n){p.xp+=n;let ups=0;while(p.xp>=goal(p.level)){p.xp-=goal(p.level);p.level++;p.coins+=30+p.level*2;ups++}return ups}

function domainOpen(id){
  const d=D(id); if(!d)return false;
  if(id==='arithmetic')return true;
  const prior=MF.topics.some(t=>t.domain===d.pre&&p.topics[t.id]?.learned);
  return p.level>=d.level&&(prior||p.level>=d.level+4);
}
const prereqs=id=>T(id)?.pre.every(x=>p.topics[x]?.learned)??false;
const available=id=>{const t=T(id);return !!t&&domainOpen(t.domain)&&prereqs(id)};
const learned=()=>MF.topics.filter(t=>p.topics[t.id]?.learned&&available(t.id));
const due=()=>learned().filter(t=>p.topics[t.id].due&&p.topics[t.id].due<=now());
const nextConcept=()=>MF.topics.find(t=>available(t.id)&&!p.topics[t.id].learned);
const label=id=>{const s=p.topics[id];return !s?.learned?'New':s.m>=85&&s.r>=70?'Mastered':s.m>=60?'Strong':s.m>=35?'Developing':'Learning'};
const support=id=>{const s=p.topics[id];return !s?3:s.u<45?3:s.e<45?2:s.m<75?1:0};

function schedule(s,ok){
  const intervals=[.02,1,3,7,14,30,60];
  if(!ok){s.lapses++;s.int=.02;s.due=now()+.02*DAY;return}
  let i=intervals.findIndex(x=>x>=s.int);if(i<0)i=intervals.length-2;
  s.int=intervals[Math.min(intervals.length-1,i+1)];s.due=now()+s.int*DAY;
}
function score(id,ok,d=2,usedHint=false){
  const s=p.topics[id],before=s.m,g=(1+d*.3)*Math.max(.3,1-s.e/125);
  if(ok){
    s.e=clamp(s.e+g*(usedHint ? .65 : 1));
    s.r=clamp(s.r+(.7+d*.2)*Math.max(.3,1-s.r/125));
  }else{
    s.e=clamp(s.e-(.7+d*.2));
    s.r=clamp(s.r-(.5+d*.15));
  }
  s.a++;if(ok)s.c++;s.last=now();schedule(s,ok);calc(s);return s.m-before;
}

const R=(id,mode,prompt,answer,opts,explain,hintText,strategy,d=2,meta={})=>({
  id,mode,prompt,answer,opts,explain,
  hint:hintText||'Identify what is known, what is unknown, and which relationship connects them.',
  strategy:strategy||'Translate the problem into a mathematical relationship before calculating.',
  d,xp:18+d*8,meta
});

function make(id){
  if(id==='multiplication'){
    const a=rnd(3,15),b=rnd(2,12);
    return R(id,'input',`${a} × ${b}`,String(a*b),null,`${a} equal groups of ${b} give ${a*b}.`,`Think of ${a} groups with ${b} in each.`,'Equal groups → multiply.',1,{add:a+b});
  }
  if(id==='division'){
    const b=rnd(2,10),x=rnd(2,10),a=b*x;
    return R(id,'input',`${a} ÷ ${b}`,String(x),null,`${a}÷${b} asks what times ${b} gives ${a}.`,`Ask: ${b} × ? = ${a}.`,'Use the inverse multiplication fact.',1);
  }
  if(id==='percentages'){
    const pc=[10,20,25,50][rnd(0,3)],base=rnd(2,15)*20,a=pc/100*base;
    return R(id,'input',`What is ${pc}% of ${base}?`,String(a),null,`${pc}%=${pc/100}; multiply by ${base}.`,`Turn ${pc}% into ${pc/100} first.`,'Percent → proportion → multiply.',2,{percentWhole:pc*base});
  }
  if(id==='negative-numbers'){
    const a=rnd(-8,8),b=rnd(-8,8);
    return R(id,'input',`${a} ${b>=0?'+':'−'} ${Math.abs(b)} = ?`,String(a+b),null,'Use sign as direction on the number line.','Imagine the movement from the first number.','Signed movement around zero.',2);
  }
  if(id==='exponents'){
    const a=rnd(2,8),e=rnd(2,4);
    return R(id,'input',`${a}^${e} = ?`,String(a**e),null,`Multiply ${e} copies of ${a}.`,`Write ${a} as a factor ${e} times.`,'Exponent = number of copies.',2,{times:a*e});
  }
  if(id==='linear-equations'){
    const x=rnd(-6,9),a=rnd(2,6),b=rnd(-8,8),r=a*x+b;
    return R(id,'input',`Solve: ${a}x ${b>=0?'+':'−'} ${Math.abs(b)} = ${r}`,String(x),null,`Undo the constant, then divide by ${a}.`,`First undo ${b>=0?'+'+b:'−'+Math.abs(b)} on both sides.`,'Undo operations in reverse order.',2,{stop:r-b,subcoef:r-a});
  }
  if(id==='square-roots'){
    const a=[5,6,7,8,9,10,11,12][rnd(0,7)];
    return R(id,'input',`If c²=${a*a} and c is a length, find c.`,String(a),null,`Take the positive square root: c=${a}.`,`Which positive number squared gives ${a*a}?`,'Square root undoes squaring.',2);
  }
  if(id==='pythagorean'){
    const t=[[3,4,5],[5,12,13],[6,8,10],[8,15,17]][rnd(0,3)],sum=t[0]**2+t[1]**2;
    return R(id,'input',`A right triangle has legs ${t[0]} and ${t[1]}. Find the hypotenuse.`,String(t[2]),null,`${t[0]}²+${t[1]}²=${sum}=c², so c=${t[2]}.`,'Use a²+b²=c², with c opposite the 90° angle.','Identify c → square legs → add → square root.',2,{sum,add:t[0]+t[1]});
  }
  if(id==='function-inputs'){
    const x=rnd(2,7),a=rnd(2,5),b=rnd(-3,5),z=a*x+b;
    return R(id,'input',`f(x)=${a}x ${b>=0?'+':'−'} ${Math.abs(b)}. Find f(${x}).`,String(z),null,`Substitute ${x}: the output is ${z}.`,`Replace every x with ${x}.`,'Input → substitute → evaluate.',2,{input:x});
  }
  if(id==='slope'){
    const m=[-3,-2,-1,1,2,3][rnd(0,5)],x2=rnd(2,5),y1=rnd(-2,3),y2=y1+m*x2;
    return R(id,'input',`Find the slope from (0,${y1}) to (${x2},${y2}).`,String(m),null,`(${y2}−${y1})/(${x2}−0)=${m}.`,'Compute change in y divided by change in x.','Rise/run = Δy/Δx.',2,{reverse:x2/(y2-y1)});
  }
  const t=T(id); if(!t)return make('multiplication');
  const z=t.check;
  const difficulty=Math.min(5,1+Math.floor((MF.domains.findIndex(d=>d.id===t.domain)+1)/3));
  return R(id,'choice',z.p,z.a,z.o,z.e,t.rule,t.steps[0],difficulty);
}

function mistake(v,question=q){
  const m=question?.meta||{},n=Number(v);
  if('add' in m&&n===m.add)return['You added instead of using the required structure.','Look at the relationship being tested; direct addition is not the same operation.'];
  if('times' in m&&n===m.times)return['You multiplied base by exponent.','The exponent counts copies of the base. Expand repeated multiplication.'];
  if('sum' in m&&n===m.sum)return['You found c², not c.','Take the positive square root to recover the side length.'];
  if('stop' in m&&n===m.stop)return['You stopped one step early.','The unknown is still multiplied by its coefficient; divide by it.'];
  if('subcoef' in m&&n===m.subcoef)return['You tried to remove a multiplier by subtraction.','A coefficient multiplies x, so undo it with division.'];
  if('input' in m&&n===m.input)return['You returned the input itself.','Apply the entire function rule after substituting the input.'];
  if('reverse' in m&&Number.isFinite(n)&&Math.abs(n-m.reverse)<1e-9)return['You reversed the slope ratio.','Slope is change in y divided by change in x.'];
  if('percentWhole' in m&&n===m.percentWhole)return['You treated the percent as a whole number.','Divide the percent by 100 before scaling the quantity.'];
  return null;
}
function choose(ex=''){
  const dueIds=new Set(due().map(t=>t.id));
  return learned().map(t=>{
    const s=p.topics[t.id];let v=s.m+Math.random()*14;
    if(dueIds.has(t.id))v-=35;if(s.r<45)v-=8;if(t.id===ex)v+=25;
    return[t.id,v];
  }).sort((a,b)=>a[1]-b[1])[0]?.[0]||'multiplication';
}
function begin(mode='adaptive',id=null){
  if(!learned().length){const n=nextConcept();if(n)return openLesson(n.id)}
  run={mode,selected:id,n:1,total:mode==='review'?Math.max(4,Math.min(10,due().length||4)):12,focus:100,streak:0,best:0,xp:0,coins:0,correct:0,last:'',hint:false};
  const tid=id||(mode==='review'?due()[0]?.id:choose());
  q=make(tid||choose());fb=null;hint=false;start=now();screen='practice';tab='forge';render();
}
function submit(v){
  if(fb)return;v=String(v??'').trim();if(!v)return;
  const ok=norm(v)===norm(q.answer)||(!isNaN(Number(v))&&!isNaN(Number(q.answer))&&Math.abs(Number(v)-Number(q.answer))<1e-9);
  const sec=(now()-start)/1000;
  const mult=(sec<=6?1.18:sec<=14?1.08:1)*(run.hint ? .82 : 1);
  const gain=ok?Math.round(q.xp*(1+Math.min(1.1,run.streak*.07))*mult):0,coins=ok?q.d:0;
  const delta=score(q.id,ok,q.d,run.hint),diag=ok?null:mistake(v,q);
  run.focus=ok?Math.min(100,run.focus+4):Math.max(0,run.focus-24);
  run.streak=ok?run.streak+1:0;run.best=Math.max(run.best,run.streak);run.xp+=gain;run.coins+=coins;run.correct+=ok?1:0;run.last=q.id;
  p.a++;if(ok)p.c++;p.coins+=coins;p.best=Math.max(p.best,run.streak);const ups=xp(gain);
  fb={ok,v,gain,coins,delta,ups,diag};log(ok?'correct':'mistake',q.id,diag?.[0]||'');save();render();
}
function next(){
  if(run.focus<=0||run.n>=run.total){last={...run};screen='summary';q=fb=null;return render()}
  run.n++;let id=run.selected;
  if(!id)id=run.mode==='review'?(due().find(t=>t.id!==run.last)?.id||choose(run.last)):choose(run.last);
  q=make(id);fb=null;hint=false;run.hint=false;start=now();render();
}
function openLesson(id){if(!available(id))return;lesson={id,stage:0,answer:null,ind:null};screen='lesson';tab='learn';render()}
function lessonAnswer(v){
  const t=T(lesson.id),g=lesson.stage===2?t.check:{p:'Which statement best captures the core rule?',a:t.rule,o:[t.rule,t.example,'Ignore the definitions','Always guess from the numbers'],e:'The core rule is the relationship the concept is built around.'};
  lesson.answer={v,ok:norm(v)===norm(g.a),correct:g.a,explain:g.e};render();
}
function independent(v){
  v=String(v??'').trim();if(!v)return;
  const z=lesson.indQ,ok=norm(v)===norm(z.answer)||(!isNaN(Number(v))&&!isNaN(Number(z.answer))&&Math.abs(Number(v)-Number(z.answer))<1e-9);
  lesson.ind={v,ok,answer:z.answer,explain:z.explain,diag:ok?null:mistake(v,z)};render();
}
function finishLesson(){
  const s=p.topics[lesson.id];s.learned=true;s.u=clamp(Math.max(s.u,45)+5);s.e=clamp(Math.max(s.e,15));s.r=clamp(Math.max(s.r,18));s.int=1;s.due=now()+DAY;calc(s);
  const n=lesson.id,ups=xp(55);p.coins+=5;log('learned',n);last={id:n,ups};lesson=null;screen='lessonDone';save();render();
}
