// The celebration through the whole machine (MPI-12).

import { expect, test } from 'claude-code/testing'

import { createDrawings } from '../../band/drawing.ts'
import { passingMs } from '../../character/moods.ts'
import { initialState, step, type State } from '../machine.ts'

const drawn = (): State => step(initialState(), { type: 'band', width: 720 }, 0).state

const yes = { type: 'prompt', origin: 'composer', confirmed: true } as const

test('"it worked" makes him celebrate over the alert and the work, then he settles', () => {
  // The prompt comes first, then the turn it starts.
  let r = step(drawn(), yes, 0)
  expect(r.state.mood).toBe('celebrate')
  expect(r.effects).toContainEqual({ type: 'redraw' })
  expect(r.effects).toContainEqual({ type: 'startTimer', name: 'celebrate.end', ms: passingMs('celebrate') })
  r = step(r.state, { type: 'turnStart' }, 50)
  expect(r.state.mood).toBe('celebrate')
  // The alert's flash ending doesn't cut it short.
  r = step(r.state, { type: 'timer', name: 'reaction.flash' }, 2500)
  expect(r.state.mood).toBe('celebrate')
  r = step(r.state, { type: 'timer', name: 'celebrate.end' }, passingMs('celebrate'))
  expect(r.state.mood).toBe('focused')
})

test('any other message is the usual alert', () => {
  const r = step(drawn(), { type: 'prompt', origin: 'composer', confirmed: false }, 0)
  expect(step(r.state, { type: 'turnStart' }, 50).state.mood).toBe('alert')
  expect(step(drawn(), { type: 'turnStart' }, 0).state.mood).toBe('alert')
})

// Desktop, 2026-11-27 (MPI-24): a message typed while Claude is still working
// goes into the running turn; prompt.submit sees it, and no turnStart follows.
test('"it worked" typed while Claude is still working celebrates too, with no turn of its own', () => {
  let r = step(drawn(), { type: 'turnStart' }, 0)
  r = step(r.state, { type: 'timer', name: 'reaction.flash' }, 2500)
  expect(r.state.mood).toBe('focused')
  r = step(r.state, yes, 4000)
  expect(r.state.mood).toBe('celebrate')
  expect(r.effects).toContainEqual({ type: 'redraw' })
})

// 2026-12-03: a wait longer than the party let its timer run out unseen, so
// the release drew him plain. A prop visit still holds it (a visit is never
// cut short); it gets its full time once the visit is over.
test('a party that waited out a visit longer than itself is still drawn', () => {
  const t0 = 1e6
  let r = step(drawn(), { type: 'toolStart', prop: 'file' }, t0)
  expect(r.state.slices.visit.visit).toBeDefined()
  r = step(r.state, yes, t0 + 100)
  expect(r.effects).not.toContainEqual({ type: 'redraw' })
  r = step(r.state, { type: 'timer', name: 'celebrate.end' }, t0 + 100 + passingMs('celebrate'))
  r = step(r.state, { type: 'timer', name: 'hold.visitEnd' }, t0 + 100 + passingMs('celebrate') + 500)
  expect(r.state.mood).toBe('celebrate')
  expect(r.effects).toContainEqual({ type: 'redraw' })
  expect(r.effects).toContainEqual({ type: 'startTimer', name: 'celebrate.end', ms: passingMs('celebrate') })
})

// Fabio, 2026-12-05: with the mouse resting on him (play), the party came 25 s
// late. Your cheer doesn't wait for your mouse.
// Fabio, 2026-12-05: with the mouse on him, nothing at all. The brain asked
// for the redraw, but the band handed back the drawing on screen while you
// were near; and a second cheer in the same party drew the same source,
// which Desktop keeps without restarting.
test('with your mouse on him each cheer is a new drawing, a second one too', () => {
  const draw = createDrawings()
  let r = step(drawn(), { type: 'near', on: true }, 0)
  const before = draw(r.state, 720, 0)
  r = step(r.state, yes, 100)
  const first = draw(r.state, 720, 100)
  expect(first).not.toBe(before)
  expect(first.includes('data-party="1"')).toBe(true)
  // The host redraws for its own reasons: the same party stays the same drawing.
  expect(draw(r.state, 720, 200)).toBe(first)
  r = step(r.state, yes, 3000)
  expect(r.effects).toContainEqual({ type: 'redraw' })
  const second = draw(r.state, 720, 3000)
  expect(second).not.toBe(first)
  expect(second.includes('data-party="2"')).toBe(true)
})

test('with your mouse on him, or just gone, the party starts at once', () => {
  let r = step(drawn(), { type: 'near', on: true }, 0)
  r = step(r.state, yes, 100)
  expect(r.state.mood).toBe('celebrate')
  expect(r.effects).toContainEqual({ type: 'redraw' })
  r = step(drawn(), { type: 'near', on: true }, 0)
  r = step(r.state, { type: 'near', on: false }, 1000)
  r = step(r.state, yes, 2000)
  expect(r.effects).toContainEqual({ type: 'redraw' })
})
