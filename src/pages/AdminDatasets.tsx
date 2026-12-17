import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Icon } from '../components/Icons'
import { Modal } from '../components/Modal'

type ImportRecord = {
  id: string
  dataset: string
  format: string
  source: string
  total: number
  imported: number
  skipped: number
  errors: string[]
  created_at: number
}

type DatasetInfo = {
  counts: Record<string, number>
  imports: ImportRecord[]
  datasets: string[]
}

type ImportResult = { imported: number; skipped: number; errors: string[]; total: number }

const DATASET_LABELS: Record<string, string> = {
  courses: 'Courses',
  skills: 'Local skills',
  jobs: 'Jobs',
  internships: 'Internships',
  resources: 'Learning resources',
  entrepreneurship: 'Entrepreneurship',
}

const SAMPLE_CSV =
  'title,category,provider,district,mode,fee,weeks,level,eligibility,skills,summary\n' +
  'Community Solar Assistant,Solar and Renewable Energy,District Skill Centre,Mandya,Offline,0,6,Beginner,10th pass,Solar installation; Safety,Hands-on training in rooftop solar installation and maintenance.'

export function AdminDatasets() {
  const [info, setInfo] = useState<DatasetInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [dataset, setDataset] = useState('courses')
  const [source, setSource] = useState('Admin dataset import')
  const [format, setFormat] = useState('csv')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const [formError, setFormError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    api<DatasetInfo>('/admin/datasets')
      .then(setInfo)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function readFile(file: File) {
    const reader = new FileReader()
    reader.onload = () => {
      setText(String(reader.result ?? ''))
      setFormat(file.name.endsWith('.json') ? 'json' : 'csv')
    }
    reader.readAsText(file)
  }

  async function submit() {
    if (text.trim().length === 0) {
      setFormError('Paste CSV or JSON records, or choose a file.')
      return
    }
    setBusy(true)
    setFormError('')
    setResult(null)
    try {
      const response = await api<ImportResult>('/admin/datasets/import', {
        method: 'POST',
        body: JSON.stringify({ dataset, source, format, text }),
      })
      setResult(response)
      load()
    } catch (err) {
      setFormError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-datasets">
      <div className="admin-dataset-head">
        <div>
          <h2 className="panel-title">Dataset management</h2>
          <p className="panel-intro">
            Import and review course, skill, job, internship and learning-resource records. Every import is checked
            for required fields, real Indian districts and duplicates before it is saved.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>
          <Icon name="download" size={15} /> Import dataset
        </button>
      </div>

      {loading ? <p className="panel-meta">Loading dataset records…</p> : null}
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      {info ? (
        <>
          <div className="dataset-counts">
            {Object.entries(info.counts).map(([key, value]) => (
              <div key={key} className="dataset-count">
                <span>{DATASET_LABELS[key] ?? key}</span>
                <strong>{value}</strong>
                <small>published records</small>
              </div>
            ))}
          </div>

          <h3 className="sub-title">Recent imports</h3>
          {info.imports.length === 0 ? (
            <p className="panel-meta">No imports yet. Use Import dataset to add a CSV or JSON file.</p>
          ) : (
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Dataset</th>
                    <th>Source</th>
                    <th>Format</th>
                    <th>Total</th>
                    <th>Imported</th>
                    <th>Duplicates</th>
                    <th>Errors</th>
                  </tr>
                </thead>
                <tbody>
                  {info.imports.map((item) => (
                    <tr key={item.id}>
                      <td>{new Date(item.created_at).toLocaleString('en-GB')}</td>
                      <td>{DATASET_LABELS[item.dataset] ?? item.dataset}</td>
                      <td>{item.source}</td>
                      <td>{item.format.toUpperCase()}</td>
                      <td>{item.total}</td>
                      <td>{item.imported}</td>
                      <td>{item.skipped}</td>
                      <td title={item.errors.join('\n')}>{item.errors.length}</td>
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
        title="Import a dataset"
        eyebrow="Admin · CSV or JSON"
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
              Close
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={submit} disabled={busy}>
              {busy ? 'Validating…' : 'Validate and import'}
            </button>
          </>
        }
      >
        <div className="dataset-form">
          <div className="field-row">
            <label className="field">
              <span>Dataset</span>
              <select value={dataset} onChange={(event) => setDataset(event.target.value)}>
                {(info?.datasets ?? Object.keys(DATASET_LABELS)).map((key) => (
                  <option key={key} value={key}>
                    {DATASET_LABELS[key] ?? key}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Source name</span>
              <input value={source} onChange={(event) => setSource(event.target.value)} placeholder="For example: District skill office" />
            </label>
          </div>

          <label className="field">
            <span>Format</span>
            <select value={format} onChange={(event) => setFormat(event.target.value)}>
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
          </label>

          <label className="field">
            <span>Choose a .csv or .json file</span>
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) readFile(file)
              }}
            />
          </label>

          <label className="field">
            <span>Records</span>
            <textarea
              rows={9}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={SAMPLE_CSV}
            />
          </label>

          <details className="dataset-help">
            <summary>Expected columns</summary>
            <ul>
              <li>Courses: title, category, provider, district, mode, fee, weeks, level, eligibility, skills, summary</li>
              <li>Skills: name, category, description, state(s), duration, level, materials</li>
              <li>Jobs and internships: title, org, category, district, work_mode, employment, qualification, skills, salary, deadline</li>
              <li>Resources: title, description, category, topic, url, source, kind, level</li>
              <li>Entrepreneurship: title, category, summary, eligibility, reference</li>
            </ul>
            <p>Separate list values with a semicolon. District must be a real district from the India dataset.</p>
          </details>

          {formError ? (
            <p className="form-error" role="alert">
              {formError}
            </p>
          ) : null}

          {result ? (
            <div className="import-result">
              <h3 className="sub-title">Import finished</h3>
              <p>
                {result.imported} saved · {result.skipped} duplicates skipped · {result.errors.length} errors from{' '}
                {result.total} rows.
              </p>
              {result.errors.length > 0 ? (
                <ul>
                  {result.errors.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
              <p className="panel-meta">Imported records appear in search and the catalogue immediately.</p>
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  )
}
