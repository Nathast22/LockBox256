import { ArrowUp, FileText, Paperclip, X } from 'lucide-react'
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'

import type { Mode, SendPayload } from '@/types'
import { MIN_PASSWORD_LENGTH, formatBytes, isEncryptedText } from '@/utils/format'
import { modeTheme } from '@/utils/theme'
import { ModeToggle } from './ModeToggle'
import { PasswordFields } from './PasswordFields'

interface ComposerProps {
  mode: Mode
  onModeChange: (mode: Mode) => void
  file: File | null
  onAttach: (file: File) => void
  onRemoveFile: () => void
  notice: string | null
  busy: boolean
  onSend: (payload: SendPayload) => void | Promise<void>
}

const placeholders: Record<Mode, string> = {
  encrypt: 'Escribe el texto que quieres cifrar…',
  decrypt: 'Pega aquí el texto cifrado (LB256:…)',
}

export function Composer({ mode, onModeChange, file, onAttach, onRemoveFile, notice, busy, onSend }: ComposerProps) {
  const [text, setText] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const theme = modeTheme[mode]

  const hasContent = file !== null || text.trim().length > 0
  const passwordOk =
    mode === 'decrypt' ? password.length > 0 : password.length >= MIN_PASSWORD_LENGTH && password === confirm
  const canSend = hasContent && passwordOk && !busy

  function changeText(value: string) {
    setText(value)
    if (mode === 'encrypt' && isEncryptedText(value)) onModeChange('decrypt')
  }

  function submit(event?: FormEvent) {
    event?.preventDefault()
    if (!canSend) return
    void onSend({ mode, text: text.trim(), file, password })
    setText('')
    setPassword('')
    setConfirm('')
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-3xl px-4 pb-4">
      {notice && (
        <p className="mb-2 animate-fade-up rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-center text-xs text-slate-300">
          {notice}
        </p>
      )}

      <div
        className={`rounded-3xl border bg-slate-900/80 p-3 shadow-2xl shadow-black/40 backdrop-blur transition-colors duration-300 ${theme.border} ${theme.focus}`}
      >
        <div className="flex items-center justify-between gap-3">
          <ModeToggle mode={mode} onChange={onModeChange} />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            <Paperclip className="size-4" />
            <span className="hidden sm:inline">Adjuntar archivo</span>
          </button>
          <input
            ref={fileInput}
            type="file"
            hidden
            onChange={(e) => {
              const selected = e.target.files?.[0]
              if (selected) onAttach(selected)
              e.target.value = ''
            }}
          />
        </div>

        <div className="mt-3">
          {file ? (
            <div className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${theme.soft}`}>
              <FileText className="size-5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{file.name}</p>
                <p className="text-xs text-slate-400">{formatBytes(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={onRemoveFile}
                aria-label="Quitar archivo"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
          ) : (
            <textarea
              value={text}
              onChange={(e) => changeText(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={placeholders[mode]}
              rows={2}
              className="max-h-40 min-h-12 w-full resize-none bg-transparent px-1 text-[15px] text-white placeholder:text-slate-500 outline-none"
            />
          )}
        </div>

        <div className="mt-3 flex items-end gap-2">
          <div className="flex-1">
            <PasswordFields
              mode={mode}
              password={password}
              confirm={confirm}
              onPassword={setPassword}
              onConfirm={setConfirm}
            />
          </div>
          <button
            type="submit"
            disabled={!canSend}
            aria-label={theme.label}
            className={`grid size-11 shrink-0 place-items-center rounded-xl transition disabled:cursor-not-allowed disabled:opacity-30 ${theme.solid}`}
          >
            <ArrowUp className="size-5" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </form>
  )
}
