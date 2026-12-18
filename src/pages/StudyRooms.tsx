import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../lib/store'
import { navigate, useRoute } from '../lib/router'
import type { StudyRoom, StudyRoomDetail, StudyRoomHostRole, StudyRoomLevel, StudyRoomMode, StudyRoomPost } from '../lib/appTypes'
import { Icon } from '../components/Icons'
import { Modal } from '../components/Modal'

const LEVELS: StudyRoomLevel[] = ['All levels', 'Beginner', 'Intermediate', 'Advanced']
const MODES: StudyRoomMode[] = ['Online', 'Offline', 'Hybrid']
const KINDS: StudyRoomPost['kind'][] = ['Message', 'Note', 'Resource']

function timeLabel(value: number) {
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function StudyRoomsPage() {
  const { studyRooms, user, backend, notify } = useApp()
  const [q, setQ] = useState('')
  const [typeFilter, setTypeFilter] = useState<'All' | StudyRoomHostRole>('All')
  const [open, setOpen] = useState(false)

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return studyRooms.filter((room) => {
      if (typeFilter !== 'All' && room.hostRole !== typeFilter) return false
      if (!needle) return true
      return `${room.title} ${room.subject} ${room.description} ${room.hostName}`.toLowerCase().includes(needle)
    })
  }, [studyRooms, q, typeFilter])

  const teacherRooms = studyRooms.filter((room) => room.hostRole === 'Teacher').length

  function openCreate() {
    if (!user) {
      notify('Sign in to create a study room.', 'error')
      navigate(`/login?next=${encodeURIComponent('/study-rooms')}`)
      return
    }
    setOpen(true)
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">Study rooms · Learn together</p>
          <div className="page-head-row">
            <div>
              <h1 className="page-title">Study and teach in live rooms.</h1>
              <p className="lede">
                Create a room to teach a skill or start a study group. Open any existing room to see the
                notes, ask questions and join. Everyone can view rooms; any signed-in learner can create
                or join one.
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Icon name="plus" size={16} /> Create a room
            </button>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="stat-grid room-stat-grid">
            <div className="stat">
              <span className="stat-label">Open rooms</span>
              <strong>{studyRooms.length}</strong>
              <span className="stat-note">available to everyone</span>
            </div>
            <div className="stat">
              <span className="stat-label">Teaching rooms</span>
              <strong>{teacherRooms}</strong>
              <span className="stat-note">hosted by a teacher</span>
            </div>
            <div className="stat">
              <span className="stat-label">Study groups</span>
              <strong>{studyRooms.length - teacherRooms}</strong>
              <span className="stat-note">learn together</span>
            </div>
          </div>

          <div className="filter-panel">
            <div className="filter-search">
              <Icon name="search" size={18} />
              <input
                type="search"
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="Search rooms by subject, title or host"
                aria-label="Search study rooms"
              />
            </div>
            <div className="filter-chips" role="group" aria-label="Room type">
              {(['All', 'Teacher', 'Study group'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip-btn${typeFilter === item ? ' is-active' : ''}`}
                  onClick={() => setTypeFilter(item)}
                >
                  {item === 'All' ? 'All rooms' : item === 'Teacher' ? 'Teaching rooms' : 'Study groups'}
                </button>
              ))}
            </div>
          </div>

          <div className="results-bar">
            <p>
              <strong>{filtered.length}</strong> {filtered.length === 1 ? 'room' : 'rooms'}
            </p>
            <span className="results-note">Open a room to read or join</span>
          </div>

          {backend === 'browser' ? (
            <div className="local-notice">
              <Icon name="globe" size={18} />
              <div>
                <strong>Demo mode: rooms are saved in this browser only.</strong>
                <p>
                  Start the CONNECT API server to share rooms, members and posts with everyone on any
                  device.
                </p>
              </div>
            </div>
          ) : null}

          {filtered.length > 0 ? (
            <div className="room-grid">
              {filtered.map((room) => (
                <article className="room-card" key={room.id}>
                  <div className="room-card-top">
                    <span className={`chip ${room.hostRole === 'Teacher' ? 'chip-sage' : ''}`}>
                      {room.hostRole === 'Teacher' ? 'Teaching room' : 'Study group'}
                    </span>
                    <span className="chip">{room.mode}</span>
                  </div>
                  <h2>
                    <a href={`#/study-rooms/${room.id}`}>{room.title}</a>
                  </h2>
                  <p className="room-subject">
                    <Icon name="book" size={14} /> {room.subject} · {room.level}
                  </p>
                  <p className="room-desc">{room.description || 'Open the room to see its notes and discussion.'}</p>
                  <ul className="room-facts">
                    <li>
                      <Icon name="user" size={14} /> Host: {room.hostName}
                    </li>
                    <li>
                      <Icon name="clock" size={14} /> {room.schedule}
                    </li>
                    <li>
                      <Icon name="users" size={14} /> {room.memberCount}{' '}
                      {room.memberCount === 1 ? 'member' : 'members'} · {room.postCount}{' '}
                      {room.postCount === 1 ? 'post' : 'posts'}
                    </li>
                  </ul>
                  <div className="card-actions">
                    <a className="btn btn-primary btn-sm" href={`#/study-rooms/${room.id}`}>
                      {room.joined ? 'Open room' : 'Open and join'} <Icon name="arrow" size={14} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="users" size={22} />
              </span>
              <h2>No study rooms match that search.</h2>
              <p>Clear the search or create a new room for your subject.</p>
              <button type="button" className="btn btn-primary" onClick={openCreate}>
                <Icon name="plus" size={15} /> Create a room
              </button>
            </div>
          )}
        </div>
      </section>

      <CreateRoomModal open={open} onClose={() => setOpen(false)} />
    </>
  )
}

function CreateRoomModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { createStudyRoom } = useApp()
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [level, setLevel] = useState<StudyRoomLevel>('All levels')
  const [mode, setMode] = useState<StudyRoomMode>('Online')
  const [schedule, setSchedule] = useState('')
  const [meetUrl, setMeetUrl] = useState('')
  const [hostRole, setHostRole] = useState<StudyRoomHostRole>('Teacher')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const result = await createStudyRoom({ title, subject, description, level, mode, schedule, meetUrl, hostRole })
    setBusy(false)
    if (!result.ok) {
      setError(result.error ?? 'Could not create the room.')
      return
    }
    setTitle('')
    setSubject('')
    setDescription('')
    setSchedule('')
    setMeetUrl('')
    setHostRole('Teacher')
    setLevel('All levels')
    setMode('Online')
    onClose()
    if (result.roomId) navigate(`/study-rooms/${result.roomId}`)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create a study room"
      eyebrow="Study rooms"
      size="md"
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="create-room-form" className="btn btn-primary btn-sm" disabled={busy}>
            {busy ? 'Creating…' : 'Create room'}
          </button>
        </>
      }
    >
      <form id="create-room-form" className="room-form" onSubmit={submit}>
        <label className="field">
          <span>Room title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="For example: Spoken English practice"
            minLength={3}
            maxLength={100}
            required
          />
        </label>
        <div className="field-row">
          <label className="field">
            <span>Subject</span>
            <input
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="For example: English, Python, Tailoring"
              minLength={2}
              maxLength={60}
              required
            />
          </label>
          <label className="field">
            <span>Room type</span>
            <select value={hostRole} onChange={(event) => setHostRole(event.target.value as StudyRoomHostRole)}>
              <option value="Teacher">I will teach (Teaching room)</option>
              <option value="Study group">Study group (learn together)</option>
            </select>
          </label>
        </div>
        <label className="field">
          <span>What will you teach or study?</span>
          <textarea
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the topic, who should join and what learners will do."
            maxLength={600}
          />
        </label>
        <div className="field-row">
          <label className="field">
            <span>Level</span>
            <select value={level} onChange={(event) => setLevel(event.target.value as StudyRoomLevel)}>
              {LEVELS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Mode</span>
            <select value={mode} onChange={(event) => setMode(event.target.value as StudyRoomMode)}>
              {MODES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="field-row">
          <label className="field">
            <span>Schedule (optional)</span>
            <input
              value={schedule}
              onChange={(event) => setSchedule(event.target.value)}
              placeholder="For example: Daily 7 pm, or Flexible"
              maxLength={120}
            />
          </label>
          <label className="field">
            <span>Meeting link (optional)</span>
            <input
              type="url"
              value={meetUrl}
              onChange={(event) => setMeetUrl(event.target.value)}
              placeholder="https://meet.example.com/room"
              maxLength={300}
            />
          </label>
        </div>
        <p className="side-fine">
          Any signed-in learner can join this room. The room page is public, so share only what you want
          everyone to read. A meeting link is shown as an external link supplied by the host.
        </p>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  )
}

export function StudyRoomPage({ id }: { id: string }) {
  const {
    user,
    backend,
    studyRooms,
    loadStudyRoom,
    joinStudyRoom,
    leaveStudyRoom,
    postStudyRoomMessage,
    notify,
  } = useApp()
  const route = useRoute()
  const [detail, setDetail] = useState<StudyRoomDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [body, setBody] = useState('')
  const [kind, setKind] = useState<StudyRoomPost['kind']>('Message')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    loadStudyRoom(id).then((data) => {
      if (!alive) return
      setDetail(data)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [id, loadStudyRoom, studyRooms, user, route.path])

  const room: StudyRoom | undefined = detail?.room

  async function handleJoin() {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/study-rooms/${id}`)}`)
      return
    }
    setBusy(true)
    setError('')
    const result = await joinStudyRoom(id)
    setBusy(false)
    if (!result.ok) setError(result.error ?? 'Could not join the room.')
    else notify('You joined the room. You can now post notes and questions.', 'success')
  }

  async function handleLeave() {
    setBusy(true)
    setError('')
    const result = await leaveStudyRoom(id)
    setBusy(false)
    if (!result.ok) setError(result.error ?? 'Could not leave the room.')
  }

  async function handlePost(event: React.FormEvent) {
    event.preventDefault()
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/study-rooms/${id}`)}`)
      return
    }
    if (!body.trim()) {
      setError('Write a message or note first.')
      return
    }
    setBusy(true)
    setError('')
    const result = await postStudyRoomMessage(id, body, kind)
    setBusy(false)
    if (!result.ok) {
      setError(result.error ?? 'Could not post the message.')
      return
    }
    setBody('')
  }

  if (loading && !detail) {
    return (
      <section className="section">
        <div className="wrap narrow">
          <p className="panel-meta">Opening the study room…</p>
        </div>
      </section>
    )
  }

  if (!detail || !room) {
    return (
      <section className="section">
        <div className="wrap narrow">
          <p className="eyebrow">Study rooms</p>
          <h1 className="page-title">That study room was not found.</h1>
          <p className="lede">It may have been removed. Browse the open rooms instead.</p>
          <div className="btn-row">
            <a className="btn btn-primary" href="#/study-rooms">
              Browse study rooms
            </a>
          </div>
        </div>
      </section>
    )
  }

  const isHost = Boolean(user && room.hostId === user.id)

  return (
    <>
      <section className="detail-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="#/study-rooms">Study rooms</a>
            <Icon name="chevron" size={13} />
            <span>{room.subject}</span>
          </nav>

          <div className="detail-head-grid">
            <div>
              <p className="eyebrow">{room.hostRole === 'Teacher' ? 'Teaching room' : 'Study group'} · open to everyone</p>
              <h1 className="page-title">{room.title}</h1>
              <p className="lede">{room.description || 'Open study room. Join to ask questions and share notes.'}</p>
              <ul className="detail-chips">
                <li className="chip chip-sage">
                  <Icon name="book" size={13} /> {room.subject}
                </li>
                <li className="chip">
                  <Icon name="layers" size={13} /> {room.level}
                </li>
                <li className="chip">
                  <Icon name="globe" size={13} /> {room.mode}
                </li>
                <li className="chip">
                  <Icon name="clock" size={13} /> {room.schedule}
                </li>
                <li className="chip">
                  <Icon name="user" size={13} /> Host: {room.hostName}
                </li>
              </ul>
            </div>

            <div className="enrol-card">
              <p className="enrol-label">Room access</p>
              <p className="enrol-price enrol-price-sm">
                {room.memberCount} {room.memberCount === 1 ? 'member' : 'members'}
              </p>
              <p className="enrol-line">
                <Icon name="message" size={15} /> {room.postCount} {room.postCount === 1 ? 'post' : 'posts'}
              </p>
              {user ? (
                room.joined ? (
                  <>
                    <p className="enrol-line">
                      <Icon name="check" size={15} /> You are in this room
                    </p>
                    {isHost ? (
                      <p className="enrol-note">You are the host. Post lessons, notes and answers below.</p>
                    ) : (
                      <button type="button" className="btn btn-ghost btn-block" onClick={handleLeave} disabled={busy}>
                        Leave room
                      </button>
                    )}
                  </>
                ) : (
                  <button type="button" className="btn btn-primary btn-block" onClick={handleJoin} disabled={busy}>
                    {busy ? 'Joining…' : 'Join this room'}
                  </button>
                )
              ) : (
                <>
                  <a className="btn btn-primary btn-block" href={`#/login?next=${encodeURIComponent(`/study-rooms/${id}`)}`}>
                    Sign in to join
                  </a>
                  <p className="enrol-note">Anyone can read the room. Sign in to join and post.</p>
                </>
              )}
              {room.meetUrl ? (
                <a className="btn btn-ghost btn-block" href={room.meetUrl} target="_blank" rel="noreferrer noopener">
                  <Icon name="remote" size={15} /> Open meeting link
                </a>
              ) : null}
              {error ? (
                <p className="form-error" role="alert">
                  {error}
                </p>
              ) : null}
              {backend === 'browser' ? (
                <p className="enrol-note">Demo mode: this room is saved in this browser only.</p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="detail-grid">
            <div className="detail-main">
              <div className="panel">
                <h2 className="panel-title">Room board</h2>
                <p className="panel-intro">
                  {room.hostRole === 'Teacher'
                    ? 'The host teaches here with lessons, notes and answers. Learners ask questions and share practice.'
                    : 'Everyone in the group can share notes, questions and resource links.'}
                </p>

                {detail.posts.length === 0 ? (
                  <p className="side-copy">No posts yet. Be the first to share a note or ask a question.</p>
                ) : (
                  <div className="room-posts">
                    {detail.posts.map((post) => (
                      <article className="room-post" key={post.id}>
                        <div className="room-post-head">
                          <strong>{post.authorName}</strong>
                          {post.authorId && post.authorId === room.hostId ? (
                            <span className="chip chip-sage">Host</span>
                          ) : null}
                          <span className={`chip${post.kind === 'Note' ? ' chip-sage' : ''}`}>{post.kind}</span>
                          <small>{timeLabel(post.createdAt)}</small>
                        </div>
                        {post.kind === 'Resource' && /^https?:\/\//i.test(post.body.trim()) ? (
                          <p className="room-post-body">
                            <a href={post.body.trim()} target="_blank" rel="noreferrer noopener">
                              {post.body.trim()}
                            </a>
                          </p>
                        ) : (
                          <p className="room-post-body">{post.body}</p>
                        )}
                      </article>
                    ))}
                  </div>
                )}

                {user ? (
                  <form className="room-post-form" onSubmit={handlePost}>
                    <div className="field-row">
                      <label className="field">
                        <span>Post type</span>
                        <select value={kind} onChange={(event) => setKind(event.target.value as StudyRoomPost['kind'])}>
                          {KINDS.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <label className="field">
                      <span>{kind === 'Resource' ? 'Resource link' : kind === 'Note' ? 'Lesson note' : 'Message'}</span>
                      <textarea
                        rows={3}
                        value={body}
                        onChange={(event) => setBody(event.target.value)}
                        placeholder={
                          kind === 'Resource'
                            ? 'https://example.org/lesson'
                            : 'Write your question, answer or study note…'
                        }
                        maxLength={1500}
                      />
                    </label>
                    <div className="btn-row">
                      <button type="submit" className="btn btn-primary" disabled={busy}>
                        {busy ? 'Posting…' : `Post ${kind.toLowerCase()}`}
                      </button>
                      {!room.joined ? (
                        <span className="results-note">Posting will add you to this room.</span>
                      ) : null}
                    </div>
                  </form>
                ) : (
                  <div className="panel panel-quiet">
                    <p className="side-copy">Sign in to join the room and post notes, questions or resource links.</p>
                    <a className="btn btn-primary btn-sm" href={`#/login?next=${encodeURIComponent(`/study-rooms/${id}`)}`}>
                      Sign in to join
                    </a>
                  </div>
                )}
              </div>
            </div>

            <aside className="detail-side">
              <div className="panel">
                <h2 className="panel-title">Members ({detail.members.length})</h2>
                {detail.members.length === 0 ? (
                  <p className="side-copy">No members yet.</p>
                ) : (
                  <ul className="room-member-list">
                    {detail.members.map((member, index) => (
                      <li key={`${member.name}-${index}`}>
                        <span className="avatar avatar-sm">{member.name.charAt(0).toUpperCase()}</span>
                        <div>
                          <strong>{member.name}</strong>
                          <small>{member.role === 'Host' ? 'Host' : 'Learner'}</small>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="panel panel-quiet">
                <h2 className="panel-title">Room rules</h2>
                <p className="side-copy">
                  This room is open to everyone. Be respectful, do not share personal phone numbers or
                  private details, and keep notes useful for other learners.
                </p>
                <a className="btn btn-ghost btn-sm btn-block" href="#/study-rooms">
                  Back to all rooms
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
