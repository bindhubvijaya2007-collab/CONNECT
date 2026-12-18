import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Icon } from '../components/Icons'
import { Modal } from '../components/Modal'

type Portal = {
  id: string
  name: string
  provider: 'adzuna' | 'jooble'
  appId: string
  keyHint: string
  hasKey: boolean
  configured: boolean
  keywords: string
  location: string
  enabled: boolean
  lastSyncAt: number | null
  lastStatus: string | null
  lastMessage: string | null
  createdAt: number
}

type ProviderInfo = {
  id: 'adzuna' | 'jooble'
  name: string
  needsAppId: boolean
  keyLabel: string
  signupUrl: string
  note: string
}

type PortalInfo = {
  portals: Portal[]
  providers: ProviderInfo[]
  unsupported: string[]
  unsupportedNote: string
}

type SyncOutcome = { id: string; name: string; ok: boolean; imported: number; skipped: number; message: string }

const EXTERNAL_BOARDS = [
  { name: 'LinkedIn Jobs India', url: 'https://www.linkedin.com/jobs/', note: 'Official LinkedIn job search. No free self-serve jobs API; partner access needs a business agreement.' },
  { name: 'Indeed India', url: 'https://in.indeed.com/', note: 'Official Indeed search. Public job feed API is not available without partner access.' },
  { name: 'National Career Service (NCS)', url: 'https://www.ncs.gov.in/', note: 'Official Government of India employment portal. No public self-serve job API; apply on NCS.' },
  { name: 'Naukri.com', url: 'https://www.naukri.com/', note: 'Official Naukri search. Sample Naukri datasets are labelled in the catalogue.' },
  { name: 'Internshala', url: 'https://internshala.com/', note: 'Official internship search. Sample Internshala records are labelled in the catalogue.' },
  { name: 'TimesJobs', url: 'https://www.timesjobs.com/', note: 'Official TimesJobs search. Sample records are labelled in the catalogue.' },
]

export function AdminPortals() {
  const [info, setInfo] = useState<PortalInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [syncing, setSyncing] = useState('')
  const [result, setResult] = useState('')
  const [provider, setProvider] = useState<'adzuna' | 'jooble'>('adzuna')
  const [name, setName] = useState('Adzuna India')
  const [appId, setAppId] = useState('')
  const [apiKey, setApiKey] = useState('')
  const [keywords, setKeywords] = useState('jobs')
  const [location, setLocation] = useState('India')

  const load = useCallback(() => {
    setLoading(true)
    api<PortalInfo>('/admin/portals')
      .then((data) => {
        setInfo(data)
        setError('')
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function changeProvider(next: 'adzuna' | 'jooble') {
    setProvider(next)
    const found = info?.providers.find((item) => item.id === next)
    setName(next === 'adzuna' ? 'Adzuna India' : 'Jooble India')
    if (found) setFormError('')
  }

  async function submit() {
    setFormError('')
    if (name.trim().length < 2) return setFormError('Enter a portal name.')
    if (apiKey.trim().length < 4) return setFormError('Paste the API key from the portal.')
    if (provider === 'adzuna' && appId.trim().length < 2) return setFormError('Adzuna needs both an App ID and an App Key.')
    setBusy(true)
    try {
      await api('/admin/portals', {
        method: 'POST',
        body: JSON.stringify({ provider, name, appId, apiKey, keywords, location }),
      })
      setOpen(false)
      setApiKey('')
      setAppId('')
      setResult('Portal saved. Use Sync now to fetch listings.')
      load()
    } catch (err) {
      setFormError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function syncOne(portal: Portal) {
    setSyncing(portal.id)
    setResult('')
    setError('')
    try {
      const response = await api<SyncOutcome>(`/admin/portals/${encodeURIComponent(portal.id)}/sync`, {
        method: 'POST',
        body: '{}',
      })
      setResult(response.message)
      load()
    } catch (err) {
      setError((err as Error).message)
      load()
    } finally {
      setSyncing('')
    }
  }

  async function syncAll() {
    setSyncing('all')
    setResult('')
    setError('')
    try {
      const response = await api<{ results: SyncOutcome[] }>('/admin/portals/sync', { method: 'POST', body: '{}' })
      const imported = response.results.reduce((sum, item) => sum + item.imported, 0)
      setResult(
        `Sync finished for ${response.results.length} portal${response.results.length === 1 ? '' : 's'}. Added ${imported} new listings.`,
      )
      const failed = response.results.filter((item) => !item.ok)
      if (failed.length > 0) setError(failed.map((item) => `${item.name}: ${item.message}`).join(' '))
      load()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSyncing('')
    }
  }

  async function toggle(portal: Portal) {
    try {
      await api(`/admin/portals/${encodeURIComponent(portal.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled: !portal.enabled }),
      })
      load()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function remove(portal: Portal) {
    if (!window.confirm(`Remove ${portal.name}? Listings already imported stay in the jobs list.`)) return
    try {
      await api(`/admin/portals/${encodeURIComponent(portal.id)}`, { method: 'DELETE' })
      setResult('Portal removed. Imported listings stay in the jobs list.')
      load()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="admin-portals">
      <div className="admin-dataset-head">
        <div>
          <h2 className="panel-title">Job portal connections</h2>
          <p className="panel-intro">
            Connect job portals with their API keys. Sync fetches current listings, keeps only records
            that map to a real Indian district and skips duplicates. Each imported listing shows its
            portal source and a link to the original posting.
          </p>
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn-ghost btn-sm" onClick={syncAll} disabled={!info?.portals.length || syncing !== ''}>
            <Icon name="download" size={15} /> {syncing === 'all' ? 'Syncing…' : 'Sync all'}
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
            <Icon name="plus" size={15} /> Add portal
          </button>
        </div>
      </div>

      {loading ? <p className="panel-meta">Loading connected portals…</p> : null}
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      {result ? <p className="panel-meta portal-result">{result}</p> : null}

      {info ? (
        <>
          <div className="portal-provider-grid">
            {info.providers.map((item) => (
              <div className="panel" key={item.id}>
                <h3 className="sub-title">{item.name} API</h3>
                <p className="side-copy">{item.note}</p>
                <p className="side-fine">
                  Needs: {item.needsAppId ? 'App ID and ' : ''}
                  {item.keyLabel}.
                </p>
                <a className="link-btn" href={item.signupUrl} target="_blank" rel="noreferrer noopener">
                  Get a {item.name} API key <Icon name="arrow" size={13} />
                </a>
              </div>
            ))}
          </div>

          <p className="side-fine portal-note">{info.unsupportedNote}</p>

          <div className="panel portal-external-panel">
            <h3 className="sub-title">External job portals and official links</h3>
            <p className="side-copy">
              These platforms do not offer a free self-serve jobs API. CONNECT provides working official
              external links and clearly labelled sample datasets instead of unauthorised scraping. Live
              listings from them need the platform’s authorised partner feed.
            </p>
            <div className="external-board-grid">
              {EXTERNAL_BOARDS.map((board) => (
                <div key={board.name} className="external-board-card">
                  <strong>{board.name}</strong>
                  <p>{board.note}</p>
                  <a className="link-btn" href={board.url} target="_blank" rel="noreferrer noopener">
                    Open portal <Icon name="arrow" size={13} />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {info.portals.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="briefcase" size={22} />
              </span>
              <h2>No job portals connected yet.</h2>
              <p>
                Add Adzuna or Jooble with your API key. You can also set ADZUNA_APP_ID, ADZUNA_APP_KEY or
                JOOBLE_API_KEY in the server .env file.
              </p>
              <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
                <Icon name="plus" size={15} /> Add portal
              </button>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Portal</th>
                    <th>Key</th>
                    <th>Search</th>
                    <th>Last sync</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {info.portals.map((portal) => (
                    <tr key={portal.id}>
                      <td>
                        <strong>{portal.name}</strong>
                        <span className="table-sub">{portal.provider}</span>
                      </td>
                      <td>
                        {portal.keyHint || '—'}
                        {portal.provider === 'adzuna' && portal.appId ? (
                          <span className="table-sub">App ID: {portal.appId}</span>
                        ) : null}
                      </td>
                      <td>
                        {portal.keywords}
                        <span className="table-sub">{portal.location}</span>
                      </td>
                      <td>
                        {portal.lastSyncAt ? new Date(portal.lastSyncAt).toLocaleString('en-GB') : 'Never'}
                        {portal.lastMessage ? <span className="table-sub">{portal.lastMessage}</span> : null}
                      </td>
                      <td>
                        <span className={`chip${portal.lastStatus === 'error' ? '' : ' chip-sage'}`}>
                          {portal.lastStatus === 'error' ? 'Error' : portal.lastStatus === 'ok' ? 'Synced' : 'Ready'}
                        </span>
                      </td>
                      <td>
                        <div className="portal-actions">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={syncing !== '' || !portal.enabled}
                            onClick={() => syncOne(portal)}
                          >
                            {syncing === portal.id ? 'Syncing…' : 'Sync now'}
                          </button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggle(portal)}>
                            {portal.enabled ? 'Disable' : 'Enable'}
                          </button>
                          <button type="button" className="link-btn" onClick={() => remove(portal)}>
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : null}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add a job portal"
        eyebrow="Admin · Job portal API"
        size="md"
        footer={
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={submit} disabled={busy}>
              {busy ? 'Saving…' : 'Save portal'}
            </button>
          </>
        }
      >
        <div className="dataset-form">
          <div className="field-row">
            <label className="field">
              <span>Portal provider</span>
              <select value={provider} onChange={(event) => changeProvider(event.target.value as 'adzuna' | 'jooble')}>
                {(info?.providers ?? []).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Display name</span>
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Adzuna India" maxLength={60} />
            </label>
          </div>

          {provider === 'adzuna' ? (
            <label className="field">
              <span>App ID</span>
              <input value={appId} onChange={(event) => setAppId(event.target.value)} placeholder="From developer.adzuna.com" maxLength={120} />
            </label>
          ) : null}

          <label className="field">
            <span>{provider === 'adzuna' ? 'App Key' : 'API Key'}</span>
            <input
              type="password"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              placeholder="Paste the API key here"
              autoComplete="off"
              maxLength={200}
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Keywords to fetch</span>
              <input value={keywords} onChange={(event) => setKeywords(event.target.value)} placeholder="For example: developer, sales" maxLength={100} />
            </label>
            <label className="field">
              <span>Location</span>
              <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="India" maxLength={80} />
            </label>
          </div>

          <p className="side-fine">
            The key is saved on the server and is not shown again. The browser only shows the last four
            characters. Sync runs when you click Sync now or Sync all.
          </p>

          {formError ? (
            <p className="form-error" role="alert">
              {formError}
            </p>
          ) : null}
        </div>
      </Modal>
    </div>
  )
}
