const test=require('node:test');
const assert=require('node:assert/strict');
global.window=globalThis;
require('../mf6-curriculum.js');
require('../mf6-math-engine.js');

const CUR=global.MF6_CURRICULUM;
const M=global.MF6_MATH;

test('every active concept has a registered generator and validator',()=>{
  for(const c of CUR.CONCEPTS){
    assert.ok(M.registry.generators.includes(c.generator),`${c.id} missing generator ${c.generator}`);
    const p=M.generate(c.id,{seed:101});
    assert.ok(M.registry.validators.includes(p.validatorId),`${c.id} missing validator ${p.validatorId}`);
  }
});

test('generated numeric answers validate exactly',()=>{
  for(const c of CUR.CONCEPTS){
    for(let seed=1;seed<=30;seed++){
      const p=M.generate(c.id,{seed:seed*991});
      if(p.validatorId==='integer'||p.validatorId==='rational'){
        const answer=M.rational.fmt(p.answer);
        assert.equal(M.verify(p,answer).ok,true,`${c.id} rejected ${answer}`);
      }
      if(p.validatorId==='choice')assert.equal(M.verify(p,p.answer).ok,true,`${c.id} rejected generated choice`);
    }
  }
});

test('generators produce variation instead of one stored question',()=>{
  for(const id of ['addition','multiplication','fraction-addition','two-step-equations','function-evaluation','slope','pythagorean-hypotenuse']){
    const prompts=new Set(Array.from({length:12},(_,i)=>{const p=M.generate(id,{seed:1000+i*71});return p.machine?M.machineText(p.machine):p.prompt}));
    assert.ok(prompts.size>=6,`${id} produced too little variation: ${prompts.size}`);
  }
});

test('equation machine preserves the generated solution across accepted transformations',()=>{
  for(const id of ['two-step-equations','bracket-equations','equations-both-sides']){
    for(let seed=1;seed<=50;seed++){
      const p=M.generate(id,{seed:seed*1237});
      let machine=p.machine,guard=0;
      while(!machine.solved&&guard++<14){
        const actions=M.equationActions(machine,()=>0.42);
        const valid=actions.find(a=>a.kind!=='invalid');
        assert.ok(valid,`${id} has no valid move`);
        const result=M.applyEquationAction(machine,valid);
        assert.equal(result.ok,true,`${id} rejected valid move ${valid.label}`);
        machine=result.machine;
      }
      assert.equal(machine.solved,true,`${id} failed to isolate x`);
      assert.equal(M.rational.eq(machine.solution,p.answer),true,`${id} changed solution`);
    }
  }
});

test('engine stress self-test passes',()=>{
  const result=M.selfTest(120);
  assert.equal(result.ok,true,result.failures.join('\n'));
});
