import { randomBytes } from 'node:crypto'
import { Router, type Response } from 'express'
import { row, rows, run } from '../db.ts'
import { fail, oneOf, optionalStr, str } from '../http.ts'
import { requireUser, sessionUser } from '../auth.ts'

/**
 * Study rooms. Everyone can read the room list and open a room. Any signed-in
 * learner can create a room (as a teacher or as a study group), join an
 * existing room, post chat messages and use server-sent events to receive
 * new messages in real time. Video and screen sharing use an embedded Jitsi
 * Meet room generated from the room id on the client.
 */
export const roomsRouter = Router()

type RoomRow = {
  id: string
  title: string
  subject: string
  description: string
  level: string
  mode: string
  schedule: string
  meet_url: string | null
  host_id: string | null
  host_name: string
  host_role: string
  scheduled_at: number | null
  session_status: string
  created_at: number
  member_count?: number
  post_count?: number
  joined?: number
}

type MemberRow = {
  room_id: string
  member_key: string
  name: string
  role: 'Host' | 'Learner'
  joined_at: number
}

type PostRow = {
  id: string
  room_id: string
  author_key: string | null
  author_name: string
  kind: 'Message' | 'Note' | 'Resource'
  body: string
  created_at: number
}

/** Open SSE connections per room, used to push new chat messages instantly. */
const roomStreams = new Map<string, Set<Response>>()

function broadcast(roomId: string, payload: unknown) {
  const clients = roomStreams.get(roomId)
  if (!clients || clients.size === 0) return
  const data = `data: ${JSON.stringify(payload)}\n\n`
  clients.forEach((client) => {
    try {
      client.write(data)
    } catch {
      clients.delete(client)
    }
  })
}

const SELECT_ROOM = `
  SELECT r.*,
         (SELECT COUNT(*) FROM study_room_members m WHERE m.room_id = r.id) AS member_count,
         (SELECT COUNT(*) FROM study_room_posts p WHERE p.room_id = r.id) AS post_count,
         EXISTS(SELECT 1 FROM study_room_members m WHERE m.room_id = r.id AND m.member_key = ?) AS joined
    FROM study_rooms r`

function serializeRoom(room: RoomRow, userId?: string) {
  const counts =
    room.member_count === undefined
      ? row<{ member_count: number; post_count: number; joined: number }>(
          `SELECT (SELECT COUNT(*) FROM study_room_members m WHERE m.room_id = ?) AS member_count,
                  (SELECT COUNT(*) FROM study_room_posts p WHERE p.room_id = ?) AS post_count,
                  EXISTS(SELECT 1 FROM study_room_members m WHERE m.room_id = ? AND m.member_key = ?) AS joined`,
          room.id,
          room.id,
          room.id,
          userId ?? '',
        )
      : { member_count: room.member_count, post_count: room.post_count, joined: room.joined ?? 0 }
  return {
    id: room.id,
    title: room.title,
    subject: room.subject,
    description: room.description,
    level: room.level,
    mode: room.mode,
    schedule: room.schedule,
    meetUrl: room.meet_url ?? undefined,
    hostId: room.host_id ?? undefined,
    hostName: room.host_name,
    hostRole: room.host_role,
    scheduledAt: room.scheduled_at ?? undefined,
    sessionStatus: room.session_status ?? 'scheduled',
    createdAt: room.created_at,
    memberCount: counts?.member_count ?? 0,
    postCount: counts?.post_count ?? 0,
    joined: Boolean(counts?.joined),
  }
}

function detailFor(roomId: string, userId?: string) {
  const room = row<RoomRow>(`${SELECT_ROOM} WHERE r.id = ?`, userId ?? '', roomId)
  if (!room) return null
  const members = rows<MemberRow>(
    `SELECT room_id, member_key, name, role, joined_at FROM study_room_members
      WHERE room_id = ? ORDER BY CASE role WHEN 'Host' THEN 0 ELSE 1 END, joined_at`,
    roomId,
  ).map((member) => ({
    userId: member.member_key,
    name: member.name,
    role: member.role,
    joinedAt: member.joined_at,
  }))
  const posts = rows<PostRow>(
    `SELECT id, room_id, author_key, author_name, kind, body, created_at
       FROM study_room_posts WHERE room_id = ? ORDER BY created_at ASC`,
    roomId,
  ).map((post) => ({
    id: post.id,
    roomId: post.room_id,
    authorId: post.author_key ?? undefined,
    authorName: post.author_name,
    kind: post.kind,
    body: post.body,
    createdAt: post.created_at,
  }))
  return { room: serializeRoom(room, userId), members, posts }
}

function parseScheduledAt(value: unknown): number | null | undefined {
  if (value === undefined) return undefined
  if (value === null || value === '') return null
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const parsed = Date.parse(String(value))
  if (Number.isNaN(parsed)) fail(400, 'Enter a valid session date and time.')
  return parsed
}

roomsRouter.get('/', (req, res) => {
  const viewer = sessionUser(req)
  const q = String(req.query.q ?? '').trim().toLowerCase()
  const list = rows<RoomRow>(`${SELECT_ROOM} ORDER BY r.created_at DESC`, viewer?.id ?? '')
    .filter((room) =>
      q ? `${room.title} ${room.subject} ${room.description} ${room.host_name}`.toLowerCase().includes(q) : true,
    )
    .map((room) => serializeRoom(room, viewer?.id))
  res.json({ rooms: list, total: list.length })
})

roomsRouter.get('/:id', (req, res) => {
  const viewer = sessionUser(req)
  const detail = detailFor(String(req.params.id), viewer?.id)
  if (!detail) fail(404, 'That study room was not found.')
  res.json(detail)
})

/** Server-sent events: new chat messages and session status updates. */
roomsRouter.get('/:id/events', (req, res) => {
  const roomId = String(req.params.id)
  const room = row<RoomRow>('SELECT * FROM study_rooms WHERE id = ?', roomId)
  if (!room) fail(404, 'That study room was not found.')
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders?.()
  res.write(`data: ${JSON.stringify({ type: 'connected', roomId })}\n\n`)

  let clients = roomStreams.get(roomId)
  if (!clients) {
    clients = new Set()
    roomStreams.set(roomId, clients)
  }
  clients.add(res)

  const heartbeat = setInterval(() => {
    try {
      res.write(': heartbeat\n\n')
    } catch {
      // The connection closed; cleanup happens on the close event.
    }
  }, 15000)

  req.on('close', () => {
    clearInterval(heartbeat)
    const current = roomStreams.get(roomId)
    if (current) {
      current.delete(res)
      if (current.size === 0) roomStreams.delete(roomId)
    }
  })
})

roomsRouter.post('/', requireUser, (req, res) => {
  const user = res.locals.user as { id: string; name: string }
  const title = str(req.body?.title, 'Room title', { min: 3, max: 100 })
  const subject = str(req.body?.subject, 'Subject', { min: 2, max: 60 })
  const description = optionalStr(req.body?.description, 'Description', 600) ?? ''
  const level = oneOf(
    req.body?.level ?? 'All levels',
    ['All levels', 'Beginner', 'Intermediate', 'Advanced'] as const,
    'Level',
  )
  const mode = oneOf(req.body?.mode ?? 'Online', ['Online', 'Offline', 'Hybrid'] as const, 'Mode')
  const schedule = optionalStr(req.body?.schedule, 'Schedule', 120) ?? 'Flexible'
  const hostRole = oneOf(req.body?.hostRole ?? 'Teacher', ['Teacher', 'Study group'] as const, 'Room type')
  const meetUrl = optionalStr(req.body?.meetUrl, 'Meeting link', 300)
  if (meetUrl && !/^https?:\/\//i.test(meetUrl)) fail(400, 'Meeting link must start with http:// or https://.')
  const scheduledAt = parseScheduledAt(req.body?.scheduledAt) ?? null
  const id = `room-${randomBytes(5).toString('hex')}`
  const now = Date.now()
  run(
    `INSERT INTO study_rooms (id, title, subject, description, level, mode, schedule, meet_url, host_id, host_name, host_role, scheduled_at, session_status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'scheduled', ?)`,
    id,
    title,
    subject,
    description,
    level,
    mode,
    schedule,
    meetUrl,
    user.id,
    user.name,
    hostRole,
    scheduledAt,
    now,
  )
  run(
    'INSERT INTO study_room_members (room_id, member_key, name, role, joined_at) VALUES (?, ?, ?, ?, ?)',
    id,
    user.id,
    user.name,
    'Host',
    now,
  )
  res.status(201).json({ ok: true, roomId: id })
})

roomsRouter.post('/:id/join', requireUser, (req, res) => {
  const user = res.locals.user as { id: string; name: string }
  const room = row<RoomRow>('SELECT * FROM study_rooms WHERE id = ?', req.params.id)
  if (!room) fail(404, 'That study room was not found.')
  const role = room.host_id === user.id ? 'Host' : 'Learner'
  run(
    'INSERT OR IGNORE INTO study_room_members (room_id, member_key, name, role, joined_at) VALUES (?, ?, ?, ?, ?)',
    room.id,
    user.id,
    user.name,
    role,
    Date.now(),
  )
  const detail = detailFor(room.id)
  broadcast(room.id, { type: 'room', room: detail?.room, members: detail?.members })
  res.json({ ok: true, joined: true })
})

roomsRouter.post('/:id/leave', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const room = row<RoomRow>('SELECT * FROM study_rooms WHERE id = ?', req.params.id)
  if (!room) fail(404, 'That study room was not found.')
  if (room.host_id === user.id) fail(400, 'The host cannot leave their own room. End the session instead.')
  run('DELETE FROM study_room_members WHERE room_id = ? AND member_key = ?', room.id, user.id)
  const detail = detailFor(room.id)
  broadcast(room.id, { type: 'room', room: detail?.room, members: detail?.members })
  res.json({ ok: true })
})

roomsRouter.post('/:id/session', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const room = row<RoomRow>('SELECT * FROM study_rooms WHERE id = ?', req.params.id)
  if (!room) fail(404, 'That study room was not found.')
  if (room.host_id !== user.id) fail(403, 'Only the host can start, end or schedule this session.')
  const action = oneOf(req.body?.action, ['start', 'end', 'schedule'] as const, 'Session action')
  const now = Date.now()
  if (action === 'start') {
    run("UPDATE study_rooms SET session_status = 'live' WHERE id = ?", room.id)
  } else if (action === 'end') {
    run("UPDATE study_rooms SET session_status = 'ended' WHERE id = ?", room.id)
  } else {
    const scheduledAt = parseScheduledAt(req.body?.scheduledAt) ?? null
    const label =
      optionalStr(req.body?.schedule, 'Schedule', 120) ??
      (scheduledAt ? new Date(scheduledAt).toLocaleString('en-GB') : room.schedule)
    run(
      "UPDATE study_rooms SET scheduled_at = ?, schedule = ?, session_status = 'scheduled' WHERE id = ?",
      scheduledAt,
      label,
      room.id,
    )
  }
  const detail = detailFor(room.id)
  broadcast(room.id, { type: 'session', room: detail?.room })
  res.json({ ok: true, room: detail?.room })
})

roomsRouter.post('/:id/posts', requireUser, (req, res) => {
  const user = res.locals.user as { id: string; name: string }
  const room = row<RoomRow>('SELECT * FROM study_rooms WHERE id = ?', req.params.id)
  if (!room) fail(404, 'That study room was not found.')
  const body = str(req.body?.body, 'Message', { min: 1, max: 1500 })
  const kind = oneOf(req.body?.kind ?? 'Message', ['Message', 'Note', 'Resource'] as const, 'Post type')
  const now = Date.now()
  run(
    'INSERT OR IGNORE INTO study_room_members (room_id, member_key, name, role, joined_at) VALUES (?, ?, ?, ?, ?)',
    room.id,
    user.id,
    user.name,
    room.host_id === user.id ? 'Host' : 'Learner',
    now,
  )
  const id = `post-${randomBytes(5).toString('hex')}`
  run(
    'INSERT INTO study_room_posts (id, room_id, author_key, author_name, kind, body, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    id,
    room.id,
    user.id,
    user.name,
    kind,
    body,
    now,
  )
  const post = { id, roomId: room.id, authorId: user.id, authorName: user.name, kind, body, createdAt: now }
  broadcast(room.id, { type: 'post', post })
  res.status(201).json({ ok: true, post })
})
