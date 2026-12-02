import { FileLock2, FileKey2 } from 'lucide-react'
import { useDropzone } from 'react-dropzone'

import type { Mode } from '@/types'
import { MAX_FILE_MB } from '@/utils/format'

interface ActionCardsProps {
  onFile: (file: File, mode: Mode) => void
}

const cards = {
  encrypt: {
    icon: FileLock2,
    title: 'Cifrar archivo',
    hint: 'Arrastra cualquier archivo o haz clic para elegirlo',
    idle: 'border-emerald-500/25 hover:border-emerald-400/60 hover:bg-emerald-500/[0.06]',
    active: 'border-emerald-400 bg-emerald-500/10 scale-[1.02]',
    iconBox: 'bg-emerald-500/15 text-emerald-300',
  },
  decrypt: {
    icon: FileKey2,
    title: 'Descifrar archivo',
    hint: 'Arrastra tu archivo .enc o haz clic para elegirlo',
    idle: 'border-violet-500/25 hover:border-violet-400/60 hover:bg-violet-500/[0.06]',
    active: 'border-violet-400 bg-violet-500/10 scale-[1.02]',
    iconBox: 'bg-violet-500/15 text-violet-300',
  },
}

function DropCard({ mode, onFile }: { mode: Mode; onFile: ActionCardsProps['onFile'] }) {
  const card = cards[mode]
  const Icon = card.icon
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    onDrop: (accepted) => accepted[0] && onFile(accepted[0], mode),
  })

  return (
    <div
      {...getRootProps()}
      className={`group flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-5 py-6 text-center transition duration-200 ${
        isDragActive ? card.active : card.idle
      }`}
    >
      <input {...getInputProps()} aria-label={card.title} />
      <div className={`grid size-12 place-items-center rounded-xl transition group-hover:scale-110 ${card.iconBox}`}>
        <Icon className="size-6" />
      </div>
      <div>
        <p className="font-semibold text-white">{card.title}</p>
        <p className="mt-1 text-sm text-slate-400">{isDragActive ? 'Suéltalo aquí' : card.hint}</p>
      </div>
      <p className="text-[11px] text-slate-500">Máximo {MAX_FILE_MB} MB</p>
    </div>
  )
}

export function ActionCards({ onFile }: ActionCardsProps) {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <DropCard mode="encrypt" onFile={onFile} />
      <DropCard mode="decrypt" onFile={onFile} />
    </div>
  )
}
