import { RotateCcw } from 'lucide-react'

interface HeaderProps {
  canReset: boolean
  onReset: () => void
}

export function Header({ canReset, onReset }: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-white/5 px-4 py-3 sm:px-6">
      <div className="leading-tight">
        <p className="font-semibold tracking-tight text-white">LockBox256</p>
        <p className="text-[11px] text-slate-500">AES-256 · PBKDF2 · SHA-256</p>
      </div>

      <button
        type="button"
        onClick={onReset}
        disabled={!canReset}
        className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white disabled:pointer-events-none disabled:opacity-40"
      >
        <RotateCcw className="size-4" />
        <span className="hidden sm:inline">Nueva sesión</span>
      </button>
    </header>
  )
}
