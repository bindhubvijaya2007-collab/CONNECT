import { useEffect, useMemo, useRef, useState } from 'react'
import {
  COUNTRY_NAME,
  STATE_NAMES,
  citiesForDistrict,
  districtNamesForState,
  type LocationValue,
} from '../data/locations'
import { Icon } from './Icons'

type SearchComboProps = {
  id: string
  label: string
  value: string
  options: string[]
  onChange: (next: string) => void
  placeholder: string
  searchPlaceholder: string
  hint?: string
  disabled?: boolean
  required?: boolean
  emptyMessage?: string
}

function SearchCombo({
  id,
  label,
  value,
  options,
  onChange,
  placeholder,
  searchPlaceholder,
  hint,
  disabled = false,
  required = false,
  emptyMessage = 'No matches found.',
}: SearchComboProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlight, setHighlight] = useState(0)
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const listId = `${id}-list`

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return options
    return options.filter((option) => option.toLowerCase().includes(needle))
  }, [options, query])

  useEffect(() => {
    setHighlight(0)
  }, [query, options])

  useEffect(() => {
    if (!open) return
    function handlePointer(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handlePointer)
    return () => document.removeEventListener('mousedown', handlePointer)
  }, [open])

  function choose(option: string) {
    onChange(option)
    setQuery('')
    setOpen(false)
  }

  function handleBlur() {
    const typed = query.trim()
    if (!typed) return
    const match = options.find((option) => option.toLowerCase() === typed.toLowerCase())
    if (match) choose(match)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setHighlight((current) => Math.min(current + 1, Math.max(filtered.length - 1, 0)))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlight((current) => Math.max(current - 1, 0))
      return
    }
    if (event.key === 'Enter' && open) {
      const option = filtered[highlight]
      if (option) {
        event.preventDefault()
        choose(option)
      }
      return
    }
    if (event.key === 'Escape') {
      setOpen(false)
      setQuery('')
    }
  }

  return (
    <div className="field loc-field">
      <label htmlFor={id}>{label}</label>
      <div className="loc-combo" ref={wrapRef}>
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-required={required || undefined}
          aria-invalid={required && !value ? true : undefined}
          autoComplete="off"
          className="loc-input"
          value={open ? query : value}
          placeholder={open ? searchPlaceholder : value || placeholder}
          disabled={disabled}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onFocus={() => {
            setOpen(true)
            setQuery('')
          }}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          onClick={() => setOpen(true)}
        />
        <span className="loc-icon" aria-hidden="true">
          <Icon name={open ? 'search' : 'chevron'} size={16} />
        </span>

        {open && !disabled ? (
          <ul className="loc-list" id={listId} role="listbox" aria-label={label}>
            {filtered.length === 0 ? <li className="loc-empty">{emptyMessage}</li> : null}
            {filtered.map((option, index) => (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={option === value}
                  className={`loc-option${index === highlight ? ' is-active' : ''}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => setHighlight(index)}
                  onClick={() => choose(option)}
                >
                  <span>{option}</span>
                  {option === value ? <Icon name="check" size={14} /> : null}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  )
}

export function LocationPicker({
  value,
  onChange,
  idPrefix = 'location',
  required = false,
  note,
}: {
  value: LocationValue
  onChange: (patch: Partial<LocationValue>) => void
  idPrefix?: string
  required?: boolean
  note?: string
}) {
  const [manual, setManual] = useState(false)

  const districtOptions = useMemo(() => {
    const options = districtNamesForState(value.state)
    if (!value.state && value.district && !options.includes(value.district)) {
      return [value.district, ...options]
    }
    return options
  }, [value.district, value.state])

  const cityOptions = useMemo(
    () => citiesForDistrict(value.state, value.district),
    [value.district, value.state],
  )

  useEffect(() => {
    setManual(false)
  }, [value.district, value.state])

  const manualMode =
    manual || (value.location.trim() !== '' && !cityOptions.includes(value.location))

  return (
    <>
      <div className="field-pair">
        <div className="field">
          <label htmlFor={`${idPrefix}-country`}>Country</label>
          <input
            id={`${idPrefix}-country`}
            value={COUNTRY_NAME}
            readOnly
            aria-readonly="true"
            className="loc-readonly"
          />
        </div>

        <SearchCombo
          id={`${idPrefix}-state`}
          label="State / Union Territory"
          value={value.state}
          options={STATE_NAMES}
          placeholder="Choose your state or UT"
          searchPlaceholder="Search states and UTs"
          required={required}
          onChange={(state) => onChange({ state, district: '', location: '' })}
          hint="Type to search all 28 states and 8 union territories."
        />
      </div>

      <div className="field-pair">
        <SearchCombo
          id={`${idPrefix}-district`}
          label="District"
          value={value.district}
          options={districtOptions}
          placeholder={value.state ? 'Choose your district' : 'Choose a state first'}
          searchPlaceholder="Search districts"
          disabled={!value.state}
          required={required}
          emptyMessage="No district matches that search."
          onChange={(district) => onChange({ district, location: '' })}
          hint={value.state ? `${districtOptions.length} districts in ${value.state}.` : undefined}
        />

        <div className="field">
          {manualMode ? (
            <>
              <label htmlFor={`${idPrefix}-locality`}>City / Town / Village / Locality</label>
              <input
                id={`${idPrefix}-locality`}
                value={value.location}
                placeholder="e.g. Ward 4, Kuttanad"
                autoComplete="address-level3"
                disabled={!value.district}
                aria-required={required || undefined}
                onChange={(event) => onChange({ location: event.target.value })}
              />
            </>
          ) : (
            <SearchCombo
              id={`${idPrefix}-city`}
              label="City / Town / Village"
              value={value.location}
              options={cityOptions}
              placeholder={value.district ? 'Choose your city or town' : 'Choose a district first'}
              searchPlaceholder="Search cities and towns"
              disabled={!value.district}
              required={required}
              emptyMessage="No city matches. Enter your locality manually below."
              onChange={(location) => onChange({ location })}
            />
          )}

          <button
            type="button"
            className="loc-manual"
            disabled={!value.district}
            onClick={() => {
              if (manualMode) {
                setManual(false)
                onChange({ location: '' })
              } else {
                setManual(true)
              }
            }}
          >
            {manualMode
              ? 'Choose a city or town from the list instead'
              : 'My village or locality is not listed'}
          </button>

          {note ? <p className="field-hint">{note}</p> : null}
        </div>
      </div>
    </>
  )
}
