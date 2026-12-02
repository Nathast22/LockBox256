import { useCallback, useEffect, useRef, useState } from 'react'

import { ApiError } from '@/api/client'
import { decryptFile, decryptText, encryptFile, encryptText } from '@/api/lockbox'
import type { BotMessage, Message, Mode, SendPayload } from '@/types'

const newId = () => crypto.randomUUID()

function errorReply(error: unknown): Omit<BotMessage, 'id' | 'role'> {
  if (error instanceof ApiError) {
    if (error.code === 'decryption_failed') {
      return {
        mood: 'worried',
        text: 'No pude abrirlo. La contraseña es incorrecta o el contenido fue alterado.',
      }
    }
    if (error.code === 'invalid_format') {
      return {
        mood: 'worried',
        text: `Esto no parece algo que yo haya cifrado. ${error.message}.`,
      }
    }
    return { mood: 'worried', text: error.message }
  }
  return { mood: 'worried', text: 'Ocurrió un error inesperado. Vuelve a intentarlo.' }
}

export function useLockboxChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [pendingMode, setPendingMode] = useState<Mode | null>(null)
  const objectUrls = useRef<string[]>([])

  const push = useCallback((message: Message) => {
    setMessages((current) => [...current, message])
  }, [])

  const reply = useCallback(
    (message: Omit<BotMessage, 'id' | 'role'>) => push({ id: newId(), role: 'bot', ...message }),
    [push],
  )

  const toUrl = (blob: Blob) => {
    const url = URL.createObjectURL(blob)
    objectUrls.current.push(url)
    return url
  }

  const send = useCallback(
    async ({ mode, text, file, password }: SendPayload): Promise<boolean> => {
      push({
        id: newId(),
        role: 'user',
        mode,
        ...(file ? { file: { name: file.name, size: file.size } } : { text }),
      })
      setPendingMode(mode)

      try {
        if (file && mode === 'encrypt') {
          const res = await encryptFile(file, password)
          reply({
            mood: 'encrypted',
            text: `¡Listo! Guardé "${file.name}" bajo llave. Sin la contraseña nadie podrá abrirlo.`,
            result: {
              type: 'file',
              mode,
              fileName: res.fileName,
              size: res.blob.size,
              url: toUrl(res.blob),
              sha256: res.sha256,
            },
          })
        } else if (file) {
          const res = await decryptFile(file, password)
          reply({
            mood: res.integrity.ok ? 'decrypted' : 'alarm',
            text: res.integrity.ok
              ? '¡Abierto! El archivo está intacto: su SHA-256 coincide con el original.'
              : '¡Alerta! Lo descifré, pero el SHA-256 no coincide. Este archivo fue modificado.',
            result: {
              type: 'file',
              mode,
              fileName: res.fileName,
              size: res.blob.size,
              url: toUrl(res.blob),
              sha256: res.integrity.computed,
              integrity: res.integrity,
            },
          })
        } else if (mode === 'encrypt') {
          const res = await encryptText(text, password)
          reply({
            mood: 'encrypted',
            text: 'Tu mensaje quedó cifrado. Cópialo y compártelo: solo quien tenga la contraseña podrá leerlo.',
            result: { type: 'text', mode, value: res.ciphertext, sha256: res.sha256 },
          })
        } else {
          const res = await decryptText(text, password)
          reply({
            mood: res.integrity.ok ? 'decrypted' : 'alarm',
            text: res.integrity.ok
              ? 'Esto decía tu mensaje secreto:'
              : '¡Alerta! El SHA-256 no coincide: este mensaje fue modificado.',
            result: {
              type: 'text',
              mode,
              value: res.text,
              sha256: res.integrity.computed,
              integrity: res.integrity,
            },
          })
        }
        return true
      } catch (error) {
        reply(errorReply(error))
        return false
      } finally {
        setPendingMode(null)
      }
    },
    [push, reply],
  )

  const reset = useCallback(() => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url))
    objectUrls.current = []
    setMessages([])
  }, [])

  useEffect(() => () => objectUrls.current.forEach((url) => URL.revokeObjectURL(url)), [])

  return { messages, pendingMode, busy: pendingMode !== null, send, reset }
}
