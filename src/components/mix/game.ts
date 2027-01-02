import { type Mix, mixScore, type MixStrain, mixOf, POURS, SOLVED } from '@/lib/mix'

export interface State {
  mix: Mix
  seed: number
  /** The strain the sliders were last set to. Gone as soon as one of them moves. */
  picked: string | null
  /** Null while mixing freely. */
  mystery: { id: string; moves: number; end: 'solved' | 'told' | null } | null
  solved: number
  /** The free mix, kept while a mystery is open. */
  aside: Pick<State, 'mix' | 'picked'> | null
}

export type Action =
  | { do: 'pour'; index: number; level: number }
  /** A slider was let go: one move in a mystery. */
  | { do: 'settle' }
  | { do: 'load'; id: string }
  | { do: 'empty' }
  | { do: 'regrow'; seed: number }
  | { do: 'free' }
  | { do: 'mystery'; id: string }
  | { do: 'tell' }

const EMPTY: Mix = POURS.map(() => 0)
/** Where every mystery starts: a little of everything. */
const EVEN: Mix = POURS.map(() => 30)

export const start = (mix: Mix, seed: number, picked: string | null): State => ({ mix, seed, picked, mystery: null, solved: 0, aside: null })

export const reducer =
  (strains: MixStrain[]) =>
  (state: State, action: Action): State => {
    const find = (id: string) => strains.find((strain) => strain.id === id)
    switch (action.do) {
      case 'pour':
        return { ...state, picked: null, mix: state.mix.map((level, i) => (i === action.index ? action.level : level)) }
      case 'settle': {
        const { mystery } = state
        const goal = mystery && !mystery.end && find(mystery.id)
        if (!mystery || !goal) return state
        const solved = (mixScore(state.mix, goal) ?? 0) >= SOLVED
        return {
          ...state,
          solved: state.solved + (solved ? 1 : 0),
          mystery: { ...mystery, moves: mystery.moves + 1, end: solved ? 'solved' : null },
        }
      }
      case 'load': {
        const strain = find(action.id)
        return strain ? { ...state, mix: mixOf(strain), picked: strain.id } : state
      }
      case 'empty':
        return { ...state, mix: EMPTY, picked: null }
      case 'regrow':
        return { ...state, seed: action.seed }
      case 'free':
        return state.mystery ? { ...state, ...state.aside, aside: null, mystery: null } : state
      case 'mystery':
        return {
          ...state,
          mix: EVEN,
          picked: null,
          aside: state.aside ?? { mix: state.mix, picked: state.picked },
          mystery: { id: action.id, moves: 0, end: null },
        }
      case 'tell':
        return state.mystery ? { ...state, mystery: { ...state.mystery, end: 'told' } } : state
    }
  }
