import { FileText, KeyRound } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { Lockbox } from '@/components/mascot/Lockbox'
import type { BotMessage, Message, Mode, UserMessage } from '@/types'
import { formatBytes } from '@/utils/format'
import { modeTheme } from '@/utils/theme'
import { ResultCard } from './ResultCard'

function Avatar({ mood }: { mood: BotMessage['mood'] }) {
  return (
    <div className="size-20 shrink-0 overflow-hidden sm:size-28">
      <Lockbox state={mood} fit="cover" className="size-full scale-[1.25]" />
    </div>
  )
}

function UserBubble({ message }: { message: UserMessage }) {
  const theme = modeTheme[message.mode]
  return (
    <div className="flex animate-fade-up justify-end">
      <div className={`max-w-[85%] rounded-2xl rounded-br-md border px-4 py-3 sm:max-w-[75%] ${theme.bubble}`}>
        <p className={`mb-1.5 text-[11px] font-semibold uppercase tracking-wide ${theme.text}`}>{theme.label}</p>
        {message.file ? (
          <div className="flex items-center gap-2.5">
            <FileText className="size-5 shrink-0 text-slate-300" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{message.file.name}</p>
              <p className="text-xs text-slate-400">{formatBytes(message.file.size)}</p>
            </div>
          </div>
        ) : (
          <p className="whitespace-pre-wrap break-words text-sm text-white">{message.text}</p>
        )}
        <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
          <KeyRound className="size-3" /> Contraseña ingresada
        </p>
      </div>
    </div>
  )
}

function BotBubble({ message }: { message: BotMessage }) {
  const alert = message.mood === 'alarm'
  return (
    <div className="flex animate-fade-up items-start gap-3">
      <Avatar mood={message.mood} />
      <div
        className={`min-w-0 max-w-[85%] rounded-2xl rounded-tl-md border px-4 py-3 sm:max-w-[75%] ${
          alert ? 'border-red-500/40 bg-red-500/10' : 'border-white/10 bg-white/[0.04]'
        }`}
      >
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Lockbox</p>
        <p className={`mt-1 text-sm leading-relaxed ${alert ? 'text-red-200' : 'text-slate-200'}`}>{message.text}</p>
        {message.result && <ResultCard result={message.result} />}
      </div>
    </div>
  )
}

function ThinkingBubble({ mode }: { mode: Mode }) {
  return (
    <div className="flex animate-fade-up items-start gap-3">
      <Avatar mood="thinking" />
      <div className="rounded-2xl rounded-tl-md border border-white/10 bg-white/[0.04] px-4 py-3">
        <p className="flex items-center gap-2 text-sm text-slate-300">
          {mode === 'encrypt' ? 'Cifrando' : 'Descifrando'}
          <span className="flex gap-1" aria-hidden>
            <span className="size-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-slate-400" />
          </span>
        </p>
      </div>
    </div>
  )
}

export function MessageList({ messages, pendingMode }: { messages: Message[]; pendingMode: Mode | null }) {
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, pendingMode])

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6" aria-live="polite">
      {messages.map((message) =>
        message.role === 'user' ? (
          <UserBubble key={message.id} message={message} />
        ) : (
          <BotBubble key={message.id} message={message} />
        ),
      )}
      {pendingMode && <ThinkingBubble mode={pendingMode} />}
      <div ref={end} />
    </div>
  )
}
