export const MAX_FILE_MB = 20
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024
export const MIN_PASSWORD_LENGTH = 8
export const TEXT_PREFIX = 'LB256:'

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function shortHash(hash: string): string {
  return hash.length > 20 ? `${hash.slice(0, 8)}…${hash.slice(-8)}` : hash
}

export function isEncryptedFileName(name: string): boolean {
  return name.toLowerCase().endsWith('.enc')
}

export function isEncryptedText(text: string): boolean {
  return text.trim().startsWith(TEXT_PREFIX)
}

export function fileNameFromDisposition(header: string | null): string | null {
  if (!header) return null
  const plain = /filename="([^"]+)"/i.exec(header)?.[1] ?? null
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header)
  if (!encoded) return plain
  try {
    return decodeURIComponent(encoded[1])
  } catch {
    return plain
  }
}
