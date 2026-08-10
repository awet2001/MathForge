# MathForge v6 architecture

MathForge v6 separates curated mathematical knowledge from generated training content.

## Curated layer

`mf6-curriculum.js` contains only concept metadata:

- concept identity and name
- prerequisite relationships
- capability tags
- generator identifier
- validator identifier
- representation/lesson-model identifier

The curriculum is intentionally smaller than the old v5 roadmap. A concept is active only when a real generator and validator exist for it.

## Generated mathematics layer

`mf6-math-engine.js` owns mathematical behavior:

- parameterized problem generators
- exact integer and rational validators
- generated worked-example steps
- equation-state transformations
- equivalence-preserving equation actions
- seeded generation for reproducible tests

Questions and answers are not stored as individual content items. A generator produces a new mathematical instance at runtime and the corresponding validator computes whether the learner's response is correct.

## Equation machine

Linear equation practice stores the equation as mathematical state rather than a fixed sequence of buttons. Valid actions transform both sides. Invalid actions are rejected because they do not preserve the equation, not because a particular question marked one button as correct.

Bracket equations can currently be attacked by either dividing out the outside factor or distributing it. Both are generated as valid paths.

## Adaptive/user layer

`mf6-app.js` stores user mastery separately from mathematical content. Capability scores are derived from mastery across concept capability tags.

## Expansion rule

A new active concept should not be added by writing a hardcoded multiple-choice question. It should add or reuse:

1. a mathematical generator,
2. a validator,
3. capability/prerequisite metadata,
4. optionally a representation component.

This keeps future expansion focused on reusable mathematical machinery rather than a growing question bank.
