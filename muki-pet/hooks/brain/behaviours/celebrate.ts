// You told Claude it worked (MPI-12): he celebrates for a while, jumping about
// with fireworks behind him, then settles. character/confirm.ts decides what
// counts; the `prompt` event carries its answer (not `turnStart`: a message
// typed while Claude works goes into the running turn and starts none, MPI-24).

import { passingMs } from '../../character/moods.ts'
import type { Ctx, DrawingOptions, Event, MoodVote, Request, Result } from '../types.ts'
import { Behaviour } from './behaviour.ts'

// `n` counts the parties: each one is a new drawing.
export type CelebrateSlice = { on: boolean; n: number }

// Above the passing moods (the alert your message brings) and Claude's work,
// below a question waiting for you.
const PRIORITY = 25

export class Celebrate extends Behaviour<CelebrateSlice> {
  readonly name = 'celebrate'

  initial(): CelebrateSlice {
    return { on: false, n: 0 }
  }

  on(event: Event, slice: CelebrateSlice, ctx: Ctx): Result<CelebrateSlice> {
    const effects: Request[] = []
    let on = slice.on
    let n = slice.n
    const start = () => {
      on = true
      effects.push({ type: 'startTimer', name: 'celebrate.end', ms: passingMs('celebrate') })
    }
    switch (event.type) {
      case 'prompt':
        if (event.confirmed) {
          n++
          start()
        }
        break
      case 'timer':
        // Still waiting to be drawn (your mouse, a visit): it isn't over
        // unseen; the release gives it its full time.
        if (event.name === 'celebrate.end' && !ctx.state.slices.hold.deferred) on = false
        break
      // A party that waited for you to let go of him gets its full time then.
      case 'released':
        if (on) start()
        break
    }
    return { slice: { on, n }, effects }
  }

  mood(slice: CelebrateSlice): MoodVote | undefined {
    return slice.on ? { mood: 'celebrate', priority: PRIORITY } : undefined
  }

  drawing(slice: CelebrateSlice): DrawingOptions | undefined {
    return slice.on ? { party: slice.n } : undefined
  }
}
