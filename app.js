(()=>{
'use strict';

const KEY='mathforge.v2';
const OLD_KEY='mathforge.v1';

const domains=[
  {id:'arithmetic',name:'Arithmetic',tier:'Foundations',level:1,pre:null,c:'#64f4ac',sym:'×',desc:'Number sense, operations, fractions, ratios, percentages and exponents.'},
  {id:'algebra',name:'Algebra',tier:'Foundations',level:2,pre:'arithmetic',c:'#6dd5ff',sym:'x',desc:'Equations, expressions, factoring and symbolic manipulation.'},
  {id:'geometry',name:'Geometry',tier:'Core Tools',level:4,pre:'algebra',c:'#8ba4ff',sym:'△',desc:'Shape, measurement, right triangles and spatial reasoning.'},
  {id:'functions',name:'Functions',tier:'Core Tools',level:6,pre:'algebra',c:'#ad8cff',sym:'f',desc:'Inputs, outputs, graphs, composition, inverses and behavior.'},
  {id:'trigonometry',name:'Trigonometry',tier:'Core Tools',level:8,pre:'geometry',c:'#d987ff',sym:'θ',desc:'Angles, ratios, identities and periodic relationships.'},
  {id:'probability',name:'Probability & Combinatorics',tier:'Core Tools',level:10,pre:'algebra',c:'#ff8fd4',sym:'P',desc:'Counting, uncertainty and conditional reasoning.'},
  {id:'linear-algebra',name:'Linear Algebra',tier:'University',level:12,pre:'functions',c:'#ff9d9d',sym:'A',desc:'Vectors, matrices, transformations and eigen-structure.'},
  {id:'calculus',name:'Calculus',tier:'University',level:15,pre:'functions',c:'#ffb56b',sym:'∫',desc:'Limits, rates of change, derivatives, integrals and sequences.'},
  {id:'proof',name:'Proof & Logic',tier:'Rigorous Math',level:18,pre:'calculus',c:'#ffd66b',sym:'∴',desc:'Definitions, implication, contradiction, induction and rigorous argument.'},
  {id:'number-theory',name:'Number Theory',tier:'Rigorous Math',level:22,pre:'proof',c:'#f5ef71',sym:'ℤ',desc:'Divisibility, primes, congruences and integer structure.'},
  {id:'real-analysis',name:'Real Analysis',tier:'Advanced',level:28,pre:'proof',c:'#b8ef74',sym:'ε',desc:'Rigorous convergence, continuity, completeness and compactness.'},
  {id:'abstract-algebra',name:'Abstract Algebra',tier:'Advanced',level:34,pre:'proof',c:'#7de59e',sym:'G',desc:'Groups, rings, fields, symmetries and homomorphisms.'},
  {id:'topology',name:'Topology',tier:'Advanced',level:40,pre:'real-analysis',c:'#64e6c7',sym:'≃',desc:'Open sets, continuity, compactness and invariants.'},
  {id:'differential-equations',name:'Differential Equations',tier:'Advanced',level:45,pre:'calculus',c:'#62d9e9',sym:'ẏ',desc:'Systems governed by rates of change.'},
  {id:'complex-analysis',name:'Complex Analysis',tier:'Advanced',level:50,pre:'real-analysis',c:'#70bfff',sym:'i',desc:'Holomorphic functions, complex structure and contour ideas.'},
  {id:'frontier',name:'Frontier Lab',tier:'Research Mode',level:60,pre:'topology',c:'#9e9cff',sym:'?',desc:'Conjecture, counterexample, proof construction and investigation.'}
];

const topics=[
  {id:'multiplication',domain:'arithmetic',name:'Multiplication',pre:[],summary:'Repeated groups and multiplicative structure.',lesson:lessonMultiplication},
  {id:'percentages',domain:'arithmetic',name:'Percentages',pre:['multiplication'],summary:'Parts per hundred and scaling.',lesson:lessonPercentages},
  {id:'exponents',domain:'arithmetic',name:'Exponents',pre:['multiplication'],summary:'Repeated multiplication and powers.',lesson:lessonExponents},
  {id:'linear-equations',domain:'algebra',name:'Linear Equations',pre:['multiplication'],summary:'Undo operations while preserving equality.',lesson:lessonLinearEquations},
  {id:'difference-squares',domain:'algebra',name:'Difference of Squares',pre:['linear-equations','exponents'],summary:'Recognize and factor a²−b².',lesson:lessonDifferenceSquares},
  {id:'right-triangles',domain:'geometry',name:'Right Triangles',pre:['linear-equations'],summary:'Recognize legs, right angles and the hypotenuse.',lesson:lessonRightTriangles},
  {id:'pythagorean',domain:'geometry',name:'Pythagorean Theorem',pre:['right-triangles','exponents'],summary:'Relate the three side lengths of a right triangle.',lesson:lessonPythagorean},
  {id:'function-inputs',domain:'functions',name:'Function Inputs & Outputs',pre:['linear-equations'],summary:'Treat functions as rules mapping inputs to outputs.',lesson:lessonFunctions},
  {id:'composition',domain:'functions',name:'Function Composition',pre:['function-inputs'],summary:'Feed one function result into another.',lesson:lessonComposition},
  {id:'trig-ratios',domain:'trigonometry',name:'Sine, Cosine & Tangent',pre:['right-triangles'],summary:'Compare side lengths relative to an angle.',lesson:lessonTrigRatios},
  {id:'sample-space',domain:'probability',name:'Sample Spaces',pre:['multiplication'],summary:'List and count possible outcomes.',lesson:lessonSampleSpace},
  {id:'determinant-2x2',domain:'linear-algebra',name:'2×2 Determinants',pre:['linear-equations'],summary:'Measure the signed area scaling of a 2×2 transformation.',lesson:lessonDeterminant},
  {id:'rate-change',domain:'calculus',name:'Rate of Change',pre:['function-inputs'],summary:'Understand change in output relative to change in input.',lesson:lessonRateChange},
  {id:'derivatives',domain:'calculus',name:'Derivatives',pre:['rate-change'],summary:'Instantaneous rate of change and tangent slope.',lesson:lessonDerivative},
  {id:'implication',domain:'proof',name:'Implication & Counterexample',pre:['linear-equations'],summary:'Understand what “if P, then Q” actually claims.',lesson:lessonImplication},
  {id:'contraposition',domain:'proof',name:'Contraposition',pre:['implication'],summary:'Prove P→Q by proving ¬Q→¬P.',lesson:lessonContraposition},
  {id:'modular-arithmetic',domain:'number-theory',name:'Modular Arithmetic',pre:['exponents'],summary:'Reason with remainders as a mathematical structure.',lesson:lessonModular},
  {id:'sequence-convergence',domain:'real-analysis',name:'Sequence Convergence',pre:['derivatives','implication'],summary:'Make “approaches a limit” mathematically precise.',lesson:lessonConvergence},
  {id:'groups',domain:'abstract-algebra',name:'Groups',pre:['implication'],summary:'Abstract the structure of reversible operations and symmetry.',lesson:lessonGroups},
  {id:'open-sets',domain:'topology',name:'Open Sets',pre:['sequence-convergence'],summary:'Build topology from neighborhoods rather than distances alone.',lesson:lessonOpenSets},
  {id:'exponential-ode',domain:'differential-equations',name:'Exponential ODEs',pre:['derivatives'],summary:'Model quantities whose rate is proportional to themselves.',lesson:lessonODE},
  {id:'complex-differentiability',domain:'complex-analysis',name:'Complex Differentiability',pre:['sequence-convergence'],summary:'See why differentiability in the complex plane is unusually restrictive.',lesson:lessonComplex},
  {id:'conjecture-lab',domain:'frontier',name:'Conjecture Lab',pre:['contraposition','open-sets'],summary:'Explore patterns, build conjectures and search for counterexamples.',lesson:lessonFrontier}
];

const D=id=>domains.find(d=>d.id===id);
const T=id=>topics.find(t=>t.id===id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x).trim().toLowerCase().replaceAll(' ','').replaceAll('−','-').replaceAll('²','^2').replaceAll('³','^3');
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const goal=l=>180+Math.floor(l**1.35*42);

function fresh(){
  return {
    level:1,xp:0,coins:0,best:0,c:0,a:0,
    topics:Object.fromEntries(topics.map(t=>[t.id,{learned:t.id==='multiplication',mastery:t.id==='multiplication'?8:0,c:0,a:0,last:0}])),
    review:[]
  };
}
function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)||'null');
    if(saved){
      const p={...fresh(),...saved};
      p.topics={...fresh().topics,...(saved.topics||{})};
      return p;
    }
    const old=JSON.parse(localStorage.getItem(OLD_KEY)||'null');
    if(old){
      const p=fresh();
      p.level=old.level||1;p.xp=old.xp||0;p.coins=old.coins||0;p.best=old.best||0;p.c=old.c||0;p.a=old.a||0;
      return p;
    }
  }catch{}
  return fresh();
}
let p=load();
let tab='forge',screen='home',run=null,question=null,feedback=null,last=null,start=0,lesson=null;

function save(){localStorage.setItem(KEY,JSON.stringify(p))}
function domainOpen(id){
  const d=D(id);
  if(p.level<d.level)return false;
  if(!d.pre)return true;
  const prior=topics.filter(t=>t.domain===d.pre);
  return prior.some(t=>p.topics[t.id]?.learned) || p.level>=d.level+4;
}
function topicPrereqsMet(id){return T(id).pre.every(x=>p.topics[x]?.learned)}
function topicAvailable(id){
  const t=T(id);
  return domainOpen(t.domain)&&topicPrereqsMet(id);
}
function learnedTopics(){return topics.filter(t=>p.topics[t.id]?.learned&&topicAvailable(t.id))}
function nextConcept(){
  return topics.find(t=>topicAvailable(t.id)&&!p.topics[t.id].learned) || topics.find(t=>!p.topics[t.id].learned);
}
function masteryLabel(id){
  const s=p.topics[id]; if(!s?.learned)return 'New concept';
  if(s.mastery>=80)return 'Mastered';
  if(s.mastery>=45)return 'Developing';
  return 'Learning';
}
function addXP(x){
  p.xp+=x;let levels=0;
  while(p.xp>=goal(p.level)){p.xp-=goal(p.level);p.level++;p.coins+=30+p.level*2;levels++}
  return levels;
}
function updateMastery(id,ok,d=1){
  const s=p.topics[id];
  const delta=ok?(0.9+d*.35)*Math.max(.3,1-s.mastery/130):-(.25+d*.08);
  s.mastery=Math.max(0,Math.min(100,s.mastery+delta));s.a++;if(ok)s.c++;s.last=Date.now();
  return delta;
}

function makeQuestion(id){
  if(id==='multiplication'){
    const a=rnd(3,18),b=rnd(2,12);
    return q(id,'input',`${a} × ${b}`,String(a*b),null,`${a} groups of ${b} gives ${a*b}.`,18,1);
  }
  if(id==='percentages'){
    const pc=[10,20,25,50][rnd(0,3)],base=rnd(2,20)*20;
    return q(id,'input',`What is ${pc}% of ${base}?`,String(pc/100*base),null,`${pc}% means ${pc}/100. Multiply that by ${base}.`,28,2);
  }
  if(id==='exponents'){
    const a=rnd(2,9),e=rnd(2,4);
    return q(id,'input',`${a}^${e} = ?`,String(a**e),null,`An exponent tells you how many times the base is multiplied by itself.`,30,2);
  }
  if(id==='linear-equations'){
    const x=rnd(-8,12),a=rnd(2,7),b=rnd(-9,9),r=a*x+b;
    return q(id,'input',`Solve: ${a}x ${b>=0?'+':'−'} ${Math.abs(b)} = ${r}`,String(x),null,`Undo the constant first, then divide both sides by ${a}.`,32,2);
  }
  if(id==='difference-squares')return q(id,'choice','Factor x² − 9.','(x − 3)(x + 3)',['(x − 3)(x + 3)','(x − 9)(x + 1)','(x − 3)²','x(x − 9)'],'Recognize x²−3² and use a²−b²=(a−b)(a+b).',38,3);
  if(id==='right-triangles')return q(id,'choice','In a right triangle, which side is the hypotenuse?','The side opposite the 90° angle',['The side opposite the 90° angle','Any vertical side','The shortest side','The side touching the 90° angle twice'],'The hypotenuse is defined by its position: it is opposite the right angle.',28,1);
  if(id==='pythagorean'){
    const triples=[[3,4,5],[5,12,13],[6,8,10],[8,15,17]],t=triples[rnd(0,triples.length-1)];
    return q(id,'input',`A right triangle has legs ${t[0]} and ${t[1]}. Find the hypotenuse.`,String(t[2]),null,`Use a²+b²=c². Here ${t[0]}²+${t[1]}²=${t[2]*t[2]}, so c=${t[2]}.`,38,2);
  }
  if(id==='function-inputs'){
    const x=rnd(2,8),a=rnd(2,5),b=rnd(-4,6);
    return q(id,'input',`f(x)=${a}x ${b>=0?'+':'−'} ${Math.abs(b)}. Find f(${x}).`,String(a*x+b),null,`Replace x with ${x}, then evaluate the rule.`,36,2);
  }
  if(id==='composition')return q(id,'input','f(x)=2x+1 and g(x)=x². Find f(g(3)).','19',null,'Evaluate inside first: g(3)=9. Then feed 9 into f: f(9)=19.',42,3);
  if(id==='trig-ratios')return q(id,'choice','Relative to angle θ, what is sin(θ)?','opposite / hypotenuse',['opposite / hypotenuse','adjacent / hypotenuse','opposite / adjacent','hypotenuse / opposite'],'Sine compares the opposite side with the hypotenuse.',44,3);
  if(id==='sample-space')return q(id,'input','A fair coin is flipped 3 times. How many outcome sequences exist?','8',null,'Each flip has 2 possibilities, so 2×2×2=8.',40,2);
  if(id==='determinant-2x2')return q(id,'input','Find det([[2,1],[3,4]]).','5',null,'For [[a,b],[c,d]], determinant = ad−bc = 8−3 = 5.',50,3);
  if(id==='rate-change')return q(id,'input','A quantity rises from 10 to 22 while time rises from 2 to 6. What is the average rate of change?','3',null,'Change in output is 12 and change in time is 4, so the rate is 12/4=3.',50,3);
  if(id==='derivatives')return q(id,'choice','What does f′(x) describe?','The instantaneous rate of change of f',['The instantaneous rate of change of f','The total area under f','The largest value of f','The inverse of f'],'A derivative measures how rapidly the output is changing at an instant.',60,4);
  if(id==='implication')return q(id,'choice','Which single thing is enough to disprove “If P, then Q”?','One case where P is true and Q is false',['One case where P is true and Q is false','One case where P and Q are both true','One case where P is false','Many examples where Q is true'],'An implication fails exactly when its condition holds but its conclusion fails.',60,3);
  if(id==='contraposition')return q(id,'choice','To prove “if P then Q” by contraposition, what do you prove?','If not Q, then not P',['If not Q, then not P','If Q, then P','If not P, then not Q','P and Q are both true'],'P→Q is logically equivalent to ¬Q→¬P.',66,4);
  if(id==='modular-arithmetic')return q(id,'input','What is 2¹⁰ mod 7?','2',null,'Because 2³≡1 mod 7, 2⁹≡1 and therefore 2¹⁰≡2.',70,4);
  if(id==='sequence-convergence')return q(id,'choice','Which statement captures aₙ→L?','For every ε>0, eventually |aₙ−L|<ε',['For every ε>0, eventually |aₙ−L|<ε','For one ε>0, |aₙ−L|=ε','aₙ eventually equals L','aₙ must be monotone'],'Convergence means every positive tolerance is eventually respected.',84,5);
  if(id==='groups')return q(id,'choice','Which property is required of every group operation?','Associativity',['Associativity','Commutativity','Idempotence','Orderability'],'Groups require associativity; commutativity is optional.',86,5);
  if(id==='open-sets')return q(id,'choice','In standard real-number topology, which set is open?','(0,1)',['(0,1)','[0,1]','{0}','[0,1)'],'Every point of (0,1) has a small interval around it that stays inside the set.',88,5);
  if(id==='exponential-ode')return q(id,'choice','Which family solves y′=ky?','y = Ce^(kx)',['y = Ce^(kx)','y = kx + C','y = Cx^k','y = sin(kx)'],'Differentiating Ce^(kx) gives kCe^(kx)=ky.',90,5);
  if(id==='complex-differentiability')return q(id,'choice','Which equations connect u and v for holomorphic f=u+iv?','Cauchy–Riemann equations',['Cauchy–Riemann equations','Euler–Lagrange equations','Bayes equations','Hamilton equations'],'The Cauchy–Riemann equations encode complex differentiability.',92,5);
  return q(id,'choice','What is the first serious step after noticing a mathematical pattern?','State a precise conjecture and test it',['State a precise conjecture and test it','Assume it is universally true','Only compute larger examples','Ignore possible counterexamples'],'Research starts by turning a pattern into a precise claim that can survive attempts to break it.',100,5);
}
function q(topic,mode,prompt,answer,opts,explain,xp,d){return{topic,mode,prompt,answer,opts,explain,xp,d}}

function beginRun(id='adaptive'){
  const pool=id==='adaptive'?learnedTopics():[T(id)].filter(Boolean);
  if(!pool.length){const n=nextConcept(); if(n){openLesson(n.id);return}}
  run={active:true,n:1,total:12,focus:100,streak:0,best:0,xp:0,coins:0,correct:0,selected:id};
  question=makeQuestion(id==='adaptive'?adaptiveTopic():id);feedback=null;start=Date.now();last=null;screen='practice';tab='forge';render();
}
function adaptiveTopic(){
  const pool=learnedTopics();
  return pool.map(t=>({id:t.id,v:p.topics[t.id].mastery+Math.random()*20})).sort((a,b)=>a.v-b.v)[0]?.id||'multiplication';
}
function submit(v){
  if(feedback)return;
  v=String(v||'').trim();if(!v)return;
  const ok=norm(v)===norm(question.answer)||(!isNaN(Number(v))&&!isNaN(Number(question.answer))&&Math.abs(Number(v)-Number(question.answer))<1e-9);
  const sec=(Date.now()-start)/1000,speed=sec<=6?1.18:sec<=14?1.08:1;
  const xp=ok?Math.round(question.xp*(1+Math.min(1.4,run.streak*.08))*speed):0;
  const coins=ok?question.d:0;
  const delta=updateMastery(question.topic,ok,question.d);
  run.focus=ok?Math.min(100,run.focus+4):Math.max(0,run.focus-28);
  run.streak=ok?run.streak+1:0;run.best=Math.max(run.best,run.streak);run.xp+=xp;run.coins+=coins;run.correct+=ok?1:0;
  p.a++;if(ok)p.c++;p.coins+=coins;p.best=Math.max(p.best,run.streak);const levels=addXP(xp);
  feedback={ok,xp,coins,delta,levels,explain:question.explain,answer:question.answer,submitted:v,speed:ok?(sec<=6?'Quick solve +18%':sec<=14?'Flow bonus +8%':''):''};
  save();render();
}
function nextQuestion(){
  if(run.focus<=0||run.n>=run.total){
    last={...run};run.active=false;screen='summary';question=null;feedback=null;render();return;
  }
  run.n++;question=makeQuestion(run.selected==='adaptive'?adaptiveTopic():run.selected);feedback=null;start=Date.now();render();
}

function openLesson(id){
  lesson={topic:id,stage:0,guided:null};screen='lesson';tab='learn';render();
}
function lessonData(){return T(lesson.topic).lesson()}
function lessonStages(){return ['Concept','Worked example','Guided step','Independent']}
function nextLessonStage(){
  if(lesson.stage<3){lesson.stage++;lesson.guided=null;render();return}
  finishLesson();
}
function prevLessonStage(){if(lesson.stage>0){lesson.stage--;lesson.guided=null;render()}else{screen='home';tab='forge';render()}}
function answerGuided(v){
  const data=lessonData(),g=data.guided;
  const ok=norm(v)===norm(g.answer);
  lesson.guided={v,ok};render();
}
function answerIndependent(v){
  if(lesson.independentFeedback)return;
  v=String(v||'').trim();if(!v)return;
  const iq=lesson.independent;
  const ok=norm(v)===norm(iq.answer)||(!isNaN(Number(v))&&!isNaN(Number(iq.answer))&&Math.abs(Number(v)-Number(iq.answer))<1e-9);
  lesson.independentFeedback={v,ok};render();
}
function finishLesson(){
  const s=p.topics[lesson.topic];s.learned=true;s.mastery=Math.max(s.mastery,12);s.last=Date.now();
  const xp=45;const levels=addXP(xp);p.coins+=4;save();
  const id=lesson.topic;lesson=null;screen='lessonComplete';last={topic:id,xp,levels};render();
}

function lessonBase(title,why,concept,formula,boxes,example,steps,guided){return{title,why,concept,formula,boxes,example,steps,guided}}

function lessonMultiplication(){return lessonBase(
  'Multiplication as structure','Multiplication is more than fast counting. It expresses equal groups, scaling and rectangular structure.',
  'If you have the same amount repeated several times, multiplication compresses that repeated addition into one operation.',
  '4 × 6 means four groups of six.',
  [['Groups','4 groups'],['Size of each group','6 in each'],['Total','24']],
  'Suppose 5 bags each contain 7 stones. Instead of 7+7+7+7+7, write 5×7.',
  ['Identify how many equal groups there are.','Identify the size of each group.','Multiply those two quantities.','Interpret the result in the original situation.'],
  {prompt:'There are 3 boxes with 8 items in each. Which multiplication describes the total?',opts:['3 × 8','3 + 8','8 − 3','8 ÷ 3'],answer:'3 × 8',explain:'Three equal groups of eight are represented by 3×8.'}
)}
function lessonPercentages(){return lessonBase(
  'Percent means “per hundred”','Percentages let you compare quantities on the same 100-part scale.',
  '25% means 25 out of 100, which is the same as 0.25 or one quarter.',
  '25% = 25/100 = 0.25',
  [['Percent','25%'],['Decimal','0.25'],['Fraction','1/4']],
  'To find 25% of 80, multiply 80 by 0.25. The result is 20.',
  ['Turn the percent into a decimal by dividing by 100.','Multiply the quantity by that decimal.','Check whether the result has a sensible size.'],
  {prompt:'What decimal represents 40%?',opts:['0.40','4.0','0.04','40'],answer:'0.40',explain:'40% means 40/100, which equals 0.40.'}
)}
function lessonExponents(){return lessonBase(
  'Exponents compress repeated multiplication','Powers appear everywhere later: algebra, geometry, growth, calculus and complex numbers.',
  'The exponent tells you how many copies of the base are multiplied together.',
  '3⁴ = 3 × 3 × 3 × 3',
  [['Base','3'],['Exponent','4'],['Value','81']],
  'For 2³, multiply three copies of 2: 2×2×2=8.',
  ['Read the base.','Read the exponent as the number of copies.','Multiply the copies of the base.'],
  {prompt:'What does 5³ mean?',opts:['5×5×5','5+5+5','3×3×3×3×3','5×3'],answer:'5×5×5',explain:'The exponent 3 means three copies of the base 5 are multiplied.'}
)}
function lessonLinearEquations(){return lessonBase(
  'Equations are balances','Algebra works because an equation says two expressions have the same value.',
  'You may change an equation without changing its solutions only if you preserve that equality. Doing the same reversible operation to both sides keeps the balance.',
  '4(x+3)=20  → divide both sides by 4',
  [['Goal','Isolate x'],['Rule','Same operation both sides'],['Reason','Preserve equality']],
  'Solve 3x+5=17: subtract 5 from both sides to get 3x=12, then divide both sides by 3 to get x=4.',
  ['Identify the outermost operation affecting x.','Undo that operation on both sides.','Repeat until x stands alone.','Substitute your result back to verify it.'],
  {prompt:'For 5x=30, what operation isolates x?',opts:['Divide both sides by 5','Subtract 5 from the right only','Add 5 to both sides','Multiply both sides by 5'],answer:'Divide both sides by 5',explain:'The 5 multiplies x, so division by 5 is the inverse operation.'}
)}
function lessonDifferenceSquares(){return lessonBase(
  'A pattern worth recognizing','Factoring becomes powerful when you recognize structure instead of expanding everything blindly.',
  'A difference of two perfect squares always splits into a pair of conjugate factors.',
  'a² − b² = (a−b)(a+b)',
  [['First square','a²'],['Second square','b²'],['Factors','a−b and a+b']],
  'x²−9 is x²−3², so it factors as (x−3)(x+3).',
  ['Check that both terms are squares.','Identify their square roots.','Build one minus factor and one plus factor.','Expand mentally to verify the middle terms cancel.'],
  {prompt:'Which expression is a difference of squares?',opts:['x²−16','x²+16','x²−8','x+16'],answer:'x²−16',explain:'Both x² and 16=4² are perfect squares, and they are being subtracted.'}
)}
function lessonRightTriangles(){return lessonBase(
  'Right triangles have special anatomy','Before using formulas, you need to know what the parts of the triangle mean.',
  'A right triangle contains one 90° angle. The two sides that meet at that angle are the legs. The side opposite the 90° angle is the hypotenuse, and it is always the longest side.',
  '90° angle  → opposite side = hypotenuse',
  [['Right angle','Exactly 90°'],['Legs','Meet at the 90° angle'],['Hypotenuse','Opposite the 90° angle']],
  'Imagine an L-shape made by two sides of a triangle. Those two sides are the legs. The diagonal connecting their far ends is the hypotenuse.',
  ['Find the 90° angle first.','Identify the two sides touching that angle: those are the legs.','Look directly across from the 90° angle: that side is the hypotenuse.'],
  {prompt:'Which description identifies the hypotenuse?',opts:['The side opposite the 90° angle','The shortest side','Any horizontal side','Either side touching the 90° angle'],answer:'The side opposite the 90° angle',explain:'The hypotenuse is defined by being opposite the right angle.'}
)}
function lessonPythagorean(){return lessonBase(
  'The Pythagorean relationship','Once you can identify the sides of a right triangle, their lengths are linked by one exact equation.',
  'For every right triangle, the square of one leg plus the square of the other leg equals the square of the hypotenuse.',
  'a² + b² = c²',
  [['a','First leg'],['b','Second leg'],['c','Hypotenuse']],
  'If the legs are 6 and 8: 6²+8²=c² → 36+64=c² → 100=c² → c=10.',
  ['Identify the hypotenuse. Call it c.','Put the two leg lengths into a²+b²=c².','Square the leg lengths and add them.','Take the positive square root because a side length is positive.'],
  {prompt:'A right triangle has legs 3 and 4. What should you calculate first?',opts:['3² + 4²','3 + 4','4² − 3²','3 × 4'],answer:'3² + 4²',explain:'The theorem begins with the squares of the two leg lengths added together.'}
)}
function lessonFunctions(){return lessonBase(
  'A function is a rule','Functions are the language used to describe relationships throughout higher mathematics.',
  'A function takes an allowed input and assigns it exactly one output. Writing f(3) means: feed the input 3 into the rule f.',
  'f(x)=2x+1  ⇒  f(3)=2(3)+1=7',
  [['Input','x'],['Rule','2x+1'],['Output','f(x)']],
  'For f(x)=3x−2, f(5)=3·5−2=13.',
  ['Take the requested input value.','Replace x everywhere in the rule with that value.','Evaluate the resulting expression.'],
  {prompt:'If f(x)=x+4, what does f(6) ask you to do?',opts:['Put 6 in place of x','Multiply f by 6','Set f equal to x','Add 6 to x without substitution'],answer:'Put 6 in place of x',explain:'Function notation tells you which input to feed into the rule.'}
)}
function lessonComposition(){return lessonBase(
  'Functions can feed other functions','Composition lets complex processes be built from simpler rules.',
  'In f(g(x)), evaluate the inside function g first. Its output becomes the input of f.',
  'f(g(x)) = feed g(x) into f',
  [['First','Evaluate g'],['Then','Use that result in f'],['Order','Inside → outside']],
  'If g(3)=9 and f(x)=2x+1, then f(g(3))=f(9)=19.',
  ['Evaluate the innermost function.','Keep its result.','Use that result as the input to the outer function.'],
  {prompt:'For f(g(2)), which function do you evaluate first?',opts:['g','f','Both simultaneously','Neither'],answer:'g',explain:'Composition is evaluated from the inside outward.'}
)}
function lessonTrigRatios(){return lessonBase(
  'Angles determine side ratios','Trigonometry connects angles to proportions in right triangles.',
  'Relative to a chosen acute angle θ: sine compares opposite/hypotenuse, cosine compares adjacent/hypotenuse, tangent compares opposite/adjacent.',
  'sin θ = opposite / hypotenuse',
  [['sin','opposite / hypotenuse'],['cos','adjacent / hypotenuse'],['tan','opposite / adjacent']],
  'If the opposite side is 3 and the hypotenuse is 5, then sin θ=3/5.',
  ['Choose the reference angle.','Label opposite, adjacent and hypotenuse relative to that angle.','Pick the ratio matching the information you need.'],
  {prompt:'Which ratio is cosine?',opts:['adjacent / hypotenuse','opposite / hypotenuse','opposite / adjacent','hypotenuse / adjacent'],answer:'adjacent / hypotenuse',explain:'Cosine compares the adjacent leg with the hypotenuse.'}
)}
function lessonSampleSpace(){return lessonBase(
  'Probability begins with possibilities','Before assigning probabilities, identify what outcomes can actually occur.',
  'A sample space is the set of possible outcomes. When independent stages each have a fixed number of possibilities, multiply the counts.',
  '2 choices × 2 choices × 2 choices = 8 outcomes',
  [['Experiment','3 coin flips'],['Choices each flip','2'],['Total sequences','8']],
  'Two coin flips have HH, HT, TH and TT: four distinct sequences.',
  ['Identify the choices at each stage.','Decide whether order matters.','List outcomes for small cases or multiply counts for structured independent stages.'],
  {prompt:'Two dice each have 6 possible faces. How many ordered pairs are possible?',opts:['36','12','6','18'],answer:'36',explain:'There are 6 choices for the first die and 6 for the second, so 6×6=36.'}
)}
function lessonDeterminant(){return lessonBase(
  'Determinants measure scaling','A determinant is not just a memorized arithmetic rule; geometrically it measures signed area or volume scaling.',
  'For a 2×2 matrix [[a,b],[c,d]], the determinant is ad−bc.',
  'det([[a,b],[c,d]]) = ad − bc',
  [['Main diagonal','a·d'],['Other diagonal','b·c'],['Determinant','ad−bc']],
  'For [[2,1],[3,4]], det=2·4−1·3=8−3=5.',
  ['Multiply the main diagonal entries.','Multiply the other diagonal entries.','Subtract the second product from the first.'],
  {prompt:'For [[a,b],[c,d]], which expression is the determinant?',opts:['ad−bc','ab−cd','ac+bd','ad+bc'],answer:'ad−bc',explain:'The 2×2 determinant is the difference of the two diagonal products.'}
)}
function lessonRateChange(){return lessonBase(
  'Change compared with change','Calculus begins with a simple question: how much does one quantity change when another changes?',
  'Average rate of change divides the change in output by the change in input.',
  'rate = (change in output) / (change in input)',
  [['Output change','Δy'],['Input change','Δx'],['Average rate','Δy / Δx']],
  'If y changes from 10 to 22 while x changes from 2 to 6, the rate is (22−10)/(6−2)=12/4=3.',
  ['Find the final minus initial output.','Find the final minus initial input.','Divide output change by input change.'],
  {prompt:'If y rises by 15 while x rises by 5, what is the average rate?',opts:['3','10','20','75'],answer:'3',explain:'Rate compares the two changes: 15/5=3.'}
)}
function lessonDerivative(){return lessonBase(
  'From average change to instant change','A derivative answers how fast a quantity is changing at one particular input.',
  'Average rate uses two points. A derivative is what the slope approaches as the second point moves arbitrarily close to the first.',
  'f′(x) = instantaneous rate of change',
  [['Geometry','Slope of tangent'],['Motion','Instantaneous velocity'],['Meaning','Local sensitivity']],
  'A position function may have average speed over ten seconds, but its derivative gives velocity at a specific instant.',
  ['Start from the idea of slope between two points.','Move the second point closer to the first.','Study the limiting slope.','Interpret that limiting value in context.'],
  {prompt:'Geometrically, a derivative at a point is most closely connected to what?',opts:['The slope of the tangent line','The total area under the graph','The y-intercept','The maximum x-value'],answer:'The slope of the tangent line',explain:'The derivative is the limiting slope of secant lines, producing the tangent slope.'}
)}
function lessonImplication(){return lessonBase(
  'Proof starts with exact claims','Rigorous mathematics depends on understanding precisely what a statement says and what would make it false.',
  '“If P, then Q” promises that whenever P happens, Q must also happen. A single example with P true and Q false destroys the claim.',
  'P → Q fails only when P is true and Q is false',
  [['Assumption','P'],['Required conclusion','Q'],['Counterexample','P true, Q false']],
  '“If an integer is divisible by 4, then it is even” survives because divisibility by 4 forces a factor of 2.',
  ['Identify the condition P.','Identify the promised conclusion Q.','Try to derive Q from P or search for a case where P holds but Q fails.'],
  {prompt:'What kind of example disproves “If a number is divisible by 6, then it is odd”?',opts:['A number divisible by 6 that is even','Any odd number','A number not divisible by 6','A prime number'],answer:'A number divisible by 6 that is even',explain:'A counterexample must satisfy the condition but violate the conclusion.'}
)}
function lessonContraposition(){return lessonBase(
  'Prove the same claim from the other direction','Sometimes the direct route from P to Q is awkward. Logic gives an equivalent statement that may be easier.',
  'The implication P→Q is logically equivalent to “if not Q, then not P.” This is its contrapositive.',
  'P → Q  ⇔  ¬Q → ¬P',
  [['Original','P → Q'],['Contrapositive','¬Q → ¬P'],['Status','Logically equivalent']],
  'To prove “if n² is even, then n is even,” it can be easier to prove: if n is odd, then n² is odd.',
  ['Negate the conclusion Q.','Negate the assumption P.','Reverse their order.','Prove the new implication.'],
  {prompt:'What is the contrapositive of “If P then Q”?',opts:['If not Q then not P','If Q then P','If not P then not Q','If P then not Q'],answer:'If not Q then not P',explain:'Negate both parts and reverse the direction.'}
)}
function lessonModular(){return lessonBase(
  'Arithmetic with remainders','Modular arithmetic treats numbers as equivalent when they leave the same remainder after division.',
  'Writing a≡b (mod n) means n divides a−b. Informally, a and b land in the same remainder class.',
  '17 ≡ 2 (mod 5)',
  [['17 ÷ 5','remainder 2'],['2 ÷ 5','remainder 2'],['Conclusion','same class mod 5']],
  'Because 17 and 2 differ by 15, a multiple of 5, they are congruent modulo 5.',
  ['Choose the modulus n.','Reduce numbers to their remainders when useful.','Use congruence rules to simplify arithmetic.'],
  {prompt:'Which number is congruent to 14 modulo 5?',opts:['4','3','2','1'],answer:'4',explain:'14 leaves remainder 4 when divided by 5.'}
)}
function lessonConvergence(){return lessonBase(
  '“Gets closer” made rigorous','Analysis replaces intuitive phrases with definitions strong enough to support proofs.',
  'A sequence aₙ converges to L when, no matter how small a positive tolerance ε you demand, all sufficiently late terms stay within ε of L.',
  'for every ε>0, eventually |aₙ−L|<ε',
  [['ε','Requested tolerance'],['Eventually','After some index N'],['Requirement','All later terms stay close']],
  'The sequence 1/n approaches 0 because for any ε>0, choosing n>1/ε guarantees 1/n<ε.',
  ['Someone chooses an arbitrary ε>0.','Find a point N after which the sequence is close enough.','Show every n≥N satisfies the required inequality.'],
  {prompt:'What does “eventually” mean in a convergence definition?',opts:['After some index, every later term has the property','Only infinitely many terms have the property','The sequence becomes exactly equal to the limit','The property holds from the first term'],answer:'After some index, every later term has the property',explain:'Convergence requires a permanent tail of the sequence inside every requested tolerance.'}
)}
function lessonGroups(){return lessonBase(
  'Abstract algebra studies structure','A group captures the common skeleton behind symmetries, rotations, integer addition and many other systems.',
  'A group is a set with an operation satisfying closure, associativity, an identity element and inverses.',
  'closure + associativity + identity + inverses',
  [['Identity','Does nothing'],['Inverse','Undoes an element'],['Associativity','Grouping does not matter']],
  'Integers under addition form a group: 0 is the identity and −n is the inverse of n.',
  ['Identify the set and operation.','Check the result stays in the set.','Check associativity.','Find an identity and an inverse for every element.'],
  {prompt:'Which property is required for every group?',opts:['Associativity','Commutativity','A natural ordering','Every element equals its inverse'],answer:'Associativity',explain:'Groups need associativity, but they do not need commutativity.'}
)}
function lessonOpenSets(){return lessonBase(
  'Topology studies nearness without rigid measurement','Topology keeps ideas like continuity while stripping away unnecessary metric detail.',
  'In the real numbers, an open set has breathing room around each of its points: every point has some small interval around it that remains inside the set.',
  '(0,1) is open in ℝ',
  [['Point','Choose x in the set'],['Neighborhood','Small interval around x'],['Requirement','Neighborhood stays inside']],
  'If x is strictly between 0 and 1, there is some positive distance to both endpoints. Choose a smaller radius and the whole interval stays inside (0,1).',
  ['Pick an arbitrary point in the set.','Measure or reason about how much room exists around it.','Find a neighborhood fully contained in the set.'],
  {prompt:'Why is (0,1) open in the real numbers?',opts:['Every point has a small interval around it still inside (0,1)','It contains its endpoints','It has infinitely many points','Its length is 1'],answer:'Every point has a small interval around it still inside (0,1)',explain:'Openness is about local neighborhoods around every point.'}
)}
function lessonODE(){return lessonBase(
  'Equations for changing systems','Differential equations describe quantities by specifying how their rates of change behave.',
  'The equation y′=ky says the rate of change of y is proportional to y itself.',
  'y′ = ky',
  [['y','Current amount'],['y′','Instantaneous rate'],['k','Proportionality constant']],
  'Exponential functions have exactly this property: differentiating Ce^(kx) gives kCe^(kx).',
  ['Read what the derivative is being compared with.','Look for a function whose derivative has the same form.','Use initial information to determine any constants.'],
  {prompt:'In y′=ky, what does k control?',opts:['The proportional rate of change','The x-intercept only','The number of variables','Whether y is a matrix'],answer:'The proportional rate of change',explain:'k says how strongly the current amount determines its own rate of change.'}
)}
function lessonComplex(){return lessonBase(
  'Complex differentiability is unusually rigid','In the complex plane, approaching a point can happen from infinitely many directions, so differentiability imposes strong consistency conditions.',
  'For f=u+iv to be complex differentiable under suitable regularity, u and v must satisfy the Cauchy–Riemann equations.',
  'uₓ=vᵧ and uᵧ=−vₓ',
  [['u','Real part'],['v','Imaginary part'],['Constraint','Directional consistency']],
  'These equations force the real and imaginary parts to coordinate their local change in a very specific way.',
  ['Split the function into real and imaginary parts.','Compute the relevant partial derivatives.','Check the Cauchy–Riemann relationships.'],
  {prompt:'What do the Cauchy–Riemann equations test?',opts:['Compatibility required for complex differentiability','Whether a number is prime','Whether a sequence is monotone','Whether a matrix is symmetric'],answer:'Compatibility required for complex differentiability',explain:'They encode the consistency needed for a single complex derivative to exist.'}
)}
function lessonFrontier(){return lessonBase(
  'Research starts where the method is not supplied','At the frontier, the challenge is not executing a known recipe. It is discovering what might be true and why.',
  'A productive cycle is: experiment → notice structure → state a precise conjecture → attack it → search for counterexamples → refine → prove or refute.',
  'pattern → conjecture → test → proof/refutation',
  [['Experiment','Generate evidence'],['Conjecture','State a precise claim'],['Proof','Explain why it must hold']],
  'Computing the first 30 cases can suggest a pattern, but no finite list alone proves a universal statement.',
  ['Explore small and extreme cases.','Translate the pattern into a precise statement.','Actively search for counterexamples.','Break the claim into lemmas or invariants.','Prove the final statement or revise it.'],
  {prompt:'After noticing a pattern, what is the strongest next step?',opts:['State a precise conjecture and try to break it','Assume it is true forever','Only compute bigger examples','Hide exceptions'],answer:'State a precise conjecture and try to break it',explain:'Precision and aggressive testing turn a vague pattern into mathematics.'}
)}

function top(){
  return `<header class="top"><button class="brand" data-home><span class="logo">M</span><span><b>MathForge</b><small>Structured mathematical training</small></span></button><div class="stats"><span class="coin">◆ ${p.coins}</span><div class="lvl">LV ${p.level}<div class="bar"><i style="width:${Math.min(100,p.xp/goal(p.level)*100)}%"></i></div></div></div></header>`;
}
function nav(){
  return `<nav class="nav">${[['forge','⚒','Forge'],['learn','◇','Learn'],['atlas','▦','Atlas'],['profile','◎','Profile']].map(x=>`<button data-tab="${x[0]}" class="${tab===x[0]?'active':''}"><span>${x[1]}</span>${x[2]}</button>`).join('')}</nav>`;
}
function home(){
  const n=nextConcept(), learned=learnedTopics(), nx=domains.find(d=>!domainOpen(d.id));
  return `<section class="page">
    <div class="hero"><div class="copy"><div class="tag">● TRAINING SYSTEM ACTIVE</div><h1>Learn mathematics.<br><em>Then forge it into skill.</em></h1><p>MathForge now separates understanding from testing. New ideas are introduced clearly, demonstrated step by step, practiced with guidance, and only then enter your adaptive training pool.</p><div class="actions"><button class="primary" data-start="adaptive">Begin adaptive run →</button><button class="secondary" data-tab="learn">Continue curriculum</button></div></div><div class="orbwrap"><div class="orb"><div class="core">∑</div></div></div></div>
    ${n?`<article class="recommend" style="margin-top:14px"><div class="recommendTop"><div><div class="path">Recommended next concept</div><h2>${esc(T(n.id).name)}</h2><p class="muted" style="margin:0">${esc(T(n.id).summary)}</p></div><button class="primary" data-learn="${n.id}">Learn concept →</button></div></article>`:''}
    <div class="grid2"><article class="panel"><div class="eyebrow">PRACTICE</div><h2>Forge learned concepts</h2><button class="run" data-start="adaptive"><span class="icon">◎</span><span><strong>Adaptive Forge</strong><small>Targets weaker concepts you have already learned.</small></span><b>PLAY</b></button><div class="chips">${learned.slice(0,5).map(t=>`<button class="chip" data-start="${t.id}">${esc(t.name)}<small>${Math.round(p.topics[t.id].mastery)}%</small></button>`).join('')}</div></article>
    <article class="panel"><div class="eyebrow">NEXT DOMAIN</div><h2>${nx?nx.name:'Frontier reached'}</h2><p>${nx?nx.desc:'All current domains are available.'}</p><div class="bar"><i style="width:${nx?Math.min(100,p.level/nx.level*100):100}%"></i></div><p>Level ${p.level}${nx?` · domain access at ${nx.level}`:''}</p></article></div>
    <div class="section"><div class="eyebrow">THE LONG GAME</div><h2>The curriculum is designed to keep climbing.</h2><div class="future">${['calculus','proof','real-analysis','abstract-algebra','topology'].map(id=>{const s=D(id);return`<div style="--c:${s.c}"><small>LV ${s.level}</small><span>${s.sym}</span><b>${s.name}</b></div>`}).join('')}</div></div>
  </section>`;
}
function learnHub(){
  const avail=topics.filter(t=>topicAvailable(t.id)), learned=avail.filter(t=>p.topics[t.id].learned), newOnes=avail.filter(t=>!p.topics[t.id].learned);
  return `<section class="page"><div class="eyebrow">CURRICULUM</div><h1 style="font-size:clamp(34px,4vw,50px);letter-spacing:-.05em;margin:5px 0">Understand first. Perform second.</h1><p class="muted" style="max-width:760px">Every new concept follows the same structure: concept → worked example → guided step → independent practice. Once learned, it joins your adaptive Forge and is revisited until mastery.</p>
    ${newOnes.length?`<div class="tier">READY TO LEARN</div><div class="skillgrid">${newOnes.map(topicCard).join('')}</div>`:''}
    <div class="tier">LEARNED CONCEPTS</div><div class="skillgrid">${learned.map(topicCard).join('')||'<article class="panel"><p>No learned concepts yet.</p></article>'}</div>
  </section>`;
}
function topicCard(t){
  const d=D(t.domain),s=p.topics[t.id],available=topicAvailable(t.id);
  return `<article class="skill ${available?'':'locked'}" style="--c:${d.c}"><div class="skilltop"><span class="node">${d.sym}</span><span class="status">${available?masteryLabel(t.id):'Prerequisite locked'}</span></div><h3>${esc(t.name)}</h3><p>${esc(t.summary)}</p><div class="bar"><i style="width:${s.mastery}%;background:${d.c}"></i></div><div class="actions" style="margin-top:12px"><button class="tiny" data-learn="${t.id}" ${available?'':'disabled'}>${s.learned?'Review lesson':'Learn'} →</button>${s.learned?`<button class="tiny secondaryTiny" data-start="${t.id}">Practice</button>`:''}</div></article>`;
}
function atlas(){
  const tiers=[...new Set(domains.map(d=>d.tier))];
  return `<section class="page"><div class="eyebrow">MATHEMATICAL ATLAS</div><h1 style="font-size:clamp(34px,4vw,50px);letter-spacing:-.05em;margin:5px 0">A dependency graph, not a pile of quizzes.</h1><p class="muted" style="max-width:760px">Domains unlock by progression, but individual concepts also require prerequisite knowledge. Advanced mathematics stays visible so you always know where the path leads.</p>
  ${tiers.map(tier=>`<div class="tier">${tier}</div><div class="skillgrid">${domains.filter(d=>d.tier===tier).map(domainCard).join('')}</div>`).join('')}</section>`;
}
function domainCard(d){
  const open=domainOpen(d.id), ts=topics.filter(t=>t.domain===d.id);
  const avg=ts.length?Math.round(ts.reduce((a,t)=>a+(p.topics[t.id]?.mastery||0),0)/ts.length):0;
  return `<article class="skill ${open?'':'locked'}" style="--c:${d.c}"><div class="skilltop"><span class="node">${d.sym}</span><span class="status">${open?`${avg}% domain mastery`:`Unlock LV ${d.level}`}</span></div><h3>${d.name}</h3><p>${d.desc}</p><div class="topicList">${ts.map(t=>{const a=topicAvailable(t.id),s=p.topics[t.id];return`<div class="topicRow"><div><strong>${t.name}</strong><small>${a?masteryLabel(t.id):`Needs: ${t.pre.map(x=>T(x)?.name||x).join(', ')||'domain access'}`}</small></div><div class="topicActions"><button class="tiny" data-learn="${t.id}" ${a?'':'disabled'}>${s.learned?'Review':'Learn'}</button>${s.learned?`<button class="tiny secondaryTiny" data-start="${t.id}">Train</button>`:''}</div></div>`}).join('')}</div></article>`;
}
function practice(){
  const s=D(T(question.topic).domain),f=feedback,dots=[1,2,3,4,5].map(n=>`<i class="${n<=question.d?'on':''}"></i>`).join('');
  const input=!f&&question.mode==='input'?`<form class="answer" id="form"><input id="ans" autocomplete="off" placeholder="Enter answer"><button class="primary">Strike</button></form>`:'';
  const choices=!f&&question.mode==='choice'?`<div class="choices">${question.opts.map((o,i)=>`<button class="choice" data-choice="${encodeURIComponent(o)}"><span>${String.fromCharCode(65+i)}</span>${esc(o)}</button>`).join('')}</div>`:'';
  const fb=f?`<div class="feedback"><div class="eyebrow" style="color:${f.ok?'#7ef0b5':'#ff7c89'}">${f.ok?'FORGED':'FRACTURED'}</div><h2>${f.ok?'Correct.':'Not quite.'}</h2><p><strong>Your answer:</strong> ${esc(f.submitted)}${f.ok?'':`<br><strong>Correct answer:</strong> ${esc(f.answer)}`}</p><p>${esc(f.explain)}</p>${f.ok?`<div class="rewards"><span>+${f.xp} XP</span><span>+${f.coins} ◆</span><span>+${f.delta.toFixed(1)} mastery</span>${f.speed?`<span>${f.speed}</span>`:''}${f.levels?`<span>LEVEL UP ×${f.levels}</span>`:''}</div>`:''}<button class="primary" data-next>${run.focus<=0||run.n>=run.total?'Finish':'Next encounter'}</button></div>`:'';
  return `<section class="page"><div class="hud"><div><div class="hudline"><span>ENCOUNTER ${run.n}/${run.total}</span><b>${run.streak>1?`🔥 ${run.streak} streak`:`${run.xp} XP`}</b></div><div class="bar"><i style="width:${run.n/run.total*100}%"></i></div></div><div><div class="hudline"><span>FOCUS</span><b>${run.focus}</b></div><div class="bar"><i style="width:${run.focus}%"></i></div></div></div><div class="challenge" style="--c:${s.c}"><div class="meta"><span class="domain">${esc(T(question.topic).name)}</span><span class="dots">${dots}</span></div><div class="prompt"><div><div class="eyebrow">${esc(s.name)}</div><h1>${esc(question.prompt)}</h1></div></div>${input}${choices}${fb}</div><div class="note">Forge tests only concepts already introduced in Learn mode.</div></section>`;
}
function lessonView(){
  const t=T(lesson.topic),d=D(t.domain),data=lessonData(),stage=lesson.stage,labels=lessonStages();
  let body='';
  if(stage===0){
    body=`<div class="lessonStep"><div class="eyebrow">CONCEPT</div><h2>${esc(data.title)}</h2><p>${esc(data.why)}</p><p>${esc(data.concept)}</p><div class="math">${esc(data.formula)}</div><div class="conceptGrid">${data.boxes.map(x=>`<div class="conceptBox"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('')}</div><div class="callout">The goal here is understanding what the objects mean before you try to calculate with them.</div></div>`;
  }else if(stage===1){
    body=`<div class="lessonStep"><div class="eyebrow">WORKED EXAMPLE</div><h2>Watch the structure, not just the answer.</h2><p>${esc(data.example)}</p><div class="steps">${data.steps.map((x,i)=>`<div class="stepLine"><i>${i+1}</i><div>${esc(x)}</div></div>`).join('')}</div></div>`;
  }else if(stage===2){
    const g=data.guided,ans=lesson.guided;
    body=`<div class="lessonStep"><div class="eyebrow">GUIDED STEP</div><h2>Now you participate.</h2><p>${esc(g.prompt)}</p><div class="guidedQuestion"><div class="choices">${g.opts.map((o,i)=>`<button class="choice" data-guided="${encodeURIComponent(o)}" ${ans?'disabled':''}><span>${String.fromCharCode(65+i)}</span>${esc(o)}</button>`).join('')}</div>${ans?`<div class="guidedFeedback"><strong style="color:${ans.ok?'#7ef0b5':'#ff7c89'}">${ans.ok?'Correct.':'Not quite.'}</strong> ${esc(g.explain)}${ans.ok?'':' Correct answer: '+esc(g.answer)}</div>`:''}</div></div>`;
  }else{
    const practiceQ=makeQuestion(t.id);
    lesson.independent=lesson.independent||practiceQ;
    const iq=lesson.independent,ind=lesson.independentFeedback;
    const answerUI=!ind?(iq.mode==='input'
      ?`<form class="answer" id="lesson-independent-form"><input id="lesson-independent-input" autocomplete="off" placeholder="Solve independently"><button class="primary">Check</button></form>`
      :`<div class="choices">${iq.opts.map((o,i)=>`<button class="choice" data-independent="${encodeURIComponent(o)}"><span>${String.fromCharCode(65+i)}</span>${esc(o)}</button>`).join('')}</div>`)
      :`<div class="guidedFeedback"><strong style="color:${ind.ok?'#7ef0b5':'#ff7c89'}">${ind.ok?'Correct — concept ready for practice.':'Not yet.'}</strong> Your answer: ${esc(ind.v)}${ind.ok?'':` · Correct answer: ${esc(iq.answer)}`}<br>${esc(iq.explain)}</div>`;
    body=`<div class="lessonStep"><div class="eyebrow">INDEPENDENT</div><h2>Prove you can use the idea.</h2><p>No step is supplied now. Solve the problem using the structure you just learned.</p><div class="math" style="font-size:30px">${esc(iq.prompt)}</div>${answerUI}<div class="callout">Once you solve this independently, the concept enters your adaptive Forge. Repeated encounters then build mastery.</div></div>`;
  }
  const canNext=stage===2?lesson.guided?.ok:stage===3?lesson.independentFeedback?.ok:true;
  return `<section class="page"><div class="lessonShell" style="--c:${d.c}"><div class="lessonHead"><div><div class="eyebrow" style="color:${d.c}">${esc(d.name)} · ${labels[stage]}</div><h1>${esc(t.name)}</h1><p>${esc(t.summary)}</p></div><div class="lessonProgress">${labels.map((_,i)=>`<i class="${i<=stage?'on':''}"></i>`).join('')}</div></div>${body}<div class="lessonNav"><button class="secondary" data-lesson-back>${stage===0?'Exit':'Back'}</button><button class="primary" data-lesson-next ${canNext?'':'disabled'}>${stage===3?'Complete concept →':'Continue →'}</button></div></div></section>`;
}
function lessonComplete(){
  const t=T(last.topic),d=D(t.domain);
  return `<section class="page"><div class="summary" style="border-color:${d.c}33"><div class="eyebrow" style="color:${d.c}">CONCEPT LEARNED</div><h1>${esc(t.name)} entered your Forge.</h1><p class="muted">You now have the conceptual foundation. Practice will turn that understanding into reliable skill.</p><div class="sumstats"><div><strong>+${last.xp}</strong><small>XP</small></div><div><strong>+4</strong><small>Shards</small></div><div><strong>${Math.round(p.topics[t.id].mastery)}%</strong><small>Starting mastery</small></div></div><div class="actions" style="justify-content:center"><button class="primary" data-start="${t.id}">Practice ${esc(t.name)}</button><button class="secondary" data-tab="learn">Continue curriculum</button></div></div></section>`;
}
function summary(){
  return `<section class="page"><div class="summary"><div class="eyebrow">RUN COMPLETE</div><h1>${last.correct}/${last.total} encounters forged</h1><div class="sumstats"><div><strong>+${last.xp}</strong><small>XP</small></div><div><strong>+${last.coins}</strong><small>Shards</small></div><div><strong>${last.best}</strong><small>Best streak</small></div></div><div class="actions" style="justify-content:center"><button class="primary" data-start="adaptive">New adaptive run</button><button class="secondary" data-tab="learn">Learn something new</button></div></div></section>`;
}
function profile(){
  const acc=p.a?Math.round(p.c/p.a*100):0, learned=topics.filter(t=>p.topics[t.id].learned).length, mastered=topics.filter(t=>p.topics[t.id].mastery>=80).length;
  return `<section class="page"><div class="eyebrow">MATHEMATICAL PROFILE</div><h1 style="font-size:38px;margin:4px 0 24px">Forge Level ${p.level}</h1><div class="profile"><article class="panel statbox"><strong>${p.xp}/${goal(p.level)}</strong><span>XP to next level</span></article><article class="panel statbox"><strong>${acc}%</strong><span>Lifetime accuracy</span></article><article class="panel statbox"><strong>${learned}</strong><span>Concepts learned</span></article><article class="panel statbox"><strong>${mastered}</strong><span>Concepts mastered</span></article></div><article class="panel" style="margin-top:12px"><div class="eyebrow">TRAINING MODEL</div><h2>Knowledge and performance are tracked separately.</h2><p>A concept can be learned but still have low mastery. Learn mode creates understanding; Forge mode measures retrieval and application under increasingly independent conditions. This separation lets advanced mathematics be introduced without pretending you should already know it.</p></article><button class="danger" data-reset>Reset MathForge progress</button></section>`;
}
function render(){
  let body;
  if(screen==='lesson')body=lessonView();
  else if(screen==='practice')body=practice();
  else if(screen==='summary')body=summary();
  else if(screen==='lessonComplete')body=lessonComplete();
  else if(tab==='learn')body=learnHub();
  else if(tab==='atlas')body=atlas();
  else if(tab==='profile')body=profile();
  else body=home();
  document.getElementById('app').innerHTML=`<div class="app">${top()}<main>${body}</main>${nav()}</div>`;
  bind();
  setTimeout(()=>document.querySelector('#ans')?.focus(),0);
}
function bind(){
  document.querySelectorAll('[data-tab]').forEach(e=>e.onclick=()=>{tab=e.dataset.tab;screen='home';run=null;feedback=null;render()});
  document.querySelectorAll('[data-start]').forEach(e=>e.onclick=()=>beginRun(e.dataset.start));
  document.querySelectorAll('[data-learn]').forEach(e=>e.onclick=()=>openLesson(e.dataset.learn));
  document.querySelectorAll('[data-choice]').forEach(e=>e.onclick=()=>submit(decodeURIComponent(e.dataset.choice)));
  document.querySelectorAll('[data-guided]').forEach(e=>e.onclick=()=>answerGuided(decodeURIComponent(e.dataset.guided)));
  document.querySelectorAll('[data-independent]').forEach(e=>e.onclick=()=>answerIndependent(decodeURIComponent(e.dataset.independent)));
  document.querySelector('#lesson-independent-form')?.addEventListener('submit',e=>{e.preventDefault();answerIndependent(document.querySelector('#lesson-independent-input').value)});
  document.querySelector('[data-next]')?.addEventListener('click',nextQuestion);
  document.querySelector('[data-lesson-next]')?.addEventListener('click',nextLessonStage);
  document.querySelector('[data-lesson-back]')?.addEventListener('click',prevLessonStage);
  document.querySelector('[data-home]')?.addEventListener('click',()=>{tab='forge';screen='home';run=null;lesson=null;last=null;render()});
  document.querySelector('#form')?.addEventListener('submit',e=>{e.preventDefault();submit(document.querySelector('#ans').value)});
  document.querySelector('[data-reset]')?.addEventListener('click',()=>{if(confirm('Reset all MathForge progress on this device?')){p=fresh();save();tab='forge';screen='home';run=null;lesson=null;last=null;render()}});
}
render();
})();