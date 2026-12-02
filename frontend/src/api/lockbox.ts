import { request } from '@/api/client'
import type { Integrity } from '@/types'
import { fileNameFromDisposition } from '@/utils/format'

export interface FileResponse {
  blob: Blob
  fileName: string
}

export interface EncryptedFile extends FileResponse {
  sha256: string
}

export interface DecryptedFile extends FileResponse {
  integrity: Integrity
}

function fileForm(file: File, password: string): FormData {
  const form = new FormData()
  form.append('file', file)
  form.append('password', password)
  return form
}

function integrityFromHeaders(headers: Headers): Integrity {
  return {
    stored: headers.get('X-Stored-SHA256') ?? '',
    computed: headers.get('X-Computed-SHA256') ?? '',
    ok: headers.get('X-Integrity') === 'ok',
  }
}

export async function encryptFile(file: File, password: string): Promise<EncryptedFile> {
  const res = await request('/api/files/encrypt', { method: 'POST', body: fileForm(file, password) })
  return {
    blob: await res.blob(),
    fileName: fileNameFromDisposition(res.headers.get('Content-Disposition')) ?? `${file.name}.enc`,
    sha256: res.headers.get('X-Original-SHA256') ?? '',
  }
}

export async function decryptFile(file: File, password: string): Promise<DecryptedFile> {
  const res = await request('/api/files/decrypt', { method: 'POST', body: fileForm(file, password) })
  return {
    blob: await res.blob(),
    fileName:
      fileNameFromDisposition(res.headers.get('Content-Disposition')) ??
      file.name.replace(/\.enc$/i, ''),
    integrity: integrityFromHeaders(res.headers),
  }
}

function postJson(path: string, body: unknown): Promise<Response> {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export async function encryptText(text: string, password: string) {
  const res = await postJson('/api/text/encrypt', { text, password })
  return (await res.json()) as { ciphertext: string; sha256: string }
}

export async function decryptText(ciphertext: string, password: string) {
  const res = await postJson('/api/text/decrypt', { ciphertext, password })
  const body = (await res.json()) as {
    text: string
    stored_sha256: string
    computed_sha256: string
    integrity: boolean
  }
  return {
    text: body.text,
    integrity: { stored: body.stored_sha256, computed: body.computed_sha256, ok: body.integrity },
  }
}
