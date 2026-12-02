import type { LockboxState } from '@/components/mascot/Lockbox'

export type Mode = 'encrypt' | 'decrypt'

export interface Integrity {
  stored: string
  computed: string
  ok: boolean
}

export type Result =
  | {
      type: 'file'
      mode: Mode
      fileName: string
      size: number
      url: string
      sha256: string
      integrity?: Integrity
    }
  | {
      type: 'text'
      mode: Mode
      value: string
      sha256: string
      integrity?: Integrity
    }

export interface UserMessage {
  id: string
  role: 'user'
  mode: Mode
  text?: string
  file?: { name: string; size: number }
}

export interface BotMessage {
  id: string
  role: 'bot'
  mood: LockboxState
  text: string
  result?: Result
}

export type Message = UserMessage | BotMessage

export interface SendPayload {
  mode: Mode
  text: string
  file: File | null
  password: string
}
