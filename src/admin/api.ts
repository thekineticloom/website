import type { SiteContent } from '../content/types'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    credentials: 'same-origin',
    ...init,
    headers: { 'X-TKL-Admin': '1', ...(init.headers || {}) },
  })
  let data: unknown = null
  try {
    data = await res.json()
  } catch {
    /* empty */
  }
  if (!res.ok) {
    const msg = (data as { error?: string } | null)?.error
    throw new ApiError(res.status, msg || (res.status === 404 ? 'The admin API is not running (see the guide: npm run dev:full).' : `Request failed (${res.status})`))
  }
  return data as T
}

export interface MediaItem {
  key: string
  url: string
  size: number
  uploadedAt: string
  contentType: string
}
export interface InboxMessage {
  key: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  message: string
  page: string
  receivedAt: string
  country?: string
}
export interface Version {
  key: string
  size: number
  savedAt: string
}

export const api = {
  session: () => call<{ authed: boolean }>('/api/admin/login'),
  login: (password: string) =>
    call<{ ok: true }>('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) }),
  logout: () => call<{ ok: true }>('/api/admin/login', { method: 'DELETE' }),
  getContent: () => call<{ content: Partial<SiteContent> | null; updatedAt: string | null }>('/api/admin/content'),
  publish: (content: SiteContent) =>
    call<{ ok: true; publishedAt: string }>('/api/admin/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) }),
  history: () => call<{ versions: Version[] }>('/api/admin/history'),
  version: (key: string) => call<{ content: SiteContent }>(`/api/admin/history?key=${encodeURIComponent(key)}`),
  media: () => call<{ items: MediaItem[]; totalBytes: number }>('/api/admin/media'),
  deleteMedia: (key: string) => call<{ ok: true }>(`/api/admin/media?key=${encodeURIComponent(key)}`, { method: 'DELETE' }),
  inbox: () => call<{ messages: InboxMessage[] }>('/api/admin/inbox'),
  deleteMessage: (key: string) => call<{ ok: true }>(`/api/admin/inbox?key=${encodeURIComponent(key)}`, { method: 'DELETE' }),
}

export const MAX_UPLOAD = 95 * 1024 * 1024

/** Upload with progress (fetch can't report upload progress, XHR can). */
export function uploadFile(file: File, onProgress: (pct: number) => void) {
  return new Promise<{ url: string; key: string; type: 'image' | 'video' }>((resolve, reject) => {
    if (file.size > MAX_UPLOAD) return reject(new Error(`"${file.name}" is ${(file.size / 1048576).toFixed(0)} MB. The limit is 95 MB — compress it first (see the video guide).`))
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/admin/upload')
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
    xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name))
    xhr.setRequestHeader('X-TKL-Admin', '1')
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    xhr.onload = () => {
      let data: { error?: string; url?: string; key?: string; type?: 'image' | 'video' } = {}
      try {
        data = JSON.parse(xhr.responseText)
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300 && data.url) resolve(data as { url: string; key: string; type: 'image' | 'video' })
      else reject(new Error(data.error || `Upload failed (${xhr.status})`))
    }
    xhr.onerror = () => reject(new Error('Network error during upload'))
    xhr.send(file)
  })
}

export const fmtBytes = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)
