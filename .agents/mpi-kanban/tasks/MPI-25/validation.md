# MPI-25 Validation

- **Consoling** (fb0856a): a quick pet, cookie or toy calms a sad or mad Muki. `npm test` green; seen live by Fabio. He accepts the remaining rare misses and does not want them chased.
- **Dictated cheers** (fb0856a): multi-sentence cheers ("Perfect. That's exactly what I meant.") count. Tests in `confirm.test.ts`; seen live.
- **Fireworks on every cheer** (54ffc49): the party survives a held redraw, skips the mouse hold, draws with the mouse on him, and a cheer mid-party is a new source (`data-party`; DOMPurify drops comments, checked in headless Chrome). Tests in `celebrate.test.ts`, golden re-recorded, `npm test` green. Seen live 2026-12-05: "it worked every time". The overlap fix (`data-party`) came after that test and is not yet seen live.
- **Released** in 0.1.2 (06b39e4, tag v0.1.2), CI green. Fabio, 2026-12-13: "Yes, close it".
- Middle-click "file menu" lead: Desktop's main app menu, not Muki (docs/log/2026-12-03.md).
