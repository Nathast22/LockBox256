export type LockboxState =
  | 'greeting'
  | 'thinking'
  | 'encrypted'
  | 'decrypted'
  | 'worried'
  | 'alarm'

const labels: Record<LockboxState, string> = {
  greeting: 'Lockbox saludando',
  thinking: 'Lockbox procesando',
  encrypted: 'Lockbox: archivo cifrado',
  decrypted: 'Lockbox: archivo descifrado',
  worried: 'Lockbox preocupado',
  alarm: 'Lockbox en alerta',
}

const files = import.meta.glob<string>('@/assets/lockbox/*.{webp,png,gif}', {
  eager: true,
  import: 'default',
})

const images: Partial<Record<LockboxState, string>> = {}
for (const [path, url] of Object.entries(files)) {
  const name = path.split('/').pop()!.replace(/\.(webp|png|gif)$/, '') as LockboxState
  images[name] = url
}

interface LockboxProps {
  state: LockboxState
  className?: string
  fit?: 'contain' | 'cover'
}

export function Lockbox({ state, className = 'size-40', fit = 'contain' }: LockboxProps) {
  const src = images[state] ?? images.greeting

  if (!src) {
    return (
      <div
        role="img"
        aria-label={labels[state]}
        className={`grid place-items-center border border-dashed border-slate-600 text-xs text-slate-500 ${className}`}
      >
        {state}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={labels[state]}
      draggable={false}
      className={`select-none ${fit === 'cover' ? 'object-cover' : 'object-contain'} ${className}`}
    />
  )
}
