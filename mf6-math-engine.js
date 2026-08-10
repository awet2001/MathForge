(() => {
  'use strict';

  const CUR = window.MF6_CURRICULUM;
  if (!CUR) throw new Error('MathForge v6 curriculum did not load.');

  const abs = Math.abs;
  const gcd = (a,b) => { a=abs(Math.trunc(a)); b=abs(Math.trunc(b)); while (b) [a,b]=[b,a%b]; return a||1; };
  const rat = (n,d=1) => {
    if (!Number.isFinite(n) || !Number.isFinite(d) || d===0) throw new Error('Invalid rational');
    n=Math.trunc(n); d=Math.trunc(d);
    if (d<0) { n=-n; d=-d; }
    const g=gcd(n,d); return {n:n/g,d:d/g};
  };
  const add = (a,b) => rat(a.n*b.d+b.n*a.d,a.d*b.d);
  const sub = (a,b) => rat(a.n*b.d-b.n*a.d,a.d*b.d);
  const mul = (a,b) => rat(a.n*b.n,a.d*b.d);
  const div = (a,b) => { if (b.n===0) throw new Error('Division by zero'); return rat(a.n*b.d,a.d*b.n); };
  const neg = a => rat(-a.n,a.d);
  const eq = (a,b) => a.n===b.n && a.d===b.d;
  const isZero = a => a.n===0;
  const fmt = a => a.d===1 ? String(a.n) : `${a.n}/${a.d}`;
  const toNumber = a => a.n/a.d;

  function parseRational(value) {
    const raw=String(value??'').trim().replace('−','-').replace(',','.');
    if (!raw) return null;
    if (/^[+-]?\d+\s*\/\s*[+-]?\d+$/.test(raw)) {
      const [n,d]=raw.split('/').map(Number); if (d===0) return null; return rat(n,d);
    }
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw)) {
      if (!raw.includes('.')) return rat(Number(raw),1);
      const sign=raw.startsWith('-')?-1:1, clean=raw.replace(/^[+-]/,'');
      const [w,f='']=clean.split('.');
      const den=10**f.length, num=(Number(w||0)*den+Number(f||0))*sign;
      return rat(num,den);
    }
    return null;
  }

  function seeded(seed) {
    let x=(seed|0)||0x9e3779b9;
    return () => {
      x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
      return ((x>>>0)%1000000)/1000000;
    };
  }
  const liveRng = () => Math.random();
  const int = (rng,a,b) => Math.floor(rng()*(b-a+1))+a;
  const pick = (rng,a) => a[int(rng,0,a.length-1)];
  const nonZero = (rng,a,b) => { let x=0; while(x===0) x=int(rng,a,b); return x; };
  const shuffle = (rng,a) => { const out=[...a]; for(let i=out.length-1;i>0;i--){const j=int(rng,0,i);[out[i],out[j]]=[out[j],out[i]]} return out; };
  const signTerm = n => n<0 ? `− ${abs(n)}` : `+ ${n}`;
  const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;

  function problem(conceptId, generatorId, validatorId, prompt, answer, family, explanation, hints=[], extra={}) {
    return {id:uid(), conceptId, generatorId, validatorId, prompt, answer, family, explanation, hints, ...extra};
  }

  const GENERATORS = Object.create(null);
  const VALIDATORS = Object.create(null);

  VALIDATORS.integer = (p,input) => { const r=parseRational(input); return !!r && r.d===1 && r.n===p.answer.n; };
  VALIDATORS.rational = (p,input) => { const r=parseRational(input); return !!r && eq(r,p.answer); };
  VALIDATORS.choice = (p,input) => String(input)===String(p.answer);
  VALIDATORS['equation-machine'] = (p,input) => { if (p.machine?.solved) { const r=parseRational(input); return !!r && eq(r,p.machine.solution); } return false; };

  GENERATORS['integer.add'] = ({rng,difficulty,concept}) => {
    const max=10+difficulty*25, a=int(rng,0,max), b=int(rng,0,max);
    return problem(concept.id,concept.generator,concept.validator,`${a} + ${b}`,rat(a+b),'sum',
      [`Start with ${a}.`,`Increase it by ${b}.`,`The total is ${a+b}.`],['Think of combining two quantities.']);
  };
  GENERATORS['integer.subtract'] = ({rng,difficulty,concept}) => {
    const max=10+difficulty*20, a=int(rng,0,max), b=int(rng,0,max), left=Math.max(a,b), right=Math.min(a,b);
    return problem(concept.id,concept.generator,concept.validator,`${left} − ${right}`,rat(left-right),'difference',
      [`Subtraction asks how much remains after removing ${right} from ${left}.`,`Result: ${left-right}.`],['Track the direction of the change.']);
  };
  GENERATORS['integer.multiply'] = ({rng,difficulty,concept}) => {
    const a=int(rng,2,8+difficulty*3), b=int(rng,2,10+difficulty*3);
    return problem(concept.id,concept.generator,concept.validator,`${a} × ${b}`,rat(a*b),'equal-groups',
      [`Interpret this as ${a} groups of ${b}.`,`Those groups contain ${a*b} items in total.`],[`If needed, build ${a} equal groups instead of counting by ones.`]);
  };
  GENERATORS['integer.divide'] = ({rng,difficulty,concept}) => {
    const divisor=int(rng,2,5+difficulty*2), q=int(rng,2,7+difficulty*3), dividend=divisor*q;
    const family=pick(rng,['inverse','unit-rate']);
    const prompt=family==='inverse'?`${dividend} ÷ ${divisor}`:`${dividend} units shared equally across ${divisor} groups. How many per group?`;
    return problem(concept.id,concept.generator,concept.validator,prompt,rat(q),'inverse-division',
      [`Ask what number times ${divisor} gives ${dividend}.`,`${divisor} × ${q} = ${dividend}, so the answer is ${q}.`],[`Reverse it into a multiplication fact: ${divisor} × ? = ${dividend}.`]);
  };
  GENERATORS['integer.signed'] = ({rng,difficulty,concept}) => {
    const a=int(rng,-10-difficulty*4,10+difficulty*4), b=int(rng,-10-difficulty*4,10+difficulty*4), ans=a+b;
    return problem(concept.id,concept.generator,concept.validator,`${a} + (${b})`,rat(ans),'signed-motion',
      [`Treat the sign as direction around zero.`,`The resulting value is ${ans}.`],['Picture a number line if the signs feel slippery.']);
  };

  GENERATORS['fraction.value'] = ({rng,difficulty,concept}) => {
    const d=int(rng,2,5+difficulty*2), n=int(rng,1,d*2), f=rat(n,d);
    return problem(concept.id,concept.generator,concept.validator,`Write ${n}/${d} in simplest fractional form.`,f,'fraction-value',
      [`${n}/${d} is the division ${n} ÷ ${d}.`,`Reduce numerator and denominator by their greatest common factor to get ${fmt(f)}.`],['A fraction is one number, not two unrelated numbers.']);
  };
  GENERATORS['fraction.equivalent'] = ({rng,difficulty,concept}) => {
    const d=int(rng,2,8), n=int(rng,1,d-1), k=int(rng,2,3+difficulty);
    return problem(concept.id,concept.generator,concept.validator,`Simplify ${n*k}/${d*k}.`,rat(n,d),'equivalent-fractions',
      [`Both numerator and denominator contain the same factor ${k}.`,`Divide both by ${k}: ${n}/${d}.`],[`Look for a factor shared by ${n*k} and ${d*k}.`]);
  };
  GENERATORS['fraction.add'] = ({rng,difficulty,concept}) => {
    const d1=int(rng,2,6+difficulty), d2=int(rng,2,6+difficulty), n1=int(rng,1,d1-1), n2=int(rng,1,d2-1), ans=add(rat(n1,d1),rat(n2,d2));
    return problem(concept.id,concept.generator,concept.validator,`${n1}/${d1} + ${n2}/${d2}`,ans,'fraction-addition',
      [`Create a common denominator for ${d1} and ${d2}.`,`Add the equivalent numerators.`,`Reduce the result to ${fmt(ans)}.`],['The denominator describes the size of each part; make the part sizes compatible first.']);
  };
  GENERATORS['ratio.unit-rate'] = ({rng,difficulty,concept}) => {
    const units=int(rng,2,8), per=int(rng,2,10+difficulty*3), total=units*per, nouns=pick(rng,[['meters','seconds'],['euros','items'],['points','games']]);
    return problem(concept.id,concept.generator,concept.validator,`${total} ${nouns[0]} across ${units} ${nouns[1]}. What is the amount per 1?`,rat(per),'unit-rate',
      ['A unit rate means “per 1.”',`Divide ${total} by ${units}.`,`The unit rate is ${per}.`],['Use total ÷ number of units.']);
  };
  GENERATORS['ratio.percent'] = ({rng,difficulty,concept}) => {
    const pct=pick(rng,[10,20,25,40,50,60,75]), base=int(rng,2,12+difficulty*2)*20, ans=rat(pct*base,100);
    return problem(concept.id,concept.generator,concept.validator,`What is ${pct}% of ${base}?`,ans,'percent-of',
      [`${pct}% means ${pct}/100.`,`Multiply ${base} by ${pct}/100.`,`Result: ${fmt(ans)}.`],[`Convert ${pct}% into a fraction over 100 first.`]);
  };

  function choiceProblem(concept, prompt, correct, distractors, explanation, family, rng, extra={}) {
    const options=shuffle(rng,[{key:'correct',label:correct},...distractors.map((label,i)=>({key:`d${i}`,label}))]);
    return problem(concept.id,concept.generator,'choice',prompt,'correct',family,explanation,[],{options,...extra});
  }
  GENERATORS['algebra.equality'] = ({rng,concept}) => {
    const x=int(rng,-5,9), b=nonZero(rng,-9,9), rhs=x+b, correct=b>0?`Subtract ${b} from both sides`:`Add ${abs(b)} to both sides`;
    return choiceProblem(concept,`For x ${signTerm(b)} = ${rhs}, which transformation preserves equality and isolates x?`,correct,
      [b>0?`Subtract ${b} only from the left`:`Add ${abs(b)} only to the left`,'Change the right side only','Delete the constant'],
      ['An equation is a balance.','Whatever reversible operation you use must be applied to both sides.'],'equivalence',rng);
  };
  GENERATORS['algebra.one-step'] = ({rng,difficulty,concept}) => {
    if (rng()<.5) {
      const x=int(rng,-9,12), b=nonZero(rng,-12,12), rhs=x+b;
      return problem(concept.id,concept.generator,concept.validator,`Solve x ${signTerm(b)} = ${rhs}.`,rat(x),'additive-equation',
        [`Undo the constant with its inverse operation.`,`x = ${x}.`],['Use the inverse operation on both sides.']);
    }
    const x=int(rng,-8,10), a=nonZero(rng,2,8+difficulty), rhs=a*x;
    return problem(concept.id,concept.generator,concept.validator,`Solve ${a}x = ${rhs}.`,rat(x),'multiplicative-equation',
      [`${a} multiplies x.`,`Divide both sides by ${a}.`,`x = ${x}.`],[`A multiplier is undone by division, not subtraction.`]);
  };

  const affine = (a=rat(0),b=rat(0)) => ({a,b});
  const affineFmt = e => {
    const pieces=[];
    if (!isZero(e.a)) {
      if (eq(e.a,rat(1))) pieces.push('x');
      else if (eq(e.a,rat(-1))) pieces.push('−x');
      else pieces.push(`${fmt(e.a)}x`);
    }
    if (!isZero(e.b)) {
      if (!pieces.length) pieces.push(fmt(e.b));
      else pieces.push(`${e.b.n<0?'−':'+'} ${fmt(rat(abs(e.b.n),e.b.d))}`);
    }
    return pieces.length?pieces.join(' '):'0';
  };
  const machineClone = m => JSON.parse(JSON.stringify(m));
  const machineSolved = m => {
    if (m.kind==='bracket') return false;
    const diffA=sub(m.left.a,m.right.a), diffB=sub(m.right.b,m.left.b);
    if (isZero(diffA)) return false;
    const sol=div(diffB,diffA);
    return (eq(m.left.a,rat(1))&&isZero(m.left.b)&&isZero(m.right.a)&&eq(m.right.b,sol)) ||
           (eq(m.right.a,rat(1))&&isZero(m.right.b)&&isZero(m.left.a)&&eq(m.left.b,sol));
  };
  const machineSolution = m => {
    if (m.kind==='bracket') return machineSolution({kind:'affine',left:affine(rat(m.k),rat(m.k*m.b)),right:affine(rat(0),rat(m.r))});
    const da=sub(m.left.a,m.right.a), db=sub(m.right.b,m.left.b); if (isZero(da)) return null; return div(db,da);
  };
  const machineText = m => m.kind==='bracket' ? `${m.k}(x ${signTerm(m.b)}) = ${m.r}` : `${affineFmt(m.left)} = ${affineFmt(m.right)}`;
  function normalizeMachine(m) { m.solution=machineSolution(m); m.solved=machineSolved(m); return m; }

  function equationActions(machine,rng=Math.random) {
    const m=machineClone(machine), valid=[], invalid=[];
    if (m.kind==='bracket') {
      valid.push({key:'divide-outside',label:`Divide both sides by ${m.k}`,kind:'divide-outside'});
      valid.push({key:'distribute',label:`Distribute ${m.k} through the bracket`,kind:'distribute'});
      invalid.push({key:'subtract-outside',label:`Subtract ${m.k} from both sides`,kind:'invalid'});
      invalid.push({key:'change-one-side',label:'Divide only the left side',kind:'invalid'});
      return shuffle(rng,[...valid,...invalid]);
    }
    if (!isZero(m.right.a)) valid.push({key:'move-right-x',label:`Subtract ${affineFmt(affine(m.right.a,rat(0)))} from both sides`,kind:'add-x',amount:neg(m.right.a)});
    else if (!isZero(m.left.a) && !eq(m.left.a,rat(1))) valid.push({key:'divide-coeff',label:`Divide both sides by ${fmt(m.left.a)}`,kind:'scale',factor:div(rat(1),m.left.a)});
    if (!isZero(m.left.b)) valid.push({key:'remove-left-constant',label:`${m.left.b.n>0?'Subtract':'Add'} ${fmt(rat(abs(m.left.b.n),m.left.b.d))} on both sides`,kind:'add-constant',amount:neg(m.left.b)});
    invalid.push({key:'one-side',label:'Apply the operation to only one side',kind:'invalid'});
    invalid.push({key:'subtract-coeff',label:'Subtract the coefficient instead of undoing multiplication',kind:'invalid'});
    invalid.push({key:'swap-number',label:'Move a term across without performing an operation',kind:'invalid'});
    const distinct=[], seen=new Set();
    for(const a of [...valid,...invalid]) if(!seen.has(a.label)){seen.add(a.label);distinct.push(a)}
    return shuffle(rng,distinct);
  }

  function applyEquationAction(machine, action) {
    const m=machineClone(machine);
    if (!action || action.kind==='invalid') return {ok:false,machine:normalizeMachine(m),reason:'That transformation does not preserve the equation as written.'};
    if (m.kind==='bracket') {
      if (action.kind==='divide-outside') return {ok:true,machine:normalizeMachine({kind:'affine',left:affine(rat(1),rat(m.b)),right:affine(rat(0),rat(m.r,m.k))}),reason:`Dividing both sides by ${m.k} preserves equality.`};
      if (action.kind==='distribute') return {ok:true,machine:normalizeMachine({kind:'affine',left:affine(rat(m.k),rat(m.k*m.b)),right:affine(rat(0),rat(m.r))}),reason:'Distribution rewrites the same expression, so the solution set is unchanged.'};
    }
    if (action.kind==='add-x') { m.left.a=add(m.left.a,action.amount); m.right.a=add(m.right.a,action.amount); return {ok:true,machine:normalizeMachine(m),reason:'The same x-term was added to both sides.'}; }
    if (action.kind==='add-constant') { m.left.b=add(m.left.b,action.amount); m.right.b=add(m.right.b,action.amount); return {ok:true,machine:normalizeMachine(m),reason:'The same constant was added to both sides.'}; }
    if (action.kind==='scale') { m.left.a=mul(m.left.a,action.factor);m.left.b=mul(m.left.b,action.factor);m.right.a=mul(m.right.a,action.factor);m.right.b=mul(m.right.b,action.factor);return {ok:true,machine:normalizeMachine(m),reason:'Both sides were scaled by the same nonzero factor.'}; }
    return {ok:false,machine:normalizeMachine(m),reason:'Unknown transformation.'};
  }

  function makeMachineQuestion(concept,rng,type) {
    const x=int(rng,-6,9); let machine;
    if (type==='brackets') {
      const k=int(rng,2,6), b=nonZero(rng,-5,6), r=k*(x+b); machine=normalizeMachine({kind:'bracket',k,b,r});
    } else if (type==='both-sides') {
      const a=int(rng,3,8), c=int(rng,1,a-1), b=nonZero(rng,-8,8), d=(a-c)*x+b; machine=normalizeMachine({kind:'affine',left:affine(rat(a),rat(b)),right:affine(rat(c),rat(d))});
    } else {
      const a=int(rng,2,7), b=nonZero(rng,-9,9), r=a*x+b; machine=normalizeMachine({kind:'affine',left:affine(rat(a),rat(b)),right:affine(rat(0),rat(r))});
    }
    return problem(concept.id,concept.generator,'equation-machine','Transform the equation until x is isolated.',machine.solution,type,
      ['Every accepted move is computed as an equivalence-preserving transformation.','The goal is to isolate x, not to memorize one fixed move order.'],
      ['Ask what operation would simplify the current equation while doing the same thing to both sides.'],{machine});
  }
  GENERATORS['algebra.two-step'] = ({rng,concept}) => makeMachineQuestion(concept,rng,'two-step');
  GENERATORS['algebra.brackets'] = ({rng,concept}) => makeMachineQuestion(concept,rng,'brackets');
  GENERATORS['algebra.both-sides'] = ({rng,concept}) => makeMachineQuestion(concept,rng,'both-sides');

  GENERATORS['function.evaluate'] = ({rng,concept}) => {
    const a=nonZero(rng,-5,5), b=int(rng,-8,8), x=int(rng,-6,8), y=a*x+b;
    return problem(concept.id,concept.generator,concept.validator,`f(x) = ${a}x ${signTerm(b)}. Find f(${x}).`,rat(y),'substitution',
      [`Replace x with ${x}.`,`Compute ${a}·${x} ${signTerm(b)} = ${y}.`],['Function notation asks for the output produced by the given input.']);
  };
  GENERATORS['function.slope'] = ({rng,difficulty,concept}) => {
    const m=nonZero(rng,-4,4), x1=int(rng,-4,3), dx=int(rng,1,4+difficulty), y1=int(rng,-6,6), x2=x1+dx, y2=y1+m*dx;
    return problem(concept.id,concept.generator,concept.validator,`Find the slope from (${x1}, ${y1}) to (${x2}, ${y2}).`,rat(m),'two-points',
      [`Change in y: ${y2} − (${y1}) = ${y2-y1}.`,`Change in x: ${x2} − (${x1}) = ${x2-x1}.`,`Slope = ${y2-y1}/${x2-x1} = ${m}.`],['Use the same point order in numerator and denominator.'],{points:[[x1,y1],[x2,y2]]});
  };
  GENERATORS['function.linear-model'] = ({rng,concept}) => {
    const rate=int(rng,2,8), start=int(rng,0,20), context=pick(rng,['A tank gains the same amount of water each minute.','A taxi charges a fixed starting fee plus the same amount per kilometer.','A machine produces the same number of parts each hour.']);
    return choiceProblem(concept,`${context} The rate is ${rate} per unit and the starting amount is ${start}. Which model structure fits?`,
      `Use a linear model: start + ${rate} × input`,['Use a quadratic model because time appears','Use a random model with no fixed rate','Use only the starting amount and ignore the rate'],
      ['A constant change per unit is the defining signature of a linear model.'],'model-selection',rng,{rate,start});
  };

  GENERATORS['geometry.identify-hypotenuse'] = ({rng,concept}) => choiceProblem(concept,'A right triangle has one 90° angle. Which side is the hypotenuse?',
    'The side opposite the 90° angle',['The shortest side','Whichever side is horizontal','Either side touching the 90° angle'],
    ['The hypotenuse is defined by position: it is opposite the right angle.'],'structure',rng,{visual:'right-triangle'});
  const triples=[[3,4,5],[5,12,13],[6,8,10],[7,24,25],[8,15,17],[9,12,15]];
  GENERATORS['geometry.pythagoras-hyp'] = ({rng,concept}) => {
    const [a,b,c]=pick(rng,triples);
    return problem(concept.id,concept.generator,concept.validator,`A right triangle has legs ${a} and ${b}. Find the hypotenuse.`,rat(c),'hypotenuse',
      [`Square the legs: ${a*a} and ${b*b}.`,`Add: ${a*a}+${b*b}=${c*c}.`,`Take the positive square root: ${c}.`],['The hypotenuse is opposite 90°, and its square equals the sum of the leg squares.'],{visual:'right-triangle',a,b,c});
  };
  GENERATORS['geometry.pythagoras-leg'] = ({rng,concept}) => {
    const [a,b,c]=pick(rng,triples), known=rng()<.5?a:b, missing=known===a?b:a;
    return problem(concept.id,concept.generator,concept.validator,`A right triangle has hypotenuse ${c} and one leg ${known}. Find the other leg.`,rat(missing),'missing-leg',
      ['Start from c² = a²+b².',`Subtract the known leg square: ${c*c}−${known*known}=${missing*missing}.`,`Take the positive square root: ${missing}.`],['When c is known, subtract a leg square rather than adding to c².'],{visual:'right-triangle',known,missing,c});
  };
  GENERATORS['geometry.distance'] = ({rng,concept}) => {
    const [a,b,c]=pick(rng,triples), sx=pick(rng,[-1,1]), sy=pick(rng,[-1,1]), x1=int(rng,-5,5), y1=int(rng,-5,5), x2=x1+sx*a, y2=y1+sy*b;
    return problem(concept.id,concept.generator,concept.validator,`Find the distance between (${x1}, ${y1}) and (${x2}, ${y2}).`,rat(c),'coordinate-distance',
      [`Horizontal change has length ${a}; vertical change has length ${b}.`,'Those changes form perpendicular legs.',`Distance = √(${a*a}+${b*b}) = ${c}.`],['Turn the coordinate differences into the legs of a right triangle.'],{visual:'coordinate-grid',points:[[x1,y1],[x2,y2]]});
  };

  function generate(conceptId,{difficulty=2,seed=null}={}) {
    const concept=CUR.byId[conceptId]; if (!concept) throw new Error(`Unknown concept ${conceptId}`);
    const generator=GENERATORS[concept.generator]; if (!generator) throw new Error(`No generator registered for ${concept.generator}`);
    const rng=seed===null?liveRng:seeded(seed), p=generator({rng,difficulty,concept});
    if (!p || p.conceptId!==conceptId) throw new Error(`Generator ${concept.generator} returned invalid problem`);
    if (!VALIDATORS[p.validatorId]) throw new Error(`Unknown validator ${p.validatorId}`);
    return p;
  }
  function verify(p,input) { const validator=VALIDATORS[p.validatorId]; if (!validator) throw new Error(`Unknown validator ${p.validatorId}`); return {ok:!!validator(p,input),expected:p.answer}; }
  function generateLesson(conceptId,{seed=12345}={}) {
    const concept=CUR.byId[conceptId]; if (!concept) throw new Error(`Unknown concept ${conceptId}`);
    const examples=[0,1,2].map(i=>generate(conceptId,{difficulty:Math.min(3,i+1),seed:seed+i*7919}));
    return {concept,principle:concept.description,representation:concept.lessonModel,examples:examples.map(p=>({prompt:p.machine?machineText(p.machine):p.prompt,steps:p.explanation,answer:p.answer})),independent:generate(conceptId,{difficulty:2,seed:seed+31337})};
  }
  function selfTest(iterations=80) {
    const failures=[];
    for (const concept of CUR.CONCEPTS) for (let i=0;i<iterations;i++) {
      try {
        const p=generate(concept.id,{difficulty:1+(i%4),seed:(i+1)*997+concept.id.length*101});
        if (p.validatorId==='integer'||p.validatorId==='rational') { const expected=fmt(p.answer); if (!verify(p,expected).ok) failures.push(`${concept.id}: validator rejected ${expected}`); }
        else if (p.validatorId==='choice'&&!verify(p,p.answer).ok) failures.push(`${concept.id}: choice validator rejected generated key`);
        else if (p.validatorId==='equation-machine') {
          let m=p.machine,guard=0;
          while(!m.solved&&guard++<12){const actions=equationActions(m,seeded(guard*379+concept.id.length)),valid=actions.find(a=>a.kind!=='invalid');if(!valid){failures.push(`${concept.id}: no valid equation action`);break}const res=applyEquationAction(m,valid);if(!res.ok){failures.push(`${concept.id}: valid equation action rejected`);break}m=res.machine}
          if(!m.solved)failures.push(`${concept.id}: generated equation did not solve within guard`);else if(!eq(m.solution,p.answer))failures.push(`${concept.id}: equation solution changed`);
        }
      } catch(err) { failures.push(`${concept.id}: ${err.message}`); }
      if(failures.length>30)return{ok:false,failures};
    }
    return{ok:failures.length===0,failures};
  }

  window.MF6_MATH={generate,verify,generateLesson,selfTest,equationActions,applyEquationAction,machineText,
    rational:{rat,add,sub,mul,div,eq,fmt,parse:parseRational,toNumber},registry:{generators:Object.keys(GENERATORS),validators:Object.keys(VALIDATORS)}};
})();