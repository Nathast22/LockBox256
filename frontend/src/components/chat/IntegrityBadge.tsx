import { ShieldAlert, ShieldCheck } from 'lucide-react'

import type { Integrity } from '@/types'
import { shortHash } from '@/utils/format'

export function IntegrityBadge({ integrity }: { integrity: Integrity }) {
  const { ok } = integrity
  return (
    <div
      className={`rounded-xl border p-3 ${
        ok ? 'border-emerald-500/30 bg-emerald-500/[0.07]' : 'border-red-500/40 bg-red-500/10'
      }`}
    >
      <div className={`flex items-center gap-2 text-sm font-semibold ${ok ? 'text-emerald-300' : 'text-red-300'}`}>
        {ok ? <ShieldCheck className="size-4" /> : <ShieldAlert className="size-4" />}
        {ok ? 'Integridad verificada' : 'Integridad comprometida'}
      </div>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-xs">
        <dt className="text-slate-500">Guardado</dt>
        <dd className="truncate text-slate-300" title={integrity.stored}>
          {shortHash(integrity.stored)}
        </dd>
        <dt className="text-slate-500">Calculado</dt>
        <dd className="truncate text-slate-300" title={integrity.computed}>
          {shortHash(integrity.computed)}
        </dd>
      </dl>
      <p className="mt-2 text-xs text-slate-400">
        {ok
          ? 'El SHA-256 del resultado es idéntico al del original.'
          : 'El SHA-256 del resultado no coincide con el guardado.'}
      </p>
    </div>
  )
}
