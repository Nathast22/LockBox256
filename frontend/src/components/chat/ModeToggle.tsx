import { Lock, LockOpen } from 'lucide-react'

import type { Mode } from '@/types'
import { modeTheme } from '@/utils/theme'

const options = [
  { mode: 'encrypt', icon: Lock },
  { mode: 'decrypt', icon: LockOpen },
] as const

export function ModeToggle({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <div role="radiogroup" aria-label="Modo" className="relative grid grid-cols-2 rounded-xl bg-black/30 p-1">
      <span
        aria-hidden
        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg shadow transition-all duration-300 ${
          modeTheme[mode].pill
        } ${mode === 'decrypt' ? 'translate-x-full' : ''}`}
      />
      {options.map(({ mode: option, icon: Icon }) => {
        const active = option === mode
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option)}
            className={`relative z-10 flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              active ? (option === 'encrypt' ? 'text-emerald-950' : 'text-white') : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon className="size-4" />
            {modeTheme[option].label}
          </button>
        )
      })}
    </div>
  )
}
