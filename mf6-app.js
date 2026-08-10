(() => {
  'use strict';

  const CUR=window.MF6_CURRICULUM, MATH=window.MF6_MATH;
  if(!CUR || !MATH) throw new Error('MathForge v6 core did not load.');

  const KEY='mathforge.v6';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp=n=>Math.max(0,Math.min(100,n));
  const topicBlank=()=>({learned:false,attempts:0,correct:0,mastery:0,last:0,families:{},streak:0});
  const fresh=()=>({schema:6,xp:0,level:1,shards:0,totalAnswers:0,totalCorrect:0,topics:Object.fromEntries(CUR.CONCEPTS.map(c=>[c.id,topicBlank()])),history:[]});

  function load(){
    try{
      const v6=JSON.parse(localStorage.getItem(KEY)||'null');
      if(v6){const s=fresh();Object.assign(s,v6);for(const c of CUR.CONCEPTS)s.topics[c.id]={...topicBlank(),...(v6.topics?.[c.id]||{})};return s}
      const v5=JSON.parse(localStorage.getItem('mathforge.v5')||'null');
      if(v5){
        const s=fresh();s.xp=v5.xp||0;s.level=v5.level||1;s.shards=v5.shards||0;s.totalAnswers=v5.answers||0;s.totalCorrect=v5.correct||0;
        for(const c of CUR.CONCEPTS){const old=v5.topics?.[c.id];if(!old)continue;const t=s.topics[c.id];t.learned=!!old.learned;t.attempts=old.a||0;t.correct=old.c||0;t.mastery=old.m||0;t.last=old.last||0;t.families=old.families||{}}
        return s;
      }
    }catch(err){console.warn('MathForge v6 migration failed',err)}
    return fresh();
  }
  let state=load();
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch(err){console.warn('MathForge progress is in-memory only.',err)}};
  const topicState=id=>state.topics[id]||(state.topics[id]=topicBlank());
  const known=id=>topicState(id).learned||topicState(id).mastery>=55;
  const ready=id=>CUR.byId[id].prerequisites.every(known);
  const learnedConcepts=()=>CUR.CONCEPTS.filter(c=>topicState(c.id).learned);
  const nextConcept=()=>CUR.CONCEPTS.find(c=>ready(c.id)&&!topicState(c.id).learned)||null;
  const domain=id=>CUR.domainById[CUR.byId[id].domain];

  function score(id,ok,family){
    const s=topicState(id);s.attempts++;if(ok)s.correct++;s.last=Date.now();s.families[family]=(s.families[family]||0)+1;
    const accuracy=s.correct/s.attempts,variety=Math.min(1,Object.keys(s.families).length/3),experience=Math.min(1,s.attempts/14),target=100*(accuracy*.58+variety*.17+experience*.25);
    s.mastery=clamp(Math.round(s.mastery*.72+target*.28));
    if(ok){s.streak++;state.xp+=10+Math.min(15,s.streak*2);state.shards+=1}else s.streak=0;
    state.totalAnswers++;if(ok)state.totalCorrect++;
    while(state.xp>=180+state.level*45){state.xp-=180+state.level*45;state.level++;state.shards+=20}
    state.history.push({time:Date.now(),id,ok,family});state.history=state.history.slice(-200);save();
  }

  function capabilityProfile(){
    const sums={};
    for(const c of CUR.CONCEPTS){const m=topicState(c.id).mastery;for(const cap of c.capabilities){const x=sums[cap]||(sums[cap]={sum:0,n:0});x.sum+=m;x.n++}}
    return Object.entries(sums).map(([id,x])=>({id,value:Math.round(x.sum/x.n)})).sort((a,b)=>b.value-a.value);
  }

  let tab='forge',screen='home',current=null,feedback=null,lesson=null,machine=null,lastConcept=null;
  function chooseAdaptive(){
    const pool=learnedConcepts().filter(c=>ready(c.id));if(!pool.length)return nextConcept()?.id||CUR.CONCEPTS[0].id;
    return pool.map(c=>({id:c.id,score:topicState(c.id).mastery+Math.random()*18+(c.id===lastConcept?20:0)})).sort((a,b)=>a.score-b.score)[0].id;
  }
  function startProblem(id=null){
    const cid=id||chooseAdaptive();if(!topicState(cid).learned){openLesson(cid);return}
    current=MATH.generate(cid,{difficulty:Math.max(1,Math.min(4,1+Math.floor(topicState(cid).mastery/28)))});machine=current.machine?JSON.parse(JSON.stringify(current.machine)):null;feedback=null;lastConcept=cid;screen='problem';tab='forge';render();
  }
  function answer(value){if(!current||feedback)return;const result=MATH.verify(current,value);score(current.conceptId,result.ok,current.family);feedback={ok:result.ok,value,expected:current.answer};render()}
  function nextProblem(){startProblem()}

  function machineAction(key){
    if(!current||!machine||feedback)return;
    const action=MATH.equationActions(machine).find(a=>a.key===key);
    if(!action){feedback={ok:false,value:'Unknown move',reason:'The generated move expired. Try again.'};return render()}
    const result=MATH.applyEquationAction(machine,action);
    if(!result.ok){score(current.conceptId,false,current.family);feedback={ok:false,value:action.label,reason:result.reason,machineMistake:true};return render()}
    machine=result.machine;
    if(machine.solved){score(current.conceptId,true,current.family);feedback={ok:true,value:action.label,reason:`Solved: ${MATH.machineText(machine)}`}}
    else feedback={ok:true,value:action.label,reason:result.reason,stepOnly:true};
    render();
  }
  function continueMachine(){if(feedback?.stepOnly){feedback=null;render()}else nextProblem()}

  function openLesson(id){lesson=MATH.generateLesson(id,{seed:Date.now()%100000});screen='lesson';tab='learn';feedback=null;render()}
  function finishLesson(){const id=lesson.concept.id,s=topicState(id);s.learned=true;s.mastery=Math.max(s.mastery,18);save();lesson=null;startProblem(id)}

  const label=id=>{const s=topicState(id);if(!ready(id)&&!s.learned)return'Locked';if(!s.learned)return'Ready';if(s.mastery>=82)return'Mastered';if(s.mastery>=60)return'Strong';if(s.mastery>=35)return'Building';return'Learning'};
  function top(){return `<header class="mf-top"><button class="brand" data-home><span class="brand-mark">M</span><span><b>MathForge</b><small>Generated mathematics engine</small></span></button><div class="top-stats"><span class="shards">◆ ${state.shards}</span><div class="level-chip">LV ${state.level}<div class="microbar"><i style="width:${Math.min(100,state.xp/(180+state.level*45)*100)}%"></i></div></div></div></header>`}
  function nav(){return `<nav class="mf-nav">${[['forge','⚒'],['learn','▤'],['atlas','◇'],['profile','◎']].map(([id,s])=>`<button data-tab="${id}" class="${tab===id?'active':''}"><span>${s}</span>${id[0].toUpperCase()+id.slice(1)}</button>`).join('')}</nav>`}

  function home(){
    const n=nextConcept(),caps=capabilityProfile().slice(0,5),learned=learnedConcepts().length;
    return `<section class="page"><div class="game-hero"><div class="hero-copy"><div class="tag">● MATH ENGINE V6</div><h1>Problems are generated.<br><em>Correctness is computed.</em></h1><p>The curriculum is curated, but MathForge no longer stores a pile of question-and-answer pairs. Each practice encounter is created from mathematical generators and checked by typed validators.</p><div class="actions"><button class="primary big" data-run>Start adaptive training →</button>${n?`<button class="secondary" data-learn="${n.id}">Learn ${esc(n.name)}</button>`:''}</div></div><div class="hero-orb"><div class="orb-ring a"></div><div class="orb-ring b"></div><div class="orb-core">∞</div><div class="rank-label">${learned}/${CUR.CONCEPTS.length} engine-backed concepts</div></div></div>
      <div class="dashboard-grid"><article class="panel"><div class="eyebrow">ENGINE STATUS</div><h2>${MATH.registry.generators.length} generators · ${MATH.registry.validators.length} validators</h2><p>New values, structures, explanations, equation states, and answer checks are created at runtime.</p><div class="engine-pills">${MATH.registry.validators.map(v=>`<span>${esc(v)}</span>`).join('')}</div></article><article class="panel"><div class="eyebrow">CAPABILITY SIGNAL</div><h2>What your math is becoming</h2>${caps.map(c=>`<div class="cap-row"><span>${esc(c.id.replaceAll('-',' '))}</span><b>${c.value}%</b><div class="microbar"><i style="width:${c.value}%"></i></div></div>`).join('')}</article></div></section>`;
  }

  function conceptCard(c){const s=topicState(c.id),d=domain(c.id),locked=!ready(c.id)&&!s.learned;return `<article class="topic-card ${locked?'locked':''}" style="--accent:${d.color}"><div class="topic-head"><span class="topic-symbol">${d.symbol}</span><span class="status">${label(c.id)}</span></div><h3>${esc(c.name)}</h3><p>${esc(c.description)}</p><div class="needs">${c.prerequisites.length?`Needs: ${c.prerequisites.map(x=>esc(CUR.byId[x].name)).join(', ')}`:'Foundation node'}</div><div class="topic-progress"><i style="width:${s.mastery}%"></i></div><div class="card-actions">${!locked?`<button class="tiny" data-learn="${c.id}">${s.learned?'Regenerate lesson':'Learn'}</button>${s.learned?`<button class="tiny ghost" data-practice="${c.id}">Generate problem</button>`:''}`:''}</div></article>`}
  function learnHub(){return `<section class="page"><div class="eyebrow">GENERATIVE CURRICULUM</div><h1 class="page-title">Learn mathematical capabilities, not question IDs.</h1><p class="lede">A concept definition specifies prerequisites, capabilities, a generator, a validator, and a representation. Worked examples are generated when you open the lesson.</p><div class="topic-grid">${CUR.CONCEPTS.map(conceptCard).join('')}</div></section>`}
  function atlas(){return `<section class="page"><div class="eyebrow">KNOWLEDGE GRAPH</div><h1 class="page-title">Only engine-backed nodes are active.</h1><p class="lede">The old broad roadmap is no longer presented as if every node had a real trainer behind it. v6 expands by adding mathematical capability modules.</p>${CUR.DOMAINS.map(d=>{const cs=CUR.CONCEPTS.filter(c=>c.domain===d.id),avg=Math.round(cs.reduce((s,c)=>s+topicState(c.id).mastery,0)/cs.length);return `<article class="domain-card v6-domain" style="--accent:${d.color}"><div class="domain-top"><div><span class="domain-symbol">${d.symbol}</span><h2>${d.name}</h2></div><div class="ring" style="--p:${avg}"><div><strong>${avg}%</strong><small>mastery</small></div></div></div><div class="node-list">${cs.map(c=>`<button class="node ${ready(c.id)||topicState(c.id).learned?'':'locked'}" ${ready(c.id)||topicState(c.id).learned?`data-learn="${c.id}"`:'disabled'}><span>◆</span><div><b>${c.name}</b><small>${c.generator} → ${c.validator}</small></div></button>`).join('')}</div></article>`}).join('')}</section>`}

  function lessonView(){const c=lesson.concept,d=domain(c.id);return `<section class="page"><div class="lesson-shell" style="--accent:${d.color}"><div class="eyebrow">${esc(d.name)} · GENERATED LESSON</div><h1 class="page-title">${esc(c.name)}</h1><p class="lede">${esc(lesson.principle)}</p><div class="lesson-engine"><span>generator <b>${esc(c.generator)}</b></span><span>validator <b>${esc(c.validator)}</b></span><span>representation <b>${esc(c.lessonModel)}</b></span></div><div class="generated-examples">${lesson.examples.map((e,i)=>`<article class="panel"><div class="eyebrow">GENERATED EXAMPLE ${i+1}</div><h2>${esc(e.prompt)}</h2>${e.steps.map(s=>`<p>${esc(s)}</p>`).join('')}</article>`).join('')}</div><article class="panel independent-preview"><div class="eyebrow">NEXT INDEPENDENT PROBLEM</div><h2>${esc(lesson.independent.machine?MATH.machineText(lesson.independent.machine):lesson.independent.prompt)}</h2><p>This problem was generated separately from the examples above.</p></article><div class="actions"><button class="primary" data-finish-lesson>Start independent practice →</button><button class="secondary" data-tab="learn">Back</button></div></div></section>`}

  function answerBlock(){if(feedback)return feedbackBlock();if(current.validatorId==='equation-machine')return machineBlock();if(current.options)return `<div class="choice-grid">${current.options.map((o,i)=>`<button class="choice" data-answer="${esc(o.key)}"><span>${String.fromCharCode(65+i)}</span>${esc(o.label)}</button>`).join('')}</div>`;return `<form class="answer-form" id="answer-form"><input id="answer-input" autocomplete="off" placeholder="Enter an exact answer (fractions accepted)"><button class="primary">Check</button></form>`}
  function machineBlock(){const actions=MATH.equationActions(machine);return `<div class="equation-machine"><div class="machine-equation">${esc(MATH.machineText(machine))}</div><p>Choose any valid equivalence-preserving move. There can be more than one valid route.</p><div class="choice-grid">${actions.map((a,i)=>`<button class="choice" data-machine="${esc(a.key)}"><span>${String.fromCharCode(65+i)}</span>${esc(a.label)}</button>`).join('')}</div></div>`}
  function feedbackBlock(){const expected=current.validatorId==='integer'||current.validatorId==='rational'?MATH.rational.fmt(current.answer):'';return `<div class="feedback-box ${feedback.ok?'good':'bad'}"><div class="eyebrow">${feedback.ok?'VALID':'NOT VALID'}</div><h2>${feedback.ok?'Mathematically accepted.':'That does not check out.'}</h2>${feedback.reason?`<p>${esc(feedback.reason)}</p>`:''}${!feedback.ok&&expected?`<p>Expected value: <b>${esc(expected)}</b></p>`:''}${current.explanation.map(s=>`<p>${esc(s)}</p>`).join('')}<button class="primary" data-continue>${feedback.stepOnly?'Continue solving →':'Generate next problem →'}</button></div>`}
  function problemView(){const c=CUR.byId[current.conceptId],d=domain(c.id),s=topicState(c.id);return `<section class="page"><div class="problem-card" style="--accent:${d.color}"><div class="problem-top"><span class="problem-domain">${esc(d.name)} · ${esc(c.name)}</span><span class="family">${esc(current.family)} · ${esc(current.generatorId)}</span></div><div class="problem-prompt"><div class="eyebrow">GENERATED ENCOUNTER</div><h1>${esc(current.validatorId==='equation-machine'?MATH.machineText(machine):current.prompt)}</h1><p>Validator: ${esc(current.validatorId)} · mastery ${s.mastery}%</p></div>${answerBlock()}${!feedback&&current.hints?.length?`<div class="support-line"><span>${esc(current.hints[0])}</span></div>`:''}</div></section>`}
  function profile(){const acc=state.totalAnswers?Math.round(state.totalCorrect/state.totalAnswers*100):0,caps=capabilityProfile();return `<section class="page"><div class="eyebrow">MATHEMATICAL CAPABILITY PROFILE</div><h1 class="page-title">Knowledge is only one layer.</h1><div class="profile-grid"><article class="panel"><strong>${state.level}</strong><span>Level</span></article><article class="panel"><strong>${acc}%</strong><span>Accuracy</span></article><article class="panel"><strong>${learnedConcepts().length}</strong><span>Engine-backed concepts</span></article><article class="panel"><strong>${state.totalAnswers}</strong><span>Generated answers</span></article></div><article class="panel capability-panel"><div class="eyebrow">CAPABILITIES</div>${caps.map(c=>`<div class="cap-row large"><span>${esc(c.id.replaceAll('-',' '))}</span><b>${c.value}%</b><div class="microbar"><i style="width:${c.value}%"></i></div></div>`).join('')}</article></section>`}

  function render(){let body;if(screen==='problem')body=problemView();else if(screen==='lesson')body=lessonView();else if(tab==='learn')body=learnHub();else if(tab==='atlas')body=atlas();else if(tab==='profile')body=profile();else body=home();$('#app').innerHTML=`<div class="mf-app v6">${top()}<main>${body}</main>${nav()}</div>`;bind()}
  function bind(){
    $$('[data-home]').forEach(b=>b.onclick=()=>{screen='home';tab='forge';render()});$$('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;screen='home';render()});$$('[data-run]').forEach(b=>b.onclick=()=>startProblem());$$('[data-learn]').forEach(b=>b.onclick=()=>openLesson(b.dataset.learn));$$('[data-practice]').forEach(b=>b.onclick=()=>startProblem(b.dataset.practice));$$('[data-answer]').forEach(b=>b.onclick=()=>answer(b.dataset.answer));$$('[data-machine]').forEach(b=>b.onclick=()=>machineAction(b.dataset.machine));$$('[data-continue]').forEach(b=>b.onclick=()=>feedback?.stepOnly?continueMachine():nextProblem());$$('[data-finish-lesson]').forEach(b=>b.onclick=finishLesson);const form=$('#answer-form');if(form)form.onsubmit=e=>{e.preventDefault();answer($('#answer-input').value)};
  }

  const smoke=MATH.selfTest(12);if(!smoke.ok)throw new Error(`Math engine self-test failed: ${smoke.failures.slice(0,3).join(' | ')}`);
  window.__MF6_READY__=true;render();
})();