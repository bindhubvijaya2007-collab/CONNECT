import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { row, rows, run } from '../db.ts'
import { fail, oneOf, optionalStr, str } from '../http.ts'
import { requireUser, sessionUser } from '../auth.ts'

/**
 * Study rooms. Everyone can read the room list and open a room. Any signed-in
 * learner can create a room (as a teacher or as a study group), join an
 * existing room and post messages, notes or resource links.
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
  const id = `room-${randomBytes(5).toString('hex')}`
  const now = Date.now()
  run(
    `INSERT INTO study_rooms (id, title, subject, description, level, mode, schedule, meet_url, host_id, host_name, host_role, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
  res.json({ ok: true, joined: true })
})

roomsRouter.post('/:id/leave', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const room = row<RoomRow>('SELECT * FROM study_rooms WHERE id = ?', req.params.id)
  if (!room) fail(404, 'That study room was not found.')
  if (room.host_id === user.id) fail(400, 'The host cannot leave their own room.')
  run('DELETE FROM study_room_members WHERE room_id = ? AND member_key = ?', room.id, user.id)
  res.json({ ok: true })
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
  res.status(201).json({
    ok: true,
    post: { id, roomId: room.id, authorId: user.id, authorName: user.name, kind, body, createdAt: now },
  })
})
