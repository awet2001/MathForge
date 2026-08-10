(() => {
  'use strict';

  const DOMAINS = [
    {id:'arithmetic', name:'Arithmetic', symbol:'×', color:'#64f4ac'},
    {id:'fractions', name:'Fractions & Ratios', symbol:'÷', color:'#5fd4ff'},
    {id:'algebra', name:'Algebra', symbol:'x', color:'#8ba4ff'},
    {id:'functions', name:'Functions', symbol:'f', color:'#ad8cff'},
    {id:'geometry', name:'Geometry', symbol:'△', color:'#ff8fd4'},
  ];

  const C = (id, domain, name, prerequisites, generator, validator, capabilities, lessonModel, description) => ({
    id, domain, name, prerequisites, generator, validator, capabilities, lessonModel, description
  });

  const CONCEPTS = [
    C('addition','arithmetic','Addition',[],'integer.add','integer',
      ['numerical-fluency','estimation'],'number-line',
      'Combine quantities and keep track of how totals change.'),
    C('subtraction','arithmetic','Subtraction',['addition'],'integer.subtract','integer',
      ['numerical-fluency','signed-reasoning'],'number-line',
      'Measure the difference between quantities and reason about direction.'),
    C('multiplication','arithmetic','Multiplication',['addition'],'integer.multiply','integer',
      ['numerical-fluency','structure-recognition'],'groups',
      'See multiplication as equal groups and repeated scaling.'),
    C('division','arithmetic','Division',['multiplication'],'integer.divide','rational',
      ['numerical-fluency','inverse-reasoning'],'groups',
      'Use division as the inverse of multiplication and as a rate operation.'),
    C('negative-numbers','arithmetic','Negative Numbers',['subtraction'],'integer.signed','integer',
      ['signed-reasoning','numerical-fluency'],'number-line',
      'Reason naturally about quantities on both sides of zero.'),

    C('fraction-meaning','fractions','Fraction Meaning',['division'],'fraction.value','rational',
      ['representation-switching','ratio-reasoning'],'fraction-bar',
      'Treat a fraction as a number, a division, and a part-whole relationship.'),
    C('fraction-equivalence','fractions','Equivalent Fractions',['fraction-meaning'],'fraction.equivalent','rational',
      ['structure-recognition','representation-switching'],'fraction-bar',
      'Recognize that many numerator/denominator pairs can represent the same value.'),
    C('fraction-addition','fractions','Fraction Addition',['fraction-equivalence'],'fraction.add','rational',
      ['symbolic-fluency','representation-switching'],'fraction-bar',
      'Add rational quantities by creating a compatible partition.'),
    C('ratio-unit-rate','fractions','Ratios & Unit Rates',['division','fraction-meaning'],'ratio.unit-rate','rational',
      ['ratio-reasoning','modeling'],'rate',
      'Convert comparisons into per-one rates that can be reused in new situations.'),
    C('percent-of','fractions','Percent of a Quantity',['fraction-meaning'],'ratio.percent','rational',
      ['ratio-reasoning','representation-switching'],'percent-bar',
      'Translate percent into a proportion and scale a quantity.'),

    C('equality','algebra','Equality & Equivalence',['subtraction','division'],'algebra.equality','choice',
      ['logical-reasoning','symbolic-fluency'],'balance',
      'Treat equations as claims whose truth must survive every transformation.'),
    C('one-step-equations','algebra','One-Step Equations',['equality'],'algebra.one-step','rational',
      ['symbolic-fluency','inverse-reasoning'],'balance',
      'Undo one operation while preserving equality.'),
    C('two-step-equations','algebra','Two-Step Equations',['one-step-equations'],'algebra.two-step','equation-machine',
      ['symbolic-fluency','inverse-reasoning','problem-decomposition'],'balance',
      'Solve equations by applying valid transformations to both sides.'),
    C('bracket-equations','algebra','Bracket Equations',['two-step-equations','multiplication'],'algebra.brackets','equation-machine',
      ['symbolic-fluency','structure-recognition','problem-decomposition'],'balance',
      'Choose whether to divide first or distribute, then preserve equivalence.'),
    C('equations-both-sides','algebra','Variables on Both Sides',['two-step-equations'],'algebra.both-sides','equation-machine',
      ['symbolic-fluency','structure-recognition','problem-decomposition'],'balance',
      'Collect variable terms and constants while preserving the solution set.'),

    C('function-evaluation','functions','Function Evaluation',['two-step-equations'],'function.evaluate','rational',
      ['representation-switching','symbolic-fluency'],'function-machine',
      'Treat a function as a reusable input-output rule.'),
    C('slope','functions','Slope',['ratio-unit-rate','function-evaluation'],'function.slope','rational',
      ['rate-reasoning','representation-switching','modeling'],'coordinate-grid',
      'Read slope as vertical change per unit horizontal change.'),
    C('linear-model','functions','Linear Modeling',['slope'],'function.linear-model','choice',
      ['model-selection','mathematical-formulation','representation-switching'],'coordinate-grid',
      'Recognize when a constant rate is well represented by a linear model.'),

    C('right-triangle','geometry','Right-Triangle Structure',['equality'],'geometry.identify-hypotenuse','choice',
      ['spatial-reasoning','structure-recognition'],'right-triangle',
      'Identify the right angle, legs, and hypotenuse before calculating.'),
    C('pythagorean-hypotenuse','geometry','Pythagoras: Hypotenuse',['right-triangle','multiplication'],'geometry.pythagoras-hyp','rational',
      ['spatial-reasoning','symbolic-fluency','structure-recognition'],'right-triangle',
      'Use squared leg lengths to recover the hypotenuse.'),
    C('pythagorean-leg','geometry','Pythagoras: Missing Leg',['pythagorean-hypotenuse','subtraction'],'geometry.pythagoras-leg','rational',
      ['spatial-reasoning','inverse-reasoning','problem-decomposition'],'right-triangle',
      'Reverse Pythagoras when the hypotenuse is already known.'),
    C('coordinate-distance','geometry','Coordinate Distance',['pythagorean-hypotenuse','slope'],'geometry.distance','rational',
      ['representation-switching','spatial-reasoning','modeling'],'coordinate-grid',
      'Convert coordinate differences into a right triangle and compute distance.')
  ];

  const byId = Object.fromEntries(CONCEPTS.map(c => [c.id, c]));
  const domainById = Object.fromEntries(DOMAINS.map(d => [d.id, d]));

  function validateGraph() {
    const ids = new Set(CONCEPTS.map(c => c.id));
    for (const c of CONCEPTS) {
      for (const p of c.prerequisites) {
        if (!ids.has(p)) throw new Error(`Unknown prerequisite ${p} for ${c.id}`);
      }
    }
    const visiting = new Set(), visited = new Set();
    const walk = id => {
      if (visited.has(id)) return;
      if (visiting.has(id)) throw new Error(`Curriculum cycle at ${id}`);
      visiting.add(id);
      for (const p of byId[id].prerequisites) walk(p);
      visiting.delete(id); visited.add(id);
    };
    CONCEPTS.forEach(c => walk(c.id));
  }
  validateGraph();

  window.MF6_CURRICULUM = {DOMAINS, CONCEPTS, byId, domainById};
})();