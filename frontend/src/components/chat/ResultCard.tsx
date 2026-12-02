import { Download, FileLock2, FileCheck2 } from 'lucide-react'

import { CopyButton } from '@/components/ui/CopyButton'
import type { Result } from '@/types'
import { formatBytes, shortHash } from '@/utils/format'
import { modeTheme } from '@/utils/theme'
import { IntegrityBadge } from './IntegrityBadge'

function OriginalHash({ sha256 }: { sha256: string }) {
  if (!sha256) return null
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-black/20 px-3 py-2">
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-slate-500">SHA-256 del original</p>
        <p className="truncate font-mono text-xs text-slate-300" title={sha256}>
          {shortHash(sha256)}
        </p>
      </div>
      <CopyButton value={sha256} />
    </div>
  )
}

export function ResultCard({ result }: { result: Result }) {
  const theme = modeTheme[result.mode]

  if (result.type === 'file') {
    const Icon = result.mode === 'encrypt' ? FileLock2 : FileCheck2
    return (
      <div className="mt-3 space-y-3">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-3">
          <div className={`grid size-10 shrink-0 place-items-center rounded-lg ${theme.soft}`}>
            <Icon className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white" title={result.fileName}>
              {result.fileName}
            </p>
            <p className="text-xs text-slate-500">{formatBytes(result.size)}</p>
          </div>
          <a
            href={result.url}
            download={result.fileName}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${theme.solid}`}
          >
            <Download className="size-4" />
            Descargar
          </a>
        </div>
        {result.integrity ? <IntegrityBadge integrity={result.integrity} /> : <OriginalHash sha256={result.sha256} />}
      </div>
    )
  }

  return (
    <div className="mt-3 space-y-3">
      <div className="rounded-xl border border-white/10 bg-slate-900/60">
        <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap break-all p-3 font-mono text-[13px] leading-relaxed text-slate-200">
          {result.value}
        </pre>
        <div className="flex justify-end border-t border-white/5 px-1.5 py-1">
          <CopyButton value={result.value} label={result.mode === 'encrypt' ? 'Copiar texto cifrado' : 'Copiar'} />
        </div>
      </div>
      {result.integrity ? <IntegrityBadge integrity={result.integrity} /> : <OriginalHash sha256={result.sha256} />}
    </div>
  )
}
