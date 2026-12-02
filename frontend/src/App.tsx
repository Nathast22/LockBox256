import { useState } from 'react'

import { Composer } from '@/components/chat/Composer'
import { MessageList } from '@/components/chat/MessageList'
import { Welcome } from '@/components/chat/Welcome'
import { Header } from '@/components/layout/Header'
import { useLockboxChat } from '@/hooks/useLockboxChat'
import type { Mode, SendPayload } from '@/types'
import { MAX_FILE_BYTES, MAX_FILE_MB, isEncryptedFileName } from '@/utils/format'
import { modeTheme } from '@/utils/theme'

export default function App() {
  const chat = useLockboxChat()
  const [mode, setMode] = useState<Mode>('encrypt')
  const [file, setFile] = useState<File | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  function changeMode(next: Mode) {
    setMode(next)
    setNotice(null)
  }

  function attach(selected: File, requested?: Mode) {
    if (selected.size > MAX_FILE_BYTES) {
      setNotice(`"${selected.name}" pesa más de ${MAX_FILE_MB} MB, el máximo permitido.`)
      return
    }
    let next = requested ?? mode
    let message: string | null = null
    if (!requested && mode === 'encrypt' && isEncryptedFileName(selected.name)) {
      next = 'decrypt'
      message = 'Parece un archivo cifrado (.enc), así que cambié a Descifrar.'
    }
    setMode(next)
    setNotice(message)
    setFile(selected)
  }

  async function send(payload: SendPayload) {
    setFile(null)
    setNotice(null)
    const ok = await chat.send(payload)
    if (!ok && payload.file) setFile(payload.file)
  }

  function reset() {
    chat.reset()
    setFile(null)
    setNotice(null)
  }

  const empty = chat.messages.length === 0

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-slate-950 text-slate-100">
      <div
        aria-hidden
        className={`pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-700 ${modeTheme[mode].glow}`}
      />

      <div className="relative z-10">
        <Header canReset={!empty} onReset={reset} />
      </div>

      <main className="relative z-10 flex-1 overflow-y-auto">
        {empty ? (
          <Welcome onFile={attach} />
        ) : (
          <MessageList messages={chat.messages} pendingMode={chat.pendingMode} />
        )}
      </main>

      <div className="relative z-10">
        <Composer
          mode={mode}
          onModeChange={changeMode}
          file={file}
          onAttach={attach}
          onRemoveFile={() => setFile(null)}
          notice={notice}
          busy={chat.busy}
          onSend={send}
        />
      </div>
    </div>
  )
}
