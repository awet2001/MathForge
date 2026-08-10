'use strict';

/* MathForge UI v4. Browser-safe global names only. */

function mfHeader(){
  return `<header class="top"><button class="brand" data-home><span class="logo">M</span><span><b>MathForge</b><small>Build mathematical power</small></span></button><div class="stats"><span class="coin">◆ ${p.coins}</span><div class="lvl">LV ${p.level}<div class="bar"><i style="width:${Math.min(100,p.xp/goal(p.level)*100)}%"></i></div></div></div></header>`;
}

function mfNav(){
  const items=[['forge','⚒'],['learn','▤'],['atlas','◇'],['profile','◎']];
  return `<nav class="nav">${items.map(item=>`<button data-tab="${item[0]}" class="${tab===item[0]?'active':''}"><span>${item[1]}</span>${item[0][0].toUpperCase()+item[0].slice(1)}</button>`).join('')}</nav>`;
}

function mfHome(){
  const nextTopic=nextConcept();
  const learnedList=learned();
  const dueList=due();
  const weakest=learnedList.slice().sort((a,b)=>p.topics[a.id].m-p.topics[b.id].m)[0];
  return `<section class="page">
    <div class="hero"><div class="copy"><div class="tag">● YOUR MATH WORLD IS ACTIVE</div><h1>Learn it.<br><em>Forge it into instinct.</em></h1><p>Learn new ideas in small steps, practice them under pressure, revisit them before they fade, and keep climbing toward higher mathematics.</p><div class="actions"><button class="primary" data-run="adaptive">Start a Forge run →</button>${dueList.length?`<button class="secondary" data-run="review">Review due (${dueList.length})</button>`:`<button class="secondary" data-tab="learn">Learn something new</button>`}</div></div><div class="orbwrap"><div class="orb"><div class="core">∑</div></div></div></div>
    ${nextTopic?`<article class="recommend"><div class="recommendTop"><div><div class="path">NEXT UNLOCK</div><h2>${esc(nextTopic.name)}</h2><p class="muted">${esc(nextTopic.idea)}</p></div><button class="primary" data-learn="${nextTopic.id}">Learn →</button></div></article>`:''}
    <div class="grid2">
      <article class="panel"><div class="eyebrow">PLAY</div><h2>Forge learned skills</h2><button class="run" data-run="adaptive"><span class="icon">⚡</span><span><strong>Adaptive Forge</strong><small>Targets weak, forgotten and due concepts.</small></span><b>START</b></button>${learnedList.length>=3?`<button class="run" data-run="mixed"><span class="icon">?</span><span><strong>Mixed Forge</strong><small>No topic label. You identify the method yourself.</small></span><b>MIXED</b></button>`:''}</article>
      <article class="panel"><div class="eyebrow">TRAINER RADAR</div><h2>${weakest?esc(weakest.name):'Build your first skill'}</h2>${weakest?`<p>Current weakest learned concept: ${Math.round(p.topics[weakest.id].m)}%.</p><div class="metricStrip"><span>Understand <b>${Math.round(p.topics[weakest.id].u)}%</b></span><span>Execute <b>${Math.round(p.topics[weakest.id].e)}%</b></span><span>Retain <b>${Math.round(p.topics[weakest.id].r)}%</b></span></div>`:'<p>Complete lessons to fill your Forge with trainable concepts.</p>'}</article>
    </div>
  </section>`;
}

function mfTopicCard(topic){
  const domain=D(topic.domain),state=p.topics[topic.id];
  return `<article class="skill" style="--c:${domain.c}"><div class="skilltop"><span class="node">${domain.sym}</span><span class="status">${label(topic.id)}</span></div><h3>${esc(topic.name)}</h3><p>${esc(topic.idea)}</p>${state.learned?`<div class="mastery3"><span>U <b>${Math.round(state.u)}</b></span><span>E <b>${Math.round(state.e)}</b></span><span>R <b>${Math.round(state.r)}</b></span></div>`:''}<div class="bar"><i style="width:${state.m}%;background:${domain.c}"></i></div><div class="actions miniActions"><button class="tiny" data-learn="${topic.id}">${state.learned?'Review lesson':'Learn'} →</button>${state.learned?`<button class="tiny secondaryTiny" data-focus="${topic.id}">Practice</button>`:''}</div></article>`;
}

function mfLearnHub(){
  const unlocked=MF.topics.filter(topic=>available(topic.id));
  const freshTopics=unlocked.filter(topic=>!p.topics[topic.id].learned);
  const learnedTopics=unlocked.filter(topic=>p.topics[topic.id].learned);
  const dueTopics=due();
  return `<section class="page"><div class="eyebrow">CURRICULUM</div><h1 class="pageTitle">Understand → guide → independence → retention.</h1><p class="muted wide">New mathematics is taught before it is tested. Support fades as you become more reliable.</p>${dueTopics.length?`<div class="tier">REVIEW DUE</div><div class="skillgrid">${dueTopics.map(mfTopicCard).join('')}</div>`:''}${freshTopics.length?`<div class="tier">READY TO LEARN</div><div class="skillgrid">${freshTopics.map(mfTopicCard).join('')}</div>`:''}<div class="tier">LEARNED</div><div class="skillgrid">${learnedTopics.map(mfTopicCard).join('')||'<article class="panel"><p>No learned concepts yet.</p></article>'}</div></section>`;
}

function mfAtlas(){
  const tiers=[...new Set(MF.domains.map(domain=>domain.tier))];
  return `<section class="page"><div class="eyebrow">MATHEMATICAL ATLAS</div><h1 class="pageTitle">See how far the path goes.</h1><p class="muted wide">Every branch has prerequisites. Higher mathematics remains visible even before you are ready for it.</p>${tiers.map(tier=>`<div class="tier">${tier}</div><div class="skillgrid">${MF.domains.filter(domain=>domain.tier===tier).map(domain=>{const domainTopics=MF.topics.filter(topic=>topic.domain===domain.id);const learnedCount=domainTopics.filter(topic=>p.topics[topic.id].learned).length;return `<article class="skill ${domainOpen(domain.id)?'':'locked'}" style="--c:${domain.c}"><div class="skilltop"><span class="node">${domain.sym}</span><span class="status">${domainOpen(domain.id)?`${learnedCount}/${domainTopics.length} learned`:`Unlock LV ${domain.level}`}</span></div><h3>${esc(domain.name)}</h3><div class="topicList">${domainTopics.map(topic=>`<div class="topicRow"><div><strong>${esc(topic.name)}</strong><small>${available(topic.id)?label(topic.id):`Needs: ${topic.pre.map(id=>T(id)?.name||id).join(', ')||'domain access'}`}</small></div>${available(topic.id)?`<button class="tiny" data-learn="${topic.id}">${p.topics[topic.id].learned?'Review':'Learn'}</button>`:''}</div>`).join('')}</div></article>`}).join('')}</div>`).join('')}</section>`;
}

function mfPractice(){
  const topic=T(q.id),domain=D(topic.domain),hidden=run.mode==='mixed',state=p.topics[topic.id],supportLevel=support(topic.id);
  const answerInput=!fb&&q.mode==='input'?`<form class="answer" id="form"><input id="ans" autocomplete="off" placeholder="Enter answer"><button class="primary">Strike</button></form>`:'';
  const answerChoices=!fb&&q.mode==='choice'?`<div class="choices">${q.opts.map((option,index)=>`<button class="choice" data-choice="${encodeURIComponent(option)}"><span>${String.fromCharCode(65+index)}</span>${esc(option)}</button>`).join('')}</div>`:'';
  const help=!fb?`<div class="supportRow">${supportLevel>=2?`<span class="supportTag">Support ${supportLevel}/3 · ${esc(q.strategy)}</span>`:'<span></span>'}<button class="hintBtn" data-hint>${hint?'Hint opened':'Need a hint?'}</button></div>${hint?`<div class="hintBox"><b>Hint</b>${esc(q.hint)}<small>Using help reduces XP a little, not learning credit.</small></div>`:''}`:'';
  const result=fb?`<div class="feedback"><div class="eyebrow" style="color:${fb.ok?'#7ef0b5':'#ff7c89'}">${fb.ok?'FORGED':'FRACTURED'}</div><h2>${fb.ok?'Correct.':'Not quite.'}</h2><p><strong>Your answer:</strong> ${esc(fb.v)}${fb.ok?'':`<br><strong>Correct answer:</strong> ${esc(q.answer)}`}</p><p>${esc(q.explain)}</p>${fb.diag?`<div class="diagnosis"><b>Likely mistake</b><strong>${esc(fb.diag[0])}</strong><p>${esc(fb.diag[1])}</p></div>`:''}${fb.ok?`<div class="rewards"><span>+${fb.gain} XP</span><span>+${fb.coins} ◆</span><span>${fb.delta>=0?'+':''}${fb.delta.toFixed(1)} mastery</span></div>`:''}<button class="primary" data-next>${run.focus<=0||run.n>=run.total?'Finish run':'Next encounter'}</button></div>`:'';
  return `<section class="page"><div class="hud"><div><div class="hudline"><span>${run.mode==='mixed'?'MIXED FORGE':run.mode==='review'?'RETENTION REVIEW':`ENCOUNTER ${run.n}/${run.total}`}</span><b>${run.streak>1?`🔥 ${run.streak} streak`:`${run.xp} XP`}</b></div><div class="bar"><i style="width:${run.n/run.total*100}%"></i></div></div><div><div class="hudline"><span>FOCUS</span><b>${run.focus}</b></div><div class="bar"><i style="width:${run.focus}%"></i></div></div></div><div class="challenge" style="--c:${domain.c}"><div class="meta"><span class="domain">${hidden?'UNLABELED PROBLEM':esc(topic.name)}</span></div><div class="prompt"><div><div class="eyebrow">${hidden?'Recognize the structure yourself':esc(domain.name)}</div><h1>${esc(q.prompt)}</h1></div></div>${answerInput}${answerChoices}${help}${result}</div></section>`;
}

function mfLessonView(){
  const topic=T(lesson.id),domain=D(topic.domain),stage=lesson.stage;
  const stageNames=['Concept','Worked example','Guided I','Guided II','Independent'];
  let body='';
  if(stage===0){
    body=`<div class="lessonStep"><div class="eyebrow">CONCEPT</div><h2>${esc(topic.name)}</h2><p>${esc(topic.idea)}</p><div class="math">${esc(topic.rule)}</div><div class="callout">First understand what the objects and relationship mean. Calculation comes after that.</div></div>`;
  }else if(stage===1){
    body=`<div class="lessonStep"><div class="eyebrow">WORKED EXAMPLE</div><h2>Watch why each step is chosen.</h2><p>${esc(topic.example)}</p><div class="steps">${topic.steps.map((step,index)=>`<div class="stepLine"><i>${index+1}</i><div>${esc(step)}</div></div>`).join('')}</div></div>`;
  }else if(stage===2||stage===3){
    const guided=stage===2?topic.check:{p:'Which statement best captures the reusable rule?',a:topic.rule,o:[topic.rule,topic.example,'Ignore the definitions and guess','The rule changes every problem'],e:'The reusable rule is the relationship behind the examples.'};
    body=`<div class="lessonStep"><div class="eyebrow">${stage===2?'GUIDED I · HIGH SUPPORT':'GUIDED II · LESS SUPPORT'}</div><h2>${esc(guided.p)}</h2><div class="choices">${guided.o.map((option,index)=>`<button class="choice" data-guided="${encodeURIComponent(option)}" ${lesson.answer?'disabled':''}><span>${String.fromCharCode(65+index)}</span>${esc(option)}</button>`).join('')}</div>${lesson.answer?`<div class="guidedFeedback"><strong style="color:${lesson.answer.ok?'#7ef0b5':'#ff7c89'}">${lesson.answer.ok?'Correct.':'Not quite.'}</strong> ${esc(lesson.answer.explain)}${lesson.answer.ok?'':` Correct answer: ${esc(lesson.answer.correct)} <button class="tiny" data-retry-guided>Try again</button>`}</div>`:''}</div>`;
  }else{
    lesson.indQ=lesson.indQ||make(topic.id);
    const independentQuestion=lesson.indQ;
    const input=independentQuestion.mode==='input'?`<form class="answer" id="ind-form"><input id="ind-input" autocomplete="off" placeholder="Solve independently"><button class="primary">Check</button></form>`:`<div class="choices">${independentQuestion.opts.map((option,index)=>`<button class="choice" data-ind="${encodeURIComponent(option)}"><span>${String.fromCharCode(65+index)}</span>${esc(option)}</button>`).join('')}</div>`;
    body=`<div class="lessonStep"><div class="eyebrow">INDEPENDENT</div><h2>Now the scaffolding disappears.</h2><p>Passing unlocks practice. It does not mean permanent mastery; retention must survive later review.</p><div class="math problemMath">${esc(independentQuestion.prompt)}</div>${!lesson.ind?input:`<div class="guidedFeedback"><strong style="color:${lesson.ind.ok?'#7ef0b5':'#ff7c89'}">${lesson.ind.ok?'Correct — ready for practice.':'Not yet.'}</strong> Your answer: ${esc(lesson.ind.v)}${lesson.ind.ok?'':` · Correct: ${esc(lesson.ind.answer)} <button class="tiny" data-retry-ind>Try another</button>`}<br>${esc(lesson.ind.explain)}</div>`}</div>`;
  }
  const canContinue=stage<2||(stage<4?lesson.answer?.ok:lesson.ind?.ok);
  return `<section class="page"><div class="lessonShell" style="--c:${domain.c}"><div class="lessonHead"><div><div class="eyebrow" style="color:${domain.c}">${esc(domain.name)} · ${stageNames[stage]}</div><h1>${esc(topic.name)}</h1></div><div class="lessonProgress">${stageNames.map((_,index)=>`<i class="${index<=stage?'on':''}"></i>`).join('')}</div></div>${body}<div class="lessonNav"><button class="secondary" data-back>${stage?'Back':'Exit'}</button><button class="primary" data-forward ${canContinue?'':'disabled'}>${stage===4?'Complete concept →':'Continue →'}</button></div></div></section>`;
}

function mfLessonDone(){
  const topic=T(last.id),state=p.topics[topic.id];
  return `<section class="page"><div class="summary"><div class="eyebrow">CONCEPT UNLOCKED</div><h1>${esc(topic.name)} entered your Forge.</h1><p class="muted">Now practice turns fresh understanding into reliable skill.</p><div class="sumstats"><div><strong>${Math.round(state.u)}%</strong><small>Understanding</small></div><div><strong>${Math.round(state.e)}%</strong><small>Execution</small></div><div><strong>${Math.round(state.r)}%</strong><small>Retention</small></div></div><button class="primary" data-focus="${topic.id}">Practice it</button></div></section>`;
}

function mfSummary(){
  return `<section class="page"><div class="summary"><div class="eyebrow">RUN COMPLETE</div><h1>${last.correct}/${last.total} encounters forged</h1><div class="sumstats"><div><strong>+${last.xp}</strong><small>XP</small></div><div><strong>+${last.coins}</strong><small>Shards</small></div><div><strong>${last.best}</strong><small>Best streak</small></div></div><div class="actions" style="justify-content:center"><button class="primary" data-run="adaptive">Run again</button><button class="secondary" data-tab="learn">Curriculum</button></div></div></section>`;
}

function mfProfile(){
  const accuracy=p.a?Math.round(p.c/p.a*100):0;
  const learnedList=MF.topics.filter(topic=>p.topics[topic.id].learned);
  const weakest=learnedList.slice().sort((a,b)=>p.topics[a.id].m-p.topics[b.id].m).slice(0,6);
  return `<section class="page"><div class="eyebrow">PLAYER PROFILE</div><h1 class="pageTitle">Forge Level ${p.level}</h1><div class="profile"><article class="panel statbox"><strong>${p.xp}/${goal(p.level)}</strong><span>XP</span></article><article class="panel statbox"><strong>${accuracy}%</strong><span>Accuracy</span></article><article class="panel statbox"><strong>${learnedList.length}</strong><span>Concepts learned</span></article><article class="panel statbox"><strong>${due().length}</strong><span>Review due</span></article></div><article class="panel" style="margin-top:14px"><div class="eyebrow">TRAINING TARGETS</div>${weakest.map(topic=>{const state=p.topics[topic.id];return `<div class="historyRow"><div><strong>${esc(topic.name)}</strong><small>Understand ${Math.round(state.u)} · Execute ${Math.round(state.e)} · Retain ${Math.round(state.r)}</small></div><b>${Math.round(state.m)}%</b></div>`}).join('')}</article><button class="danger" data-reset>Reset trainer progress</button></section>`;
}

function render(){
  let body;
  if(tab==='forge') body=screen==='practice'?mfPractice():screen==='summary'?mfSummary():mfHome();
  else if(tab==='learn') body=screen==='lesson'?mfLessonView():screen==='lessonDone'?mfLessonDone():mfLearnHub();
  else if(tab==='atlas') body=mfAtlas();
  else body=mfProfile();
  const root=document.getElementById('app');
  if(!root) throw new Error('MathForge root element is missing.');
  root.innerHTML=`<div class="app">${mfHeader()}<main>${body}</main>${mfNav()}</div>`;
  mfBind();
  setTimeout(()=>document.querySelector('#ans')?.focus(),0);
}

function mfBind(){
  document.querySelectorAll('[data-tab]').forEach(button=>button.onclick=()=>{tab=button.dataset.tab;screen=tab==='forge'?'home':tab==='learn'?'hub':screen;render()});
  document.querySelectorAll('[data-run]').forEach(button=>button.onclick=()=>begin(button.dataset.run));
  document.querySelectorAll('[data-focus]').forEach(button=>button.onclick=()=>begin('focused',button.dataset.focus));
  document.querySelectorAll('[data-learn]').forEach(button=>button.onclick=()=>openLesson(button.dataset.learn));
  document.querySelectorAll('[data-choice]').forEach(button=>button.onclick=()=>submit(decodeURIComponent(button.dataset.choice)));
  document.querySelector('[data-next]')?.addEventListener('click',next);
  document.querySelector('[data-hint]')?.addEventListener('click',()=>{hint=true;run.hint=true;p.topics[q.id].hints++;save();render()});
  document.querySelector('#form')?.addEventListener('submit',event=>{event.preventDefault();submit(document.querySelector('#ans').value)});
  document.querySelectorAll('[data-guided]').forEach(button=>button.onclick=()=>lessonAnswer(decodeURIComponent(button.dataset.guided)));
  document.querySelector('[data-retry-guided]')?.addEventListener('click',()=>{lesson.answer=null;render()});
  document.querySelectorAll('[data-ind]').forEach(button=>button.onclick=()=>independent(decodeURIComponent(button.dataset.ind)));
  document.querySelector('#ind-form')?.addEventListener('submit',event=>{event.preventDefault();independent(document.querySelector('#ind-input').value)});
  document.querySelector('[data-retry-ind]')?.addEventListener('click',()=>{lesson.ind=null;lesson.indQ=make(lesson.id);render()});
  document.querySelector('[data-forward]')?.addEventListener('click',()=>{if(lesson.stage<4){lesson.stage++;lesson.answer=null;render()}else finishLesson()});
  document.querySelector('[data-back]')?.addEventListener('click',()=>{if(lesson.stage){lesson.stage--;lesson.answer=null;render()}else{screen='hub';tab='learn';render()}});
  document.querySelector('[data-home]')?.addEventListener('click',()=>{tab='forge';screen='home';render()});
  document.querySelector('[data-reset]')?.addEventListener('click',()=>{if(confirm('Reset all MathForge trainer progress?')){p=fresh();save();tab='forge';screen='home';render()}});
}

save();
render();
