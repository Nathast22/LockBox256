import type { Mode } from '@/types'

export const modeTheme = {
  encrypt: {
    label: 'Cifrar',
    text: 'text-emerald-300',
    solid: 'bg-emerald-500 text-emerald-950 hover:bg-emerald-400',
    soft: 'bg-emerald-500/10 text-emerald-300',
    border: 'border-emerald-500/30',
    focus: 'focus-within:border-emerald-400/60',
    pill: 'bg-emerald-500 text-emerald-950',
    glow: 'bg-emerald-500/20',
    bubble: 'bg-emerald-500/15 border-emerald-400/25',
  },
  decrypt: {
    label: 'Descifrar',
    text: 'text-violet-300',
    solid: 'bg-violet-500 text-white hover:bg-violet-400',
    soft: 'bg-violet-500/10 text-violet-300',
    border: 'border-violet-500/30',
    focus: 'focus-within:border-violet-400/60',
    pill: 'bg-violet-500 text-white',
    glow: 'bg-violet-500/20',
    bubble: 'bg-violet-500/15 border-violet-400/25',
  },
} satisfies Record<Mode, Record<string, string>>
