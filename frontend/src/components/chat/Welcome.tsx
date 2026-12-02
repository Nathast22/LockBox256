import { Lockbox } from '@/components/mascot/Lockbox'
import type { Mode } from '@/types'
import { ActionCards } from './ActionCards'

export function Welcome({ onFile }: { onFile: (file: File, mode: Mode) => void }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl animate-fade-up flex-col items-center px-4 py-8 text-center">
      <Lockbox state="greeting" className="h-40 w-72 sm:h-48 sm:w-80" />
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">¡Hola! Soy Lockbox</h1>
      <p className="mt-2 max-w-md text-slate-400">
        Protejo tus archivos y mensajes con cifrado AES-256. ¿Qué quieres guardar bajo llave hoy?
      </p>
      <div className="mt-8 w-full">
        <ActionCards onFile={onFile} />
      </div>
      <p className="mt-6 text-sm text-slate-500">
        También puedes escribir un mensaje abajo para cifrarlo o pegar uno cifrado para leerlo.
      </p>
    </div>
  )
}
