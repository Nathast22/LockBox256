import { Eye, EyeOff, KeyRound } from 'lucide-react'
import { useState } from 'react'

import type { Mode } from '@/types'
import { MIN_PASSWORD_LENGTH } from '@/utils/format'
import { passwordStrength } from '@/utils/password'

const BAR_COLORS = ['bg-red-500', 'bg-orange-500', 'bg-amber-400', 'bg-lime-400', 'bg-emerald-400']

interface PasswordFieldsProps {
  mode: Mode
  password: string
  confirm: string
  onPassword: (value: string) => void
  onConfirm: (value: string) => void
}

export function PasswordFields({ mode, password, confirm, onPassword, onConfirm }: PasswordFieldsProps) {
  const [visible, setVisible] = useState(false)
  const encrypting = mode === 'encrypt'
  const strength = passwordStrength(password)
  const mismatch = encrypting && confirm.length > 0 && confirm !== password
  const tooShort = encrypting && password.length > 0 && password.length < MIN_PASSWORD_LENGTH

  const inputClass =
    'w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-white/25'

  return (
    <div className="space-y-2">
      <div className={`grid gap-2 ${encrypting ? 'sm:grid-cols-2' : ''}`}>
        <label className="relative block">
          <span className="sr-only">Contraseña</span>
          <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <input
            type={visible ? 'text' : 'password'}
            value={password}
            onChange={(e) => onPassword(e.target.value)}
            placeholder={encrypting ? 'Crea una contraseña' : 'Contraseña para abrirlo'}
            autoComplete={encrypting ? 'new-password' : 'off'}
            className={`${inputClass} pr-10`}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 transition hover:text-slate-200"
          >
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </label>

        {encrypting && (
          <label className="relative block">
            <span className="sr-only">Confirmar contraseña</span>
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              type={visible ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => onConfirm(e.target.value)}
              placeholder="Repite la contraseña"
              autoComplete="new-password"
              className={`${inputClass} ${mismatch ? 'border-red-500/60 focus:border-red-400' : ''}`}
            />
          </label>
        )}
      </div>

      {encrypting && password && (
        <div className="flex items-center gap-3 px-1">
          <div className="flex flex-1 gap-1">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  i < Math.max(1, strength.score) ? BAR_COLORS[strength.score] : 'bg-white/10'
                }`}
              />
            ))}
          </div>
          <span className="w-24 text-right text-[11px] text-slate-400">{strength.label}</span>
        </div>
      )}

      {(tooShort || mismatch) && (
        <p className="px-1 text-xs text-red-300">
          {tooShort ? `Usa al menos ${MIN_PASSWORD_LENGTH} caracteres.` : 'Las contraseñas no coinciden.'}
        </p>
      )}
    </div>
  )
}
