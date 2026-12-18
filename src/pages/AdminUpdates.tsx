import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api'
import { useApp } from '../lib/store'
import { Icon } from '../components/Icons'

type RunDetail = { source: string; ok: boolean; message: string }

type UpdateRun = {
  id: string
  startedAt: number
  finishedAt: number | null
  trigger: string
  status: string
  totalCourses: number
  totalJobs: number
  newListings: number
  updatedRecords: number
  expiredListings: number
  duplicatesRemoved: number
  failedConnections: number
  verifiedLinks: number
  summary: {
    portalSyncs?: number
    linkCheck?: { checked: number; ok: number; unreachable: number }
    unreachableLinks?: number
    details?: RunDetail[]
    note?: string
  }
  errors: string[]
  durationMs: number | null
}

type PortalStatus = {
  id: string
  name: string
  provider: string
  enabled: boolean
  lastSyncAt: number | null
  lastStatus: string | null
  lastMessage: string | null
}

type Overview = {
  runs: UpdateRun[]
  lastRun: UpdateRun | null
  lastSuccessfulUpdate: UpdateRun | null
  lastFullySuccessfulUpdate: UpdateRun | null
  totals: {
    courses: number
    officialCourses: number
    demoCourses: number
    courseUnreachable: number
    courseLatestVerified: string | null
    opportunities: number
    employment: number
    internships: number
    liveJobs: number
    portalJobs: number
    sampleJobs: number
    demoJobs: number
    expiredJobs: number
    jobUnreachable: number
    jobLatestVerified: string | null
  }
  portals: PortalStatus[]
  governmentPlatforms: { total: number; mode: string; note: string }
  dataGovIn: { configured: boolean; resourceId: string; note: string }
  scheduler: { enabled: boolean; schedule: string; catchupDelayMs: number }
}

function when(value: number | null | undefined) {
  if (!value) return 'Never'
  return new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function AdminUpdates() {
  const { backend } = useApp()
  const [data, setData] = useState<Overview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState('')

  const load = useCallback(() => {
    if (backend !== 'server') {
      setLoading(false)
      return
    }
    setLoading(true)
    api<Overview>('/admin/updates')
      .then((response) => {
        setData(response)
        setError('')
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [backend])

  useEffect(() => {
    load()
  }, [load])

  async function runNow() {
    setRunning(true)
    setResult('')
    setError('')
    try {
      const response = await api<{ ok: boolean; run: UpdateRun; overview: Overview }>('/admin/updates/run', {
        method: 'POST',
        body: '{}',
      })
      setData(response.overview)
      setResult(
        `Update run finished with status “${response.run.status}”. New listings: ${response.run.newListings}, expired: ${response.run.expiredListings}, updated: ${response.run.updatedRecords}, failed connections: ${response.run.failedConnections}.`,
      )
    } catch (err) {
      setError((err as Error).message)
      load()
    } finally {
      setRunning(false)
    }
  }

  if (backend !== 'server') {
    return (
      <div className="panel">
        <h2 className="panel-title">Daily updates and monitoring</h2>
        <p className="panel-intro">
          The daily update scheduler and its monitoring API run on the CONNECT API server. You are
          currently using the static browser demo, where the scheduler is not available. Start the app
          with <code>bun run dev</code> or deploy the API server to use automatic updates.
        </p>
      </div>
    )
  }

  return (
    <div className="admin-updates">
      <div className="admin-dataset-head">
        <div>
          <h2 className="panel-title">Daily updates and monitoring</h2>
          <p className="panel-intro">
            The scheduler runs every day and checks the bundled catalogue, enabled job portals, expired
            deadlines, duplicates and external links. A failed source never deletes records: the last
            verified details stay and the link is marked as possibly outdated.
          </p>
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn-primary btn-sm" onClick={runNow} disabled={running}>
            <Icon name="download" size={15} /> {running ? 'Running update…' : 'Run update now'}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={load} disabled={loading || running}>
            Refresh
          </button>
        </div>
      </div>

      {loading && !data ? <p className="panel-meta">Loading update history…</p> : null}
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      {result ? <p className="panel-meta portal-result">{result}</p> : null}

      {data ? (
        <>
          <div className="stat-grid admin-stat-grid updates-stat-grid">
            <div className="stat">
              <span className="stat-label">Last successful update</span>
              <strong className="stat-date">
                {data.lastSuccessfulUpdate ? when(data.lastSuccessfulUpdate.finishedAt ?? data.lastSuccessfulUpdate.startedAt) : 'Not yet run'}
              </strong>
              <span className="stat-note">
                {data.lastSuccessfulUpdate
                  ? `${data.lastSuccessfulUpdate.status} · ${data.lastSuccessfulUpdate.trigger}`
                  : 'Run the first update from this panel or wait for the scheduler'}
              </span>
            </div>
            <div className="stat">
              <span className="stat-label">New listings (last run)</span>
              <strong>{data.lastRun?.newListings ?? 0}</strong>
              <span className="stat-note">from catalogue sync + job portals</span>
            </div>
            <div className="stat">
              <span className="stat-label">Expired listings</span>
              <strong>{data.lastRun?.expiredListings ?? 0}</strong>
              <span className="stat-note">{data.totals.expiredJobs} opportunities currently marked expired</span>
            </div>
            <div className="stat">
              <span className="stat-label">Updated records</span>
              <strong>{data.lastRun?.updatedRecords ?? 0}</strong>
              <span className="stat-note">{data.lastRun?.duplicatesRemoved ?? 0} duplicates hidden</span>
            </div>
            <div className="stat">
              <span className="stat-label">Failed API connections</span>
              <strong>{data.lastRun?.failedConnections ?? 0}</strong>
              <span className="stat-note">{data.dataGovIn.configured ? 'data.gov.in key configured' : 'data.gov.in key not set'}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Verified links (last run)</span>
              <strong>{data.lastRun?.verifiedLinks ?? 0}</strong>
              <span className="stat-note">
                {data.lastRun?.summary.linkCheck
                  ? `${data.lastRun.summary.linkCheck.checked} unique links checked · ${data.lastRun.summary.linkCheck.unreachable} unreachable`
                  : 'No link check recorded yet'}
              </span>
            </div>
          </div>

          <div className="admin-updates-grid">
            <div className="panel">
              <h3 className="sub-title">Data verification status</h3>
              <dl className="meta-list">
                <div>
                  <dt>Courses</dt>
                  <dd>
                    {data.totals.courses} published · {data.totals.officialCourses} official links ·{' '}
                    {data.totals.demoCourses} demo
                  </dd>
                </div>
                <div>
                  <dt>Course links</dt>
                  <dd>
                    {data.totals.courseUnreachable} marked unreachable · latest verified{' '}
                    {data.totals.courseLatestVerified ?? 'not recorded'}
                  </dd>
                </div>
                <div>
                  <dt>Employment</dt>
                  <dd>
                    {data.totals.employment} jobs · {data.totals.internships} internships (total{' '}
                    {data.totals.opportunities})
                  </dd>
                </div>
                <div>
                  <dt>Record types</dt>
                  <dd>
                    {data.totals.portalJobs} live portal · {data.totals.sampleJobs} sample dataset ·{' '}
                    {data.totals.demoJobs} labelled demo
                  </dd>
                </div>
                <div>
                  <dt>Opportunity links</dt>
                  <dd>
                    {data.totals.jobUnreachable} marked possibly outdated · latest verified{' '}
                    {data.totals.jobLatestVerified ?? 'not recorded'}
                  </dd>
                </div>
                <div>
                  <dt>Government platforms</dt>
                  <dd>
                    {data.governmentPlatforms.total} curated official links ·{' '}
                    {data.dataGovIn.configured ? 'optional open-data API enabled' : 'optional open-data API disabled'}
                  </dd>
                </div>
              </dl>
              <p className="side-fine">{data.governmentPlatforms.note}</p>
              <p className="side-fine">{data.dataGovIn.note}</p>
            </div>

            <div className="panel">
              <h3 className="sub-title">Automation schedule</h3>
              <dl className="meta-list">
                <div>
                  <dt>Scheduler</dt>
                  <dd>{data.scheduler.enabled ? 'Enabled' : 'Disabled'}</dd>
                </div>
                <div>
                  <dt>Schedule</dt>
                  <dd>{data.scheduler.schedule}</dd>
                </div>
                <div>
                  <dt>Catch-up after restart</dt>
                  <dd>{Math.round(data.scheduler.catchupDelayMs / 60000)} minutes if no run in the last 24 hours</dd>
                </div>
                <div>
                  <dt>Last fully successful run</dt>
                  <dd>
                    {data.lastFullySuccessfulUpdate
                      ? when(data.lastFullySuccessfulUpdate.finishedAt ?? data.lastFullySuccessfulUpdate.startedAt)
                      : 'None yet'}
                  </dd>
                </div>
              </dl>
              <p className="side-fine">
                Set <code>SCHEDULER_ENABLED=false</code> to disable the schedule, or use{' '}
                <code>UPDATE_LINK_CHECK_LIMIT</code> to cap how many unique links are checked per run.
              </p>

              <h3 className="sub-title">Connected job portals</h3>
              {data.portals.length === 0 ? (
                <p className="side-copy">
                  No job portal connected. Add Adzuna or Jooble in the Job portals tab. LinkedIn, Indeed,
                  Naukri, NCS and other boards are available as official external links and labelled sample
                  datasets.
                </p>
              ) : (
                <ul className="update-portal-list">
                  {data.portals.map((portal) => (
                    <li key={portal.id}>
                      <strong>{portal.name}</strong>
                      <span className="chip">
                        {portal.enabled ? (portal.lastStatus === 'error' ? 'Error' : portal.lastStatus ?? 'Ready') : 'Disabled'}
                      </span>
                      <small>
                        {portal.lastSyncAt ? `Last sync ${when(portal.lastSyncAt)}` : 'Never synced'}
                        {portal.lastMessage ? ` · ${portal.lastMessage}` : ''}
                      </small>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-title-row">
              <h3 className="panel-title">Update history</h3>
              <span className="panel-meta">{data.runs.length} recent runs</span>
            </div>
            {data.runs.length === 0 ? (
              <p className="side-copy">No update run yet. Click “Run update now” to create the first run.</p>
            ) : (
              <div className="table-wrap">
                <table className="admin-table updates-table">
                  <thead>
                    <tr>
                      <th>Started</th>
                      <th>Trigger</th>
                      <th>Status</th>
                      <th>New</th>
                      <th>Updated</th>
                      <th>Expired</th>
                      <th>Duplicates</th>
                      <th>Failed</th>
                      <th>Verified</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.runs.map((run) => (
                      <tr key={run.id}>
                        <td>
                          <strong>{when(run.startedAt)}</strong>
                          <span className="table-sub">
                            {run.durationMs !== null ? `${(run.durationMs / 1000).toFixed(1)}s` : 'running'}
                          </span>
                        </td>
                        <td>{run.trigger}</td>
                        <td>
                          <span className={`chip ${run.status === 'ok' ? 'chip-sage' : run.status === 'failed' ? 'chip-red' : ''}`}>
                            {run.status}
                          </span>
                        </td>
                        <td>{run.newListings}</td>
                        <td>{run.updatedRecords}</td>
                        <td>{run.expiredListings}</td>
                        <td>{run.duplicatesRemoved}</td>
                        <td>{run.failedConnections}</td>
                        <td>{run.verifiedLinks}</td>
                        <td>
                          <details className="run-details">
                            <summary>View</summary>
                            <ul className="run-detail-list">
                              {(run.summary.details ?? []).map((detail, index) => (
                                <li key={`${detail.source}-${index}`} className={detail.ok ? '' : 'is-error'}>
                                  <strong>{detail.source}:</strong> {detail.message}
                                </li>
                              ))}
                              {run.errors.map((item) => (
                                <li key={item} className="is-error">
                                  <strong>Note:</strong> {item}
                                </li>
                              ))}
                              {run.summary.note ? <li>{run.summary.note}</li> : null}
                            </ul>
                          </details>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  )
}
