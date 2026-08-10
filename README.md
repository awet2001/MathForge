# MathForge

**MathForge** is a game-first mathematics progression prototype. The goal is not to bolt XP onto arithmetic drills; it is to build a progression system that can eventually move from foundations into calculus, proof, analysis, abstract algebra, topology, differential equations, complex analysis, and open-ended mathematical investigation.

## Play the prototype

There are no dependencies and no build step.

1. Clone or pull the repository.
2. Open `index.html` in a modern browser.

You can also serve it locally if you prefer:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Implemented in v0.1

- 12-encounter game runs with focus/health
- XP, player levels, shards/currency, streaks, and speed bonuses
- Persistent browser progress via `localStorage`
- Adaptive queue that targets weaker unlocked skills
- Per-domain mastery scores
- 16-domain mathematical atlas from Arithmetic to Frontier Lab
- Unlock gates based on level and prerequisite mastery
- Advanced-domain previews even before unlocking them
- Input and multiple-choice challenge types
- Mobile-responsive game UI
- Initial advanced content for linear algebra, calculus, proof, number theory, real analysis, abstract algebra, topology, differential equations, and complex analysis

## Direction

The current question engine proves the progression loop. The next major step is to make higher mathematics mechanically deeper rather than merely multiple-choice. Planned systems include:

- symbolic equivalence checking
- multi-step equation and derivation input
- proof construction with individually checked logical steps
- graph and geometry interactions
- conjecture and counterexample challenges
- spaced mastery and adaptive review
- bosses, achievements, leagues, and longer quests
- backend accounts and synced progression

The prototype is deliberately small enough to iterate on the actual game feel before committing to a large technical architecture.
