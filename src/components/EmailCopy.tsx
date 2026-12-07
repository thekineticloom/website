import { useState } from 'react'
import { Check, Copy } from './Icons'

/** mailto link + one-click copy, with a fallback for browsers that block the clipboard API. */
export function useCopy(text: string) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }
  return { copied, copy }
}

export function CopyButton({ text, className = '' }: { text: string; className?: string }) {
  const { copied, copy } = useCopy(text)
  return (
    <button type="button" onClick={copy} className={`pill ${className}`} aria-live="polite">
      {copied ? <Check /> : <Copy />}
      <span>{copied ? 'Copied!' : 'Copy email'}</span>
    </button>
  )
}
