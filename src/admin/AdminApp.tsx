import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { siteConfig } from '../config/site.config'
import type { SiteContent } from '../content/types'
import { mergeContent } from '../content/merge'
import { PREVIEW_MESSAGE } from '../content/ContentProvider'
import { MediaView } from '../components/backgrounds/MediaView'
import { Logo } from '../components/ui/Logo'
import { ApiError, api, fmtBytes, type InboxMessage, type MediaItem, type Version } from './api'
import { FieldEditor } from './FieldEditor'
import { LABELS, previewPathFor } from './labels'
import { setAt, type Path } from './path'

const DRAFT_KEY = 'tkl-admin-draft-v1'
type Tab = keyof SiteContent | 'media' | 'inbox' | 'history'
const SECTIONS: (keyof SiteContent)[] = ['site', 'hero', 'home', 'about', 'services', 'industries', 'process', 'testimonials', 'cta', 'contact', 'footer']

export default function AdminApp() {
  const [auth, setAuth] = useState<'checking' | 'in' | 'out' | 'offline'>('checking')
  const [setupMsg, setSetupMsg] = useState('')

  useEffect(() => {
    document.title = 'Editor — The Kinetic Loom'
    document.documentElement.dataset.theme = 'night'
    api
      .session()
      .then((r) => setAuth(r.authed ? 'in' : 'out'))
      .catch((e: ApiError) => {
        setSetupMsg(e.message)
        setAuth(e.status === 503 ? 'offline' : e.status === 404 ? 'offline' : 'out')
      })
  }, [])

  if (auth === 'checking') return <div className="flex min-h-screen-safe items-center justify-center bg-[#090c14] text-white/60">Loading editor…</div>
  if (auth !== 'in') return <Login offline={auth === 'offline'} message={setupMsg} onDone={() => setAuth('in')} />
  return <Editor onLogout={() => setAuth('out')} />
}

function Login({ onDone, offline, message }: { onDone: () => void; offline: boolean; message: string }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await api.login(pw)
      onDone()
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="relative flex min-h-screen-safe items-center justify-center p-5 text-white">
      <MediaView media={siteConfig.hero.background} priority />
      <div className="scrim-page absolute inset-0" />
      <form onSubmit={submit} className="glass-strong relative w-full max-w-sm rounded-3xl p-8">
        <Logo animate className="mx-auto h-16 w-auto [--logo-accent:currentColor]" />
        <h1 className="mt-6 text-center font-wide text-sm tracking-widest uppercase">Website editor</h1>
        {offline ? (
          <p className="mt-6 rounded-lg bg-amber-500/15 p-3 text-sm text-amber-200">{message || 'The editor backend is not reachable.'}</p>
        ) : (
          <>
            <label htmlFor="pw" className="mt-8 block text-sm text-white/80">
              Password
            </label>
            <input id="pw" type="password" autoComplete="current-password" autoFocus className="adm-input mt-2 py-3 text-base" value={pw} onChange={(e) => setPw(e.target.value)} />
            {err && (
              <p className="mt-3 text-sm text-red-300" role="alert">
                {err}
              </p>
            )}
            <button type="submit" disabled={busy || !pw} className="adm-btn-primary mt-6 w-full py-3">
              {busy ? 'Checking…' : 'Log in'}
            </button>
          </>
        )}
        <a href="/" className="mt-6 block text-center text-xs text-white/50 hover:text-white">
          ← Back to website
        </a>
      </form>
    </div>
  )
}

function validate(c: SiteContent): string[] {
  const errs: string[] = []
  const slugs = c.industries.items.map((i) => i.slug)
  slugs.forEach((s, i) => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)) errs.push(`Industry "${c.industries.items[i].title}" has an invalid web address (slug): "${s}"`)
  })
  if (new Set(slugs).size !== slugs.length) errs.push('Two industries share the same web address (slug).')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.site.email)) errs.push('The contact email address does not look valid.')
  c.industries.items.forEach((ind) => {
    const ids = ind.projects.map((p) => p.id)
    if (new Set(ids).size !== ids.length) errs.push(`Two projects in ${ind.title} share the same ID.`)
  })
  if (!c.services.slides.length) errs.push('What We Do needs at least one slide.')
  return errs
}

function Editor({ onLogout }: { onLogout: () => void }) {
  const [published, setPublished] = useState<SiteContent | null>(null)
  const [draft, setDraft] = useState<SiteContent | null>(null)
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('hero')
  const [focusPath, setFocusPath] = useState<Path>(['hero'])
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [publishing, setPublishing] = useState(false)
  const [restoreOffer, setRestoreOffer] = useState<SiteContent | null>(null)
  const [device, setDevice] = useState<'mobile' | 'tablet' | 'desktop'>('desktop')
  const [showPreview, setShowPreview] = useState(true)
  const [previewPath, setPreviewPath] = useState('/')
  const [navOpen, setNavOpen] = useState(false)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const flash = (kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text })
    window.setTimeout(() => setToast(null), kind === 'ok' ? 3500 : 7000)
  }

  // Load what's live now
  useEffect(() => {
    api
      .getContent()
      .then(({ content, updatedAt }) => {
        const live = mergeContent(siteConfig, content)
        setPublished(live)
        setDraft(live)
        setUpdatedAt(updatedAt)
        try {
          const saved = localStorage.getItem(DRAFT_KEY)
          if (saved) {
            const parsed = mergeContent(siteConfig, JSON.parse(saved))
            if (JSON.stringify(parsed) !== JSON.stringify(live)) setRestoreOffer(parsed)
          }
        } catch {
          /* ignore */
        }
      })
      .catch((e: ApiError) => {
        if (e.status === 401) onLogout()
        else flash('err', e.message)
      })
  }, [onLogout])

  const dirty = useMemo(() => !!draft && !!published && JSON.stringify(draft) !== JSON.stringify(published), [draft, published])

  // Autosave draft locally so nothing is lost if the tab closes
  useEffect(() => {
    if (!draft || !published) return
    const t = window.setTimeout(() => {
      try {
        if (dirty) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
        else localStorage.removeItem(DRAFT_KEY)
      } catch {
        /* storage full */
      }
    }, 400)
    return () => window.clearTimeout(t)
  }, [draft, dirty, published])

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  // Live preview: push the draft into the iframe
  const sendPreview = useCallback(() => {
    if (draft) iframeRef.current?.contentWindow?.postMessage({ type: PREVIEW_MESSAGE, content: draft }, window.location.origin)
  }, [draft])
  useEffect(() => {
    const t = window.setTimeout(sendPreview, 120)
    return () => window.clearTimeout(t)
  }, [sendPreview])
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === 'tkl:preview-ready') sendPreview()
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [sendPreview])

  // Follow the section being edited in the preview
  useEffect(() => {
    if (draft) setPreviewPath(previewPathFor(focusPath, draft))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusPath.join('/')])

  const onChange = useCallback((path: Path, value: unknown) => {
    setDraft((d) => (d ? setAt(d, path, value) : d))
    setFocusPath(path)
  }, [])

  const publish = async () => {
    if (!draft) return
    const errs = validate(draft)
    if (errs.length) return flash('err', errs.join(' '))
    setPublishing(true)
    try {
      const r = await api.publish(draft)
      setPublished(draft)
      setUpdatedAt(r.publishedAt)
      localStorage.removeItem(DRAFT_KEY)
      flash('ok', 'Published! Your changes are live on the website.')
    } catch (e) {
      if ((e as ApiError).status === 401) onLogout()
      flash('err', (e as Error).message)
    } finally {
      setPublishing(false)
    }
  }

  const discard = () => {
    if (!published || !window.confirm('Discard all unpublished changes?')) return
    setDraft(published)
    localStorage.removeItem(DRAFT_KEY)
  }

  const logout = async () => {
    await api.logout().catch(() => {})
    onLogout()
  }

  const exportJson = () => {
    if (!draft) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' }))
    a.download = `tkl-site-content-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  const importJson = (file?: File) => {
    if (!file) return
    file.text().then((t) => {
      try {
        setDraft(mergeContent(siteConfig, JSON.parse(t)))
        flash('ok', 'Imported into the editor. Review, then Publish.')
      } catch {
        flash('err', 'That file is not valid content JSON.')
      }
    })
  }

  if (!draft) return <div className="flex min-h-screen-safe items-center justify-center bg-[#090c14] text-white/60">Loading content…</div>

  const widths = { mobile: 390, tablet: 820, desktop: 1366 }
  const isSection = (t: Tab): t is keyof SiteContent => (SECTIONS as string[]).includes(t)

  return (
    <div className="flex h-screen-safe flex-col overflow-hidden bg-[#090c14] text-white">
      {/* Top bar */}
      <header className="flex shrink-0 items-center gap-2 border-b border-white/10 px-3 py-2 md:px-4" style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}>
        <button type="button" className="adm-icon md:hidden" onClick={() => setNavOpen((o) => !o)} aria-label="Sections">
          ☰
        </button>
        <Logo className="h-7 w-auto [--logo-accent:currentColor]" />
        <span className="hidden text-sm font-semibold md:inline">Editor</span>
        <span className="ml-2 hidden text-xs text-white/45 lg:inline">{updatedAt ? `Last published ${new Date(updatedAt).toLocaleString()}` : 'Showing built-in defaults (nothing published yet)'}</span>
        <div className="ml-auto flex items-center gap-2">
          {dirty && <span className="hidden rounded-full bg-amber-400/15 px-2.5 py-1 text-xs text-amber-200 sm:inline">Unpublished changes</span>}
          <button type="button" className="adm-btn hidden md:inline-flex" onClick={() => setShowPreview((s) => !s)}>
            {showPreview ? 'Hide preview' : 'Show preview'}
          </button>
          <button type="button" className="adm-btn" onClick={discard} disabled={!dirty}>
            Discard
          </button>
          <button type="button" className="adm-btn-primary" onClick={publish} disabled={!dirty || publishing}>
            {publishing ? 'Publishing…' : 'Publish'}
          </button>
        </div>
      </header>

      {restoreOffer && (
        <div className="flex flex-wrap items-center gap-3 border-b border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm text-amber-100">
          You have unpublished edits saved from last time.
          <button
            type="button"
            className="adm-btn-sm"
            onClick={() => {
              setDraft(restoreOffer)
              setRestoreOffer(null)
            }}
          >
            Restore them
          </button>
          <button
            type="button"
            className="adm-btn-sm"
            onClick={() => {
              localStorage.removeItem(DRAFT_KEY)
              setRestoreOffer(null)
            }}
          >
            Throw away
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <nav
          className={`${navOpen ? 'flex' : 'hidden'} absolute inset-y-0 left-0 z-30 mt-14 w-64 flex-col overflow-y-auto border-r border-white/10 bg-[#0b0f19] p-3 md:static md:mt-0 md:flex md:w-56`}
          aria-label="Editor sections"
        >
          <p className="px-2 pb-1 text-[11px] font-semibold tracking-wider text-white/40 uppercase">Website content</p>
          {SECTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setTab(s)
                setFocusPath([s])
                setNavOpen(false)
              }}
              className={`rounded-lg px-2 py-2 text-left text-sm ${tab === s ? 'bg-white/10 font-semibold' : 'text-white/75 hover:bg-white/5'}`}
            >
              {LABELS[s]}
            </button>
          ))}
          <p className="mt-4 px-2 pb-1 text-[11px] font-semibold tracking-wider text-white/40 uppercase">Manage</p>
          {(
            [
              ['media', 'Media library'],
              ['inbox', 'Inbox (contact form)'],
              ['history', 'Versions & backup'],
            ] as const
          ).map(([t, l]) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTab(t)
                setNavOpen(false)
              }}
              className={`rounded-lg px-2 py-2 text-left text-sm ${tab === t ? 'bg-white/10 font-semibold' : 'text-white/75 hover:bg-white/5'}`}
            >
              {l}
            </button>
          ))}
          <div className="mt-auto space-y-1 pt-6">
            <a href="/" target="_blank" rel="noreferrer" className="block rounded-lg px-2 py-2 text-sm text-white/75 hover:bg-white/5">
              View live site ↗
            </a>
            <button type="button" onClick={logout} className="w-full rounded-lg px-2 py-2 text-left text-sm text-white/75 hover:bg-white/5">
              Log out
            </button>
          </div>
        </nav>

        {/* Editor panel */}
        <main className={`min-h-0 flex-1 overflow-y-auto ${showPreview ? 'md:max-w-[34rem] md:flex-none md:basis-[34rem]' : ''}`}>
          <div className="space-y-5 p-4 pb-24 md:p-6">
            {isSection(tab) && (
              <>
                <h2 className="text-lg font-semibold">{LABELS[tab]}</h2>
                <FieldEditor value={draft[tab]} path={[tab]} onChange={onChange} />
              </>
            )}
            {tab === 'media' && <MediaLibrary />}
            {tab === 'inbox' && <Inbox />}
            {tab === 'history' && (
              <History
                onLoad={(c) => {
                  setDraft(mergeContent(siteConfig, c))
                  setTab('hero')
                  flash('ok', 'Version loaded into the editor. Press Publish to make it live again.')
                }}
                onReset={() => {
                  if (window.confirm('Load the original built-in content into the editor? (Nothing changes live until you Publish.)')) setDraft(siteConfig)
                }}
                onExport={exportJson}
                onImport={importJson}
              />
            )}
          </div>
        </main>

        {/* Live preview */}
        {showPreview && (
          <section className="hidden min-w-0 flex-1 flex-col border-l border-white/10 bg-black/40 md:flex" aria-label="Live preview">
            <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
              <select className="adm-input max-w-56 py-1 text-xs" value={previewPath} onChange={(e) => setPreviewPath(e.target.value)} aria-label="Preview page">
                {['/', '/about', '/what-we-do', '/industries', ...draft.industries.items.map((i) => `/industries/${i.slug}`), '/process', '/contact'].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <div className="ml-auto flex overflow-hidden rounded-lg border border-white/15 text-xs">
                {(['mobile', 'tablet', 'desktop'] as const).map((d) => (
                  <button key={d} type="button" onClick={() => setDevice(d)} className={`px-2.5 py-1 capitalize ${device === d ? 'bg-white text-black' : 'text-white/70 hover:bg-white/10'}`}>
                    {d}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-white/40">Preview shows unpublished edits</span>
            </div>
            <ScaledFrame width={widths[device]}>
              <iframe ref={iframeRef} key={previewPath} title="Live preview" src={`${previewPath}?preview=1`} className="h-full w-full border-0 bg-black" />
            </ScaledFrame>
          </section>
        )}
      </div>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-50 max-w-[92vw] -translate-x-1/2 rounded-xl px-4 py-3 text-sm shadow-2xl ${toast.kind === 'ok' ? 'bg-emerald-400 text-black' : 'bg-red-500 text-white'}`}
        >
          {toast.text}
        </div>
      )}
    </div>
  )
}

/** Shows the iframe at a real device width, scaled down to fit the panel. */
function ScaledFrame({ width, children }: { width: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 800, h: 600 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const scale = Math.min(1, (box.w - 24) / width)
  return (
    <div ref={ref} className="relative min-h-0 flex-1 overflow-hidden">
      <div
        className="absolute top-3 left-1/2 origin-top overflow-hidden rounded-lg border border-white/10 shadow-2xl"
        style={{ width, height: (box.h - 24) / scale, transform: `translateX(-50%) scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  )
}

function MediaLibrary() {
  const [data, setData] = useState<{ items: MediaItem[]; totalBytes: number } | null>(null)
  const [err, setErr] = useState('')
  const load = () =>
    api
      .media()
      .then(setData)
      .catch((e) => setErr(e.message))
  useEffect(() => {
    load()
  }, [])
  const del = async (key: string) => {
    if (!window.confirm('Delete this file permanently? Any section still using it will show a broken image.')) return
    await api.deleteMedia(key).catch((e) => setErr(e.message))
    load()
  }
  const used = data ? data.totalBytes / (10 * 1024 ** 3) : 0
  return (
    <div>
      <h2 className="text-lg font-semibold">Media library</h2>
      <p className="mt-1 text-sm text-white/60">Everything you&apos;ve uploaded. To use a file, open a section, click Change on any photo/video and pick Library.</p>
      {data && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-white/60">
            <span>{fmtBytes(data.totalBytes)} used</span>
            <span>10 GB free tier</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-sky-400" style={{ width: `${Math.max(1, used * 100)}%` }} />
          </div>
        </div>
      )}
      {err && <p className="mt-3 text-sm text-red-300">{err}</p>}
      <div className="mt-5 grid grid-cols-2 gap-3">
        {data?.items.map((i) => (
          <div key={i.key} className="overflow-hidden rounded-lg border border-white/10">
            <div className="aspect-video bg-black">
              {i.contentType.startsWith('video') ? <video src={i.url} muted preload="metadata" controls className="h-full w-full object-cover" /> : <img src={i.url} alt="" loading="lazy" className="h-full w-full object-cover" />}
            </div>
            <div className="flex items-center justify-between gap-2 p-2">
              <span className="truncate text-[11px] text-white/60">
                {i.key.split('/').pop()} · {fmtBytes(i.size)}
              </span>
              <button type="button" className="adm-btn-sm shrink-0" onClick={() => del(i.key)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      {data && data.items.length === 0 && <p className="mt-4 text-sm text-white/50">No uploads yet.</p>}
    </div>
  )
}

function Inbox() {
  const [msgs, setMsgs] = useState<InboxMessage[] | null>(null)
  const [err, setErr] = useState('')
  const load = () =>
    api
      .inbox()
      .then((r) => setMsgs(r.messages))
      .catch((e) => setErr(e.message))
  useEffect(() => {
    load()
  }, [])
  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Inbox</h2>
        <button type="button" className="adm-btn-sm" onClick={load}>
          Refresh
        </button>
      </div>
      <p className="mt-1 text-sm text-white/60">Messages sent through the contact form (newest first).</p>
      {err && <p className="mt-3 text-sm text-red-300">{err}</p>}
      <div className="mt-4 space-y-3">
        {msgs?.map((m) => (
          <article key={m.key} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-semibold">
                {m.firstName} {m.lastName}
              </p>
              <time className="text-xs text-white/45">{new Date(m.receivedAt).toLocaleString()}</time>
            </div>
            <a href={`mailto:${m.email}`} className="text-sm text-sky-300 hover:underline">
              {m.email}
            </a>
            {m.phone && (
              <a href={`tel:${String(m.phone).replace(/[^+\d]/g, '')}`} className="ml-3 text-sm text-sky-300 hover:underline">
                {m.phone}
              </a>
            )}
            <p className="mt-3 text-sm whitespace-pre-wrap text-white/85">{m.message}</p>
            <div className="mt-3 flex gap-2">
              <a className="adm-btn-sm" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your enquiry to The Kinetic Loom')}`}>
                Reply
              </a>
              <button
                type="button"
                className="adm-btn-sm"
                onClick={async () => {
                  if (!window.confirm('Delete this message?')) return
                  await api.deleteMessage(m.key).catch(() => {})
                  load()
                }}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
        {msgs && msgs.length === 0 && <p className="text-sm text-white/50">No messages yet.</p>}
      </div>
    </div>
  )
}

function History({ onLoad, onReset, onExport, onImport }: { onLoad: (c: SiteContent) => void; onReset: () => void; onExport: () => void; onImport: (f?: File) => void }) {
  const [versions, setVersions] = useState<Version[] | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    api
      .history()
      .then((r) => setVersions(r.versions))
      .catch((e) => setErr(e.message))
  }, [])
  return (
    <div>
      <h2 className="text-lg font-semibold">Versions & backup</h2>
      <p className="mt-1 text-sm text-white/60">Every Publish is saved (last 50). Load an older version, check the preview, then Publish to roll back.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="adm-btn-sm" onClick={onExport}>
          Download backup (.json)
        </button>
        <label className="adm-btn-sm cursor-pointer">
          Import backup
          <input type="file" accept="application/json" className="hidden" onChange={(e) => onImport(e.target.files?.[0])} />
        </label>
        <button type="button" className="adm-btn-sm" onClick={onReset}>
          Load original defaults
        </button>
      </div>
      {err && <p className="mt-3 text-sm text-red-300">{err}</p>}
      <ul className="mt-5 divide-y divide-white/10 rounded-xl border border-white/10">
        {versions?.map((v, i) => (
          <li key={v.key} className="flex items-center justify-between gap-3 px-3 py-2.5">
            <span className="text-sm">
              {new Date(v.savedAt).toLocaleString()} {i === 0 && <span className="ml-2 rounded bg-emerald-400/20 px-1.5 py-0.5 text-[10px] text-emerald-200">LIVE</span>}
            </span>
            <button
              type="button"
              className="adm-btn-sm"
              onClick={() =>
                api
                  .version(v.key)
                  .then((r) => onLoad(r.content))
                  .catch((e) => setErr(e.message))
              }
            >
              Load
            </button>
          </li>
        ))}
        {versions && versions.length === 0 && <li className="px-3 py-3 text-sm text-white/50">Nothing published yet.</li>}
      </ul>
    </div>
  )
}
