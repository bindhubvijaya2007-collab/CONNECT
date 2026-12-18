import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../lib/store'
import type { StudyRoom, StudyRoomDetail, StudyRoomHostRole, StudyRoomPost } from '../lib/appTypes'
import { Icon } from '../components/Icons'

const STATUS_LABEL: Record<string, string> = {
  scheduled: 'Scheduled',
  live: 'Live now',
  ended: 'Session ended',
}

function formatWhen(value?: number | string) {
  if (!value) return ''
  const date = typeof value === 'number' ? new Date(value) : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function meetRoomName(roomId: string) {
  return `CONNECT-${roomId.replace(/[^a-zA-Z0-9-]/g, '')}`
}

export function StudyRoomsPage() {
  const { studyRooms, user, createStudyRoom } = useApp()
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | StudyRoomHostRole>('all')
  const [showCreate, setShowCreate] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    title: '',
    subject: '',
    description: '',
    level: 'All levels' as StudyRoom['level'],
    mode: 'Online' as StudyRoom['mode'],
    hostRole: 'Study group' as StudyRoomHostRole,
    schedule: '',
    scheduledAt: '',
    meetUrl: '',
  })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return studyRooms.filter((room) => {
      if (typeFilter !== 'all' && room.hostRole !== typeFilter) return false
      if (!q) return true
      return `${room.title} ${room.subject} ${room.description} ${room.hostName}`.toLowerCase().includes(q)
    })
  }, [studyRooms, query, typeFilter])

  const liveCount = studyRooms.filter((room) => room.sessionStatus === 'live').length

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    if (!user) {
      setError('Sign in to create a study room.')
      return
    }
    setBusy(true)
    const result = await createStudyRoom({
      title: form.title,
      subject: form.subject,
      description: form.description,
      level: form.level,
      mode: form.mode,
      hostRole: form.hostRole,
      schedule: form.schedule,
      meetUrl: form.meetUrl,
      scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : undefined,
    })
    setBusy(false)
    if (!result.ok) {
      setError(result.error ?? 'Could not create the room.')
      return
    }
    if (result.roomId) window.location.hash = `#/study-rooms/${result.roomId}`
  }

  return (
    <>
      <section className="detail-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="#/dashboard">Dashboard</a>
            <Icon name="chevron" size={13} />
            <span>Study rooms</span>
          </nav>
          <p className="eyebrow">Skill Development · Virtual study space</p>
          <div className="detail-head-grid">
            <div>
              <h1 className="page-title">Study rooms with live video and group chat</h1>
              <p className="lede">
                Join a study session, test your camera and microphone, share your screen inside the
                video room, and chat with participants in real time. Create your own class or study
                group and schedule it.
              </p>
              <ul className="detail-chips">
                <li className="chip chip-sage">
                  <Icon name="video" size={13} /> {liveCount} live now
                </li>
                <li className="chip">
                  <Icon name="users" size={13} /> {studyRooms.length} rooms
                </li>
                <li className="chip">
                  <Icon name="message" size={13} /> Live group chat
                </li>
                <li className="chip">
                  <Icon name="calendar" size={13} /> Scheduling and reminders
                </li>
              </ul>
              <div className="btn-row">
                <button type="button" className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
                  <Icon name="plus" size={16} /> {showCreate ? 'Close form' : 'Create study room'}
                </button>
                <a className="btn btn-ghost" href="#/local-skills">
                  Find local skills to study
                </a>
                <a className="btn btn-ghost" href="#/courses">
                  Browse courses
                </a>
              </div>
              {!user ? (
                <p className="side-copy">
                  You can open rooms as a guest. <a href="#/auth">Sign in</a> to join the live video
                  session, chat and create a room.
                </p>
              ) : null}
            </div>
            <div className="enrol-card">
              <p className="enrol-label">How the room works</p>
              <ol className="mini-steps">
                <li>Open a room and test your camera and microphone.</li>
                <li>Join the video room (Jitsi Meet) for video, audio and screen sharing.</li>
                <li>Use live group chat for questions, notes and links.</li>
                <li>The host starts, schedules or ends the session.</li>
              </ol>
              <p className="enrol-note">
                Video is peer-to-peer through the public Jitsi Meet service. Chat is delivered by the
                CONNECT server in server mode, or stored in this browser in demo mode.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          {showCreate ? (
            <div className="panel room-create-panel">
              <div className="panel-title-row">
                <h2 className="panel-title">Create a study room</h2>
                <button type="button" className="icon-btn" aria-label="Close" onClick={() => setShowCreate(false)}>
                  <Icon name="close" size={16} />
                </button>
              </div>
              {!user ? (
                <p className="form-error">Sign in first to create a study room. <a href="#/auth">Go to sign in</a></p>
              ) : null}
              <form onSubmit={submit} className="room-create-grid">
                <label className="field">
                  <span>Room title</span>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Example: Spoken English practice circle"
                    minLength={3}
                    required
                  />
                </label>
                <label className="field">
                  <span>Subject</span>
                  <input
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Example: Spoken English"
                    minLength={2}
                    required
                  />
                </label>
                <label className="field room-field-wide">
                  <span>Description</span>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="What will learners do in this room?"
                  />
                </label>
                <label className="field">
                  <span>Room type</span>
                  <select
                    value={form.hostRole}
                    onChange={(e) => setForm({ ...form, hostRole: e.target.value as StudyRoomHostRole })}
                  >
                    <option value="Study group">Study group</option>
                    <option value="Teacher">Teacher-led class</option>
                  </select>
                </label>
                <label className="field">
                  <span>Level</span>
                  <select
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value as StudyRoom['level'] })}
                  >
                    <option>All levels</option>
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </label>
                <label className="field">
                  <span>Mode</span>
                  <select
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value as StudyRoom['mode'] })}
                  >
                    <option>Online</option>
                    <option>Hybrid</option>
                    <option>Offline</option>
                  </select>
                </label>
                <label className="field">
                  <span>Session date and time (optional)</span>
                  <input
                    type="datetime-local"
                    value={form.scheduledAt}
                    onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span>Schedule label (optional)</span>
                  <input
                    value={form.schedule}
                    onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                    placeholder="Example: Daily 7:00 pm"
                  />
                </label>
                <label className="field room-field-wide">
                  <span>Custom meeting link (optional)</span>
                  <input
                    value={form.meetUrl}
                    onChange={(e) => setForm({ ...form, meetUrl: e.target.value })}
                    placeholder="Leave empty to use the built-in video room"
                  />
                </label>
                {error ? <p className="form-error room-field-wide">{error}</p> : null}
                <div className="btn-row room-field-wide">
                  <button type="submit" className="btn btn-primary" disabled={busy || !user}>
                    {busy ? 'Creating…' : 'Create room and open it'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowCreate(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : null}

          <div className="room-toolbar">
            <label className="search-field room-search">
              <Icon name="search" size={17} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search rooms by title, subject or host"
                aria-label="Search study rooms"
              />
            </label>
            <div className="chip-row" role="group" aria-label="Filter rooms by type">
              {(
                [
                  ['all', 'All rooms'],
                  ['Teacher', 'Teacher-led'],
                  ['Study group', 'Study groups'],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`chip chip-btn ${typeFilter === value ? 'is-active' : ''}`}
                  onClick={() => setTypeFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="panel empty-panel">
              <h2 className="panel-title">No study rooms match your search</h2>
              <p className="panel-intro">Clear the search or create a new room for your subject.</p>
              <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
                Create a study room
              </button>
            </div>
          ) : (
            <div className="room-grid">
              {filtered.map((room) => (
                <article key={room.id} className="panel room-card">
                  <div className="room-card-top">
                    <span className={`room-status is-${room.sessionStatus ?? 'scheduled'}`}>
                      {room.sessionStatus === 'live' ? (
                        <>
                          <span className="live-dot" /> Live now
                        </>
                      ) : (
                        STATUS_LABEL[room.sessionStatus ?? 'scheduled']
                      )}
                    </span>
                    <span className="chip">{room.hostRole}</span>
                  </div>
                  <h2 className="room-title">
                    <a href={`#/study-rooms/${room.id}`}>{room.title}</a>
                  </h2>
                  <p className="room-subject">{room.subject}</p>
                  <p className="room-desc">{room.description || 'A study room for this subject.'}</p>
                  <dl className="room-meta">
                    <div>
                      <dt>Host</dt>
                      <dd>{room.hostName}</dd>
                    </div>
                    <div>
                      <dt>Schedule</dt>
                      <dd>{room.scheduledAt ? formatWhen(room.scheduledAt) : room.schedule}</dd>
                    </div>
                    <div>
                      <dt>Level</dt>
                      <dd>{room.level}</dd>
                    </div>
                    <div>
                      <dt>Mode</dt>
                      <dd>{room.mode}</dd>
                    </div>
                  </dl>
                  <div className="room-card-foot">
                    <span className="side-fine">
                      <Icon name="users" size={13} /> {room.memberCount} members · {room.postCount} messages
                    </span>
                    <a className="btn btn-primary btn-sm" href={`#/study-rooms/${room.id}`}>
                      Open room
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export function StudyRoomPage({ id }: { id: string }) {
  const {
    user,
    backend,
    loadStudyRoom,
    joinStudyRoom,
    leaveStudyRoom,
    postStudyRoomMessage,
    setStudyRoomSession,
    notify,
  } = useApp()

  const [detail, setDetail] = useState<StudyRoomDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  const [message, setMessage] = useState('')
  const [kind, setKind] = useState<StudyRoomPost['kind']>('Message')
  const [sending, setSending] = useState(false)
  const [joining, setJoining] = useState(false)
  const [sessionBusy, setSessionBusy] = useState(false)
  const [videoJoined, setVideoJoined] = useState(false)
  const [previewStream, setPreviewStream] = useState<MediaStream | null>(null)
  const [camOn, setCamOn] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [mediaError, setMediaError] = useState('')
  const [scheduleInput, setScheduleInput] = useState('')
  const [remindersOn, setRemindersOn] = useState(false)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chatEndRef = useRef<HTMLDivElement | null>(null)
  const reminderTimer = useRef<number | null>(null)

  const room = detail?.room
  const isHost = Boolean(user && room?.hostId === user.id)
  const joined = Boolean(user && room?.joined)

  const load = useCallback(async () => {
    const next = await loadStudyRoom(id)
    if (!next) {
      setMissing(true)
      setLoading(false)
      return
    }
    setDetail(next)
    setMissing(false)
    setLoading(false)
  }, [id, loadStudyRoom])

  useEffect(() => {
    setLoading(true)
    setVideoJoined(false)
    setScheduleInput('')
    void load()
  }, [id, load])

  // Live updates through server-sent events when the API server is running.
  useEffect(() => {
    if (backend !== 'server' || !id) return
    let source: EventSource | null = null
    try {
      source = new EventSource(`/api/rooms/${encodeURIComponent(id)}/events`)
      source.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data) as {
            type?: string
            post?: StudyRoomPost & { authorId?: string }
            room?: StudyRoom
            members?: StudyRoomDetail['members']
          }
          if (payload.type === 'post' && payload.post) {
            const incoming = payload.post
            setDetail((prev) => {
              if (!prev) return prev
              if (prev.posts.some((post) => post.id === incoming.id)) return prev
              return { ...prev, posts: [...prev.posts, incoming] }
            })
            if (payload.post.authorId && payload.post.authorId !== user?.id && !videoJoined) {
              notify(`${payload.post.authorName}: ${payload.post.body.slice(0, 80)}`, 'default')
            }
          } else if (payload.type === 'session' && payload.room) {
            setDetail((prev) => (prev ? { ...prev, room: { ...prev.room, ...payload.room } } : prev))
          } else if ((payload.type === 'room' || payload.type === 'session') && (payload.room || payload.members)) {
            void load()
          }
        } catch {
          // Ignore malformed keep-alive frames.
        }
      }
    } catch {
      // EventSource is unavailable; the polling fallback below still works.
    }
    const poll = window.setInterval(() => {
      if (!source || source.readyState === EventSource.CLOSED) void load()
    }, 12000)
    return () => {
      source?.close()
      window.clearInterval(poll)
    }
  }, [backend, id, load, notify, user?.id, videoJoined])

  // Attach the camera preview stream to the video element.
  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = previewStream
  }, [previewStream])

  // Release camera and microphone when leaving the page.
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      if (reminderTimer.current) window.clearTimeout(reminderTimer.current)
    }
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ block: 'nearest' })
  }, [detail?.posts.length])

  // Browser reminder for the scheduled session when permission is allowed.
  useEffect(() => {
    if (reminderTimer.current) {
      window.clearTimeout(reminderTimer.current)
      reminderTimer.current = null
    }
    if (!remindersOn || !room?.scheduledAt) return
    const delay = room.scheduledAt - Date.now()
    if (delay <= 0 || delay > 24 * 60 * 60 * 1000) return
    reminderTimer.current = window.setTimeout(() => {
      const title = `Study session starting: ${room.title}`
      notify(title, 'default')
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body: 'Open the study room to join the live video session.' })
      }
    }, delay)
    return () => {
      if (reminderTimer.current) window.clearTimeout(reminderTimer.current)
    }
  }, [notify, remindersOn, room?.scheduledAt, room?.title])

  async function startPreview() {
    setMediaError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaError('This browser does not support camera and microphone access.')
      return
    }
    try {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      stream.getAudioTracks().forEach((track) => (track.enabled = micOn))
      stream.getVideoTracks().forEach((track) => (track.enabled = camOn))
      setPreviewStream(stream)
    } catch (error) {
      setMediaError(
        `Could not open the camera or microphone: ${(error as Error).message}. Check browser permission and try again.`,
      )
    }
  }

  function stopPreview() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setPreviewStream(null)
  }

  function toggleCam() {
    const next = !camOn
    setCamOn(next)
    streamRef.current?.getVideoTracks().forEach((track) => (track.enabled = next))
  }

  function toggleMic() {
    const next = !micOn
    setMicOn(next)
    streamRef.current?.getAudioTracks().forEach((track) => (track.enabled = next))
  }

  async function joinRoom() {
    if (!user) {
      window.location.hash = '#/auth'
      return
    }
    if (!room) return
    setJoining(true)
    const result = await joinStudyRoom(room.id)
    setJoining(false)
    if (!result.ok) {
      setMediaError(result.error ?? 'Could not join the room.')
      return
    }
    setVideoJoined(true)
    void load()
    notify('You joined the study room. Allow camera and microphone access in the video panel if asked.', 'success')
  }

  async function leaveRoom() {
    if (!room || !user) {
      setVideoJoined(false)
      return
    }
    setVideoJoined(false)
    stopPreview()
    if (room.hostId === user.id) {
      notify('You left the video and chat. As host, you can end the session when you are finished.', 'default')
      return
    }
    const result = await leaveStudyRoom(room.id)
    if (result.ok) {
      notify('You left the study room.', 'default')
      void load()
    } else if (result.error) {
      notify(result.error, 'error')
    }
  }

  async function endSession() {
    if (!room) return
    setSessionBusy(true)
    const result = await setStudyRoomSession(room.id, 'end')
    setSessionBusy(false)
    if (result.ok) {
      setVideoJoined(false)
      stopPreview()
      notify('You ended the session. Learners can still read the notes.', 'success')
      void load()
    } else if (result.error) {
      notify(result.error, 'error')
    }
  }

  async function startSession() {
    if (!room) return
    setSessionBusy(true)
    const result = await setStudyRoomSession(room.id, 'start')
    setSessionBusy(false)
    if (result.ok) {
      notify('Session marked as live.', 'success')
      void load()
    } else if (result.error) {
      notify(result.error, 'error')
    }
  }

  async function saveSchedule(event: React.FormEvent) {
    event.preventDefault()
    if (!room || !scheduleInput) return
    setSessionBusy(true)
    const result = await setStudyRoomSession(room.id, 'schedule', new Date(scheduleInput).toISOString())
    setSessionBusy(false)
    if (result.ok) {
      notify('Session schedule saved.', 'success')
      void load()
      setScheduleInput('')
    } else if (result.error) {
      notify(result.error, 'error')
    }
  }

  async function enableReminders() {
    if (!('Notification' in window)) {
      notify('This browser does not support desktop notifications. You will still get in-app reminders while this tab is open.', 'default')
      setRemindersOn(true)
      return
    }
    const permission = await Notification.requestPermission()
    if (permission === 'granted') {
      setRemindersOn(true)
      notify('Session reminders are on for this browser.', 'success')
    } else {
      notify('Notification permission was not granted. In-app reminders still work while this tab is open.', 'default')
      setRemindersOn(true)
    }
  }

  async function sendMessage(event: React.FormEvent) {
    event.preventDefault()
    if (!room) return
    if (!user) {
      window.location.hash = '#/auth'
      return
    }
    const clean = message.trim()
    if (!clean) return
    if (clean.length > 1500) {
      notify('Keep messages under 1500 characters.', 'error')
      return
    }
    setSending(true)
    const result = await postStudyRoomMessage(room.id, clean, kind)
    setSending(false)
    if (result.ok) {
      setMessage('')
      if (!joined) void joinRoom()
      void load()
    } else if (result.error) {
      notify(result.error, 'error')
    }
  }

  if (loading) {
    return (
      <section className="section">
        <div className="wrap">
          <div className="panel">
            <p>Loading study room…</p>
          </div>
        </div>
      </section>
    )
  }

  if (missing || !detail || !room) {
    return (
      <section className="section">
        <div className="wrap narrow">
          <p className="eyebrow">Study room</p>
          <h1 className="page-title">That study room was not found.</h1>
          <p className="lede">It may have been removed or the link is incorrect.</p>
          <a className="btn btn-primary" href="#/study-rooms">
            Back to study rooms
          </a>
        </div>
      </section>
    )
  }

  const jitsiUrl = `https://meet.jit.si/${meetRoomName(room.id)}#config.prejoinPageEnabled=false&config.startWithVideoMuted=true&config.startWithAudioMuted=true&config.disableDeepLinking=true&userInfo.displayName=%22${encodeURIComponent(user?.name ?? 'CONNECT guest')}%22`
  const hostMeetingLink = room.meetUrl && /^https?:\/\//i.test(room.meetUrl) ? room.meetUrl : ''
  const status = room.sessionStatus ?? 'scheduled'
  const canNotify = typeof window !== 'undefined' && 'Notification' in window

  return (
    <>
      <section className="detail-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="#/study-rooms">Study rooms</a>
            <Icon name="chevron" size={13} />
            <span>{room.subject}</span>
          </nav>
          <div className="room-head-row">
            <div>
              <p className="eyebrow">
                {room.hostRole === 'Teacher' ? 'Teacher-led study room' : 'Study group'} · {room.hostName}
              </p>
              <h1 className="page-title">{room.title}</h1>
              <p className="lede">{room.description || 'A virtual study space with video and group chat.'}</p>
              <ul className="detail-chips">
                <li className={`room-status is-${status}`}>
                  {status === 'live' ? (
                    <>
                      <span className="live-dot" /> Live now
                    </>
                  ) : (
                    STATUS_LABEL[status]
                  )}
                </li>
                <li className="chip">
                  <Icon name="layers" size={13} /> {room.subject}
                </li>
                <li className="chip">
                  <Icon name="users" size={13} /> {room.memberCount} members
                </li>
                <li className="chip">
                  <Icon name="calendar" size={13} />{' '}
                  {room.scheduledAt ? formatWhen(room.scheduledAt) : room.schedule}
                </li>
              </ul>
            </div>
            <div className="room-head-actions">
              {user ? (
                joined ? (
                  <button type="button" className="btn btn-ghost" onClick={() => void leaveRoom()}>
                    {isHost ? 'Leave video' : 'Leave room'}
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={() => void joinRoom()} disabled={joining}>
                    <Icon name="users" size={16} /> {joining ? 'Joining…' : 'Join room'}
                  </button>
                )
              ) : (
                <a className="btn btn-primary" href="#/auth">
                  Sign in to join
                </a>
              )}
              <a className="btn btn-ghost" href="#/study-rooms">
                All rooms
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="study-layout">
            <div className="study-main">
              <div className="panel video-panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Video conference</h2>
                  <div className="video-head-actions">
                    {previewStream ? (
                      <>
                        <button
                          type="button"
                          className={`btn btn-sm ${camOn ? 'btn-ghost' : 'btn-ghost is-off'}`}
                          onClick={toggleCam}
                        >
                          <Icon name="video" size={15} /> {camOn ? 'Camera on' : 'Camera off'}
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm ${micOn ? 'btn-ghost' : 'btn-ghost is-off'}`}
                          onClick={toggleMic}
                        >
                          <Icon name="mic" size={15} /> {micOn ? 'Mic on' : 'Mic off'}
                        </button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={stopPreview}>
                          Stop test
                        </button>
                      </>
                    ) : (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => void startPreview()}>
                        <Icon name="video" size={15} /> Test camera &amp; mic
                      </button>
                    )}
                  </div>
                </div>

                {videoJoined ? (
                  <div className="video-stage">
                    <iframe
                      title={`Video room for ${room.title}`}
                      src={jitsiUrl}
                      className="video-frame"
                      allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="video-prejoin">
                    <div className="video-preview-box">
                      {previewStream ? (
                        <video ref={videoRef} className="video-preview" autoPlay muted playsInline />
                      ) : (
                        <div className="video-placeholder">
                          <Icon name="video" size={34} />
                          <p>Test your camera and microphone before joining.</p>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void startPreview()}>
                            <Icon name="video" size={15} /> Test camera &amp; mic
                          </button>
                        </div>
                      )}
                      {previewStream ? (
                        <div className="video-preview-tags">
                          <span>{camOn ? 'Camera on' : 'Camera off'}</span>
                          <span>{micOn ? 'Mic on' : 'Mic off'}</span>
                        </div>
                      ) : null}
                    </div>
                    <div className="video-prejoin-copy">
                      <h3 className="sub-title">Ready to join?</h3>
                      <p>
                        The video room uses Jitsi Meet for live video, audio and screen sharing. Your
                        camera and microphone test stays on this device until you join.
                      </p>
                      {!user ? (
                        <p className="form-error">
                          <a href="#/auth">Sign in</a> to join the live video room and chat.
                        </p>
                      ) : null}
                      <div className="btn-row">
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => void joinRoom()}
                          disabled={!user || joining || status === 'ended'}
                        >
                          <Icon name="video" size={16} /> {joining ? 'Joining…' : 'Join video room'}
                        </button>
                        {hostMeetingLink ? (
                          <a
                            className="btn btn-ghost"
                            href={hostMeetingLink}
                            target="_blank"
                            rel="noreferrer noopener"
                          >
                            Open host link
                          </a>
                        ) : (
                          <a
                            className="btn btn-ghost"
                            href={jitsiUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                          >
                            Open in new tab
                          </a>
                        )}
                        {videoJoined ? null : (
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => {
                              void navigator.clipboard?.writeText(`${window.location.origin}${window.location.pathname}#/study-rooms/${room.id}`)
                              notify('Room link copied.', 'success')
                            }}
                          >
                            <Icon name="link" size={15} /> Copy room link
                          </button>
                        )}
                      </div>
                      {status === 'ended' ? (
                        <p className="side-copy">This session was ended by the host. The host can start it again.</p>
                      ) : null}
                      {mediaError ? <p className="form-error">{mediaError}</p> : null}
                      <p className="side-fine">
                        Inside the video room, use the Jitsi toolbar for microphone, camera and screen
                        sharing. Screen sharing depends on your browser and device.
                      </p>
                    </div>
                  </div>
                )}

                {videoJoined ? (
                  <div className="video-joined-bar">
                    <span className="live-dot" /> You are in the live video room. Use the toolbar inside
                    the video for screen share, chat and leaving the call.
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => void leaveRoom()}>
                      {isHost ? 'Leave video' : 'Leave room'}
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="panel chat-panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Live group chat &amp; notes</h2>
                  <span className="side-fine">
                    <Icon name="message" size={13} /> {detail.posts.length} messages
                  </span>
                </div>
                <div className="chat-scroll" aria-live="polite">
                  {detail.posts.length === 0 ? (
                    <p className="side-copy">No messages yet. Say hello or share a question.</p>
                  ) : (
                    detail.posts.map((post) => (
                      <div
                        key={post.id}
                        className={`chat-msg ${post.authorId === user?.id ? 'is-mine' : ''} ${
                          post.kind !== 'Message' ? 'is-note' : ''
                        }`}
                      >
                        <div className="chat-meta">
                          <strong>{post.authorName}</strong>
                          <span>{formatWhen(post.createdAt)}</span>
                          {post.kind !== 'Message' ? <span className="chip">{post.kind}</span> : null}
                        </div>
                        {post.kind === 'Resource' && /^https?:\/\//i.test(post.body) ? (
                          <a href={post.body} target="_blank" rel="noreferrer noopener">
                            {post.body}
                          </a>
                        ) : (
                          <p>{post.body}</p>
                        )}
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>
                <form className="chat-form" onSubmit={sendMessage}>
                  <label className="field chat-kind">
                    <span>Type</span>
                    <select value={kind} onChange={(e) => setKind(e.target.value as StudyRoomPost['kind'])}>
                      <option>Message</option>
                      <option>Note</option>
                      <option>Resource</option>
                    </select>
                  </label>
                  <label className="field chat-input">
                    <span className="sr-only">Message</span>
                    <input
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={user ? 'Write a message for the room…' : 'Sign in to send a message'}
                      disabled={!user || sending}
                      maxLength={1500}
                    />
                  </label>
                  <button type="submit" className="btn btn-primary" disabled={!user || sending || !message.trim()}>
                    <Icon name="send" size={15} /> {sending ? 'Sending…' : 'Send'}
                  </button>
                </form>
                {!user ? (
                  <p className="side-fine">
                    <a href="#/auth">Sign in</a> to chat with the room. Chat updates live when the CONNECT
                    server is running; in static demo mode messages stay in this browser.
                  </p>
                ) : null}
              </div>
            </div>

            <aside className="study-side">
              <div className="panel">
                <h2 className="panel-title">Participants ({detail.members.length})</h2>
                {detail.members.length === 0 ? (
                  <p className="side-copy">No members yet.</p>
                ) : (
                  <ul className="participant-list">
                    {detail.members.map((member) => (
                      <li key={member.userId}>
                        <span className="avatar avatar-sm" aria-hidden="true">
                          {member.name.slice(0, 1).toUpperCase()}
                        </span>
                        <span>
                          <strong>{member.name}</strong>
                          <small>{member.role}</small>
                        </span>
                        {member.role === 'Host' ? <span className="chip">Host</span> : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="panel">
                <h2 className="panel-title">Session controls</h2>
                <dl className="meta-list">
                  <div>
                    <dt>Status</dt>
                    <dd>{STATUS_LABEL[status]}</dd>
                  </div>
                  <div>
                    <dt>Schedule</dt>
                    <dd>{room.scheduledAt ? formatWhen(room.scheduledAt) : room.schedule}</dd>
                  </div>
                  <div>
                    <dt>Host</dt>
                    <dd>{room.hostName}</dd>
                  </div>
                </dl>

                {isHost ? (
                  <div className="session-control-box">
                    {status !== 'live' ? (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm btn-block"
                        onClick={() => void startSession()}
                        disabled={sessionBusy}
                      >
                        <Icon name="video" size={15} /> Start session (mark live)
                      </button>
                    ) : null}
                    <a className="btn btn-ghost btn-sm btn-block" href={jitsiUrl} target="_blank" rel="noreferrer noopener">
                      <Icon name="link" size={15} /> Copy/open Jitsi room link
                    </a>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm btn-block"
                      onClick={() => void endSession()}
                      disabled={sessionBusy || status === 'ended'}
                    >
                      <Icon name="close" size={15} /> End session
                    </button>
                  </div>
                ) : (
                  <p className="side-copy">
                    The host controls starting, scheduling and ending the session. Anyone signed in can
                    join the video and chat.
                  </p>
                )}

                {isHost ? (
                  <form onSubmit={saveSchedule} className="session-schedule-form">
                    <label className="field">
                      <span>Schedule this session</span>
                      <input
                        type="datetime-local"
                        value={scheduleInput}
                        onChange={(e) => setScheduleInput(e.target.value)}
                        required
                      />
                    </label>
                    <button type="submit" className="btn btn-ghost btn-sm" disabled={sessionBusy || !scheduleInput}>
                      Save schedule
                    </button>
                  </form>
                ) : null}

                <div className="session-reminder">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm btn-block"
                    onClick={() => void enableReminders()}
                  >
                    <Icon name="bell" size={15} /> {remindersOn ? 'Reminders on' : 'Enable session reminders'}
                  </button>
                  <p className="side-fine">
                    {canNotify
                      ? 'With permission, the browser shows a reminder when the scheduled session time arrives, plus an in-app notice.'
                      : 'Browser notifications are not supported here. In-app reminders still work while the tab is open.'}
                  </p>
                </div>
              </div>

              <div className="panel panel-quiet">
                <h2 className="panel-title">Room details</h2>
                <dl className="meta-list">
                  <div>
                    <dt>Type</dt>
                    <dd>{room.hostRole}</dd>
                  </div>
                  <div>
                    <dt>Level</dt>
                    <dd>{room.level}</dd>
                  </div>
                  <div>
                    <dt>Mode</dt>
                    <dd>{room.mode}</dd>
                  </div>
                  <div>
                    <dt>Subject</dt>
                    <dd>{room.subject}</dd>
                  </div>
                  <div>
                    <dt>Meeting</dt>
                    <dd>{hostMeetingLink ? 'Custom host link' : 'Jitsi Meet (built in)'}</dd>
                  </div>
                </dl>
                <p className="side-fine">
                  Video chat is provided by Jitsi Meet. Do not share personal or sensitive information in
                  the room or in chat.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
