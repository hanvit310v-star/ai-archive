// 글·파일·로그인을 처리하는 곳.
// Supabase가 연결되어 있으면 Supabase를, 아니면 '체험 모드'(이 브라우저 저장소)를 써요.
// 화면 쪽 코드는 어느 쪽인지 신경 쓰지 않고 store.xxx() 만 부르면 됩니다.
import { supabase, isDemo } from './supabase'
import { samplePosts } from './sampleData'
import { cleanSearch } from './text'

export { isDemo }

/* ───────────── 체험 모드 (브라우저 저장소) ───────────── */
const KEY = 'ai-archive:demo-posts:v2'
const SESSION_KEY = 'ai-archive:demo-session'
const PROFILE_KEY = 'ai-archive:demo-profile'
const listeners = new Set()

function load() {
  const raw = localStorage.getItem(KEY)
  if (raw) {
    try {
      return JSON.parse(raw)
    } catch {
      /* 깨진 데이터면 예시로 다시 시작 */
    }
  }
  const seed = samplePosts()
  save(seed)
  return seed
}

function save(posts) {
  try {
    localStorage.setItem(KEY, JSON.stringify(posts))
  } catch {
    throw new Error('브라우저 저장 공간이 가득 찼어요. 체험 모드에서는 큰 사진·영상을 여러 개 저장하기 어려워요.')
  }
}

function sortKey(p) {
  return p.status === 'published' ? p.published_at : p.updated_at
}

const localStore = {
  async listPosts({ kind, tag, status = 'published', q } = {}) {
    const s = cleanSearch(q).toLowerCase()
    return load()
      .filter((p) => p.status === status)
      .filter((p) => !kind || p.kind === kind)
      .filter((p) => !tag || p.tags.includes(tag))
      .filter((p) => !s || (p.plain_text || '').toLowerCase().includes(s))
      .sort((a, b) => (sortKey(b) || '').localeCompare(sortKey(a) || ''))
  },
  async getPost(id) {
    return load().find((p) => p.id === id) || null
  },
  async savePost(id, data) {
    const now = new Date().toISOString()
    const posts = load()
    let post
    if (id) {
      const i = posts.findIndex((p) => p.id === id)
      if (i < 0) throw new Error('글을 찾을 수 없어요.')
      post = { ...posts[i], ...data, updated_at: now }
      if (data.status === 'published' && !post.published_at) post.published_at = now
      posts[i] = post
    } else {
      post = {
        id: crypto.randomUUID(),
        ...data,
        created_at: now,
        updated_at: now,
        published_at: data.status === 'published' ? now : null,
      }
      posts.push(post)
    }
    save(posts)
    return post
  },
  async deletePost(id) {
    save(load().filter((p) => p.id !== id))
  },
  async uploadFile(file) {
    // 작은 파일은 글자로 바꿔 저장(새로고침해도 유지), 큰 파일은 임시 주소(새로고침하면 사라짐)
    if (file.size <= 1.5 * 1024 * 1024) {
      return await new Promise((resolve, reject) => {
        const r = new FileReader()
        r.onload = () => resolve(r.result)
        r.onerror = () => reject(new Error('파일을 읽지 못했어요.'))
        r.readAsDataURL(file)
      })
    }
    return URL.createObjectURL(file)
  },
  async getProfile() {
    try {
      return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null')
    } catch {
      return null
    }
  },
  async saveProfile(data) {
    const row = { display_name: data.display_name, avatar_url: data.avatar_url || null, updated_at: new Date().toISOString() }
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(row))
    } catch {
      throw new Error('브라우저 저장 공간이 가득 찼어요. 더 작은 사진을 골라 주세요.')
    }
    return row
  },
  async getSession() {
    return sessionStorage.getItem(SESSION_KEY) ? { user: { email: '체험 모드' } } : null
  },
  async signIn() {
    sessionStorage.setItem(SESSION_KEY, '1')
    const s = await this.getSession()
    listeners.forEach((cb) => cb(s))
    return s
  },
  // 체험 모드에는 메일이 없으니 성공한 것처럼만 동작해요
  async requestPasswordReset() {},
  async updatePassword() {},
  async signOut() {
    sessionStorage.removeItem(SESSION_KEY)
    listeners.forEach((cb) => cb(null))
  },
  onAuthChange(cb) {
    listeners.add(cb)
    return () => listeners.delete(cb)
  },
}

/* ───────────── Supabase 모드 ───────────── */
const LIST_COLS = 'id,title,subtitle,excerpt,cover_url,kind,tags,series,link_url,status,created_at,updated_at,published_at'
// 글 하나를 볼 때 가져오는 칸 (방문자에게 열린 칸만 — 작성자 계정 ID는 빼요. schema.sql의 grant와 맞춰야 해요)
const POST_COLS = `${LIST_COLS},content,plain_text`

// 올릴 수 있는 파일 형식 (schema.sql의 allowed_mime_types와 같게 유지)
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif', 'video/mp4', 'video/webm', 'video/quicktime']
const TYPE_ERROR = '사진(JPG·PNG·GIF·WebP·AVIF)이나 영상(MP4·WebM·MOV) 파일만 올릴 수 있어요.'

function friendly(error) {
  const msg = error?.message || ''
  if (/Invalid login credentials/i.test(msg)) return new Error('아이디(이메일) 또는 비밀번호가 맞지 않아요.')
  if (/Email not confirmed/i.test(msg)) return new Error('이메일 인증이 아직 안 됐어요. Supabase에서 사용자 상태를 확인해 주세요.')
  if (/exceeded the maximum allowed size|Payload too large/i.test(msg)) return new Error('파일이 너무 커요. 50MB 이하 파일만 올릴 수 있어요.')
  if (/rate limit|only request this after|too many requests/i.test(msg)) return new Error('요청이 너무 잦아요. 잠시 뒤(몇 분~1시간) 다시 시도해 주세요.')
  if (/should be different from the old/i.test(msg)) return new Error('지금 쓰는 비밀번호와 다른 비밀번호를 정해 주세요.')
  if (/Password should be|weak password|at least \d+ characters/i.test(msg)) return new Error('비밀번호가 너무 짧거나 쉬워요. 8자 이상으로 정해 주세요.')
  if (/Auth session missing|session.*expired|invalid.*token/i.test(msg)) return new Error('링크가 만료됐어요. 비밀번호 찾기를 다시 해 주세요.')
  if (/Could not find the table|relation .* does not exist/i.test(msg)) return new Error('데이터베이스 설정이 아직 안 됐어요. Supabase에서 schema.sql을 한 번 실행해 주세요.')
  if (/mime type|not supported|invalid_mime/i.test(msg)) return new Error(TYPE_ERROR)
  if (/row-level security|permission denied/i.test(msg)) return new Error('권한이 없어요. 다시 로그인해 주세요.')
  if (/Failed to fetch|NetworkError/i.test(msg)) return new Error('인터넷 연결 또는 Supabase 주소를 확인해 주세요.')
  return new Error(msg || '알 수 없는 문제가 생겼어요.')
}

// 로그인 정보가 만료·손상돼서 생긴 문제인지 (방문자 읽기에는 로그인이 필요 없어요)
function isAuthProblem(error) {
  return [401, 403].includes(error?.status) || /jwt|row-level security|permission denied/i.test(error?.message || '')
}

// 공개 글 읽기: 브라우저에 남은 오래된 로그인 때문에 막히면, 그 로그인을 지우고 방문자로 한 번 더 읽어요.
// (발행한 글은 로그인 없이 누구나 볼 수 있어야 하니까요)
async function readAsGuestIfNeeded(run) {
  const first = await run()
  if (!first.error || !isAuthProblem(first.error)) return first
  const { data } = await supabase.auth.getSession()
  if (!data.session) return first
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
  return run()
}

// 읽기에서 생긴 문제는 방문자에게 '다시 로그인' 대신 새로고침을 안내해요
function friendlyRead(error) {
  if (isAuthProblem(error)) return new Error('글을 불러오지 못했어요. 페이지를 새로고침해 주세요.')
  return friendly(error)
}

const supaStore = {
  async listPosts({ kind, tag, status = 'published', q, limit = 300 } = {}) {
    const orderCol = status === 'published' ? 'published_at' : 'updated_at'
    const s = cleanSearch(q)
    const build = () => {
      let query = supabase.from('posts').select(LIST_COLS).eq('status', status).order(orderCol, { ascending: false }).limit(limit)
      if (kind) query = query.eq('kind', kind)
      if (tag) query = query.contains('tags', [tag])
      if (s) query = query.ilike('plain_text', `%${s}%`)
      return query
    }
    // 초안 목록(서랍)은 주인 전용이라 방문자로 다시 읽지 않아요
    const { data, error } = status === 'published' ? await readAsGuestIfNeeded(build) : await build()
    if (error) throw status === 'published' ? friendlyRead(error) : friendly(error)
    return data
  },
  async getPost(id) {
    const { data, error } = await readAsGuestIfNeeded(() => supabase.from('posts').select(POST_COLS).eq('id', id).maybeSingle())
    if (error) {
      if (/invalid input syntax for type uuid/i.test(error.message)) return null
      throw friendlyRead(error)
    }
    return data
  },
  async savePost(id, data) {
    const payload = { ...data }
    const now = new Date().toISOString()
    if (id) {
      if (payload.status === 'published') {
        const { data: old } = await supabase.from('posts').select('published_at').eq('id', id).single()
        if (!old?.published_at) payload.published_at = now
      }
      const { data: row, error } = await supabase.from('posts').update(payload).eq('id', id).select().single()
      if (error) throw friendly(error)
      return row
    }
    if (payload.status === 'published') payload.published_at = now
    const { data: row, error } = await supabase.from('posts').insert(payload).select().single()
    if (error) throw friendly(error)
    return row
  },
  async deletePost(id) {
    const { error } = await supabase.from('posts').delete().eq('id', id)
    if (error) throw friendly(error)
  },
  async uploadFile(file) {
    if (!ALLOWED_TYPES.includes(file.type)) throw new Error(TYPE_ERROR)
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin'
    const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from('media').upload(path, file, {
      cacheControl: '31536000',
      contentType: file.type,
    })
    if (error) throw friendly(error)
    return supabase.storage.from('media').getPublicUrl(path).data.publicUrl
  },
  async getProfile() {
    // 프로필 표가 아직 없거나(schema.sql 실행 전) 비어 있으면 null → 화면은 config.js의 기본 이름을 써요
    const { data, error } = await supabase.from('profile').select('display_name,avatar_url,updated_at').eq('id', 1).maybeSingle()
    if (error) return null
    return data
  },
  async saveProfile(data) {
    const { data: row, error } = await supabase
      .from('profile')
      .upsert({ id: 1, display_name: data.display_name, avatar_url: data.avatar_url || null })
      .select('display_name,avatar_url,updated_at')
      .single()
    if (error) throw friendly(error)
    return row
  },
  async getSession() {
    // 브라우저에 남은 로그인 정보가 서버에서도 유효한지 확인
    // (계정이 삭제됐거나 만료됐으면 자동으로 로그아웃 처리)
    const { data } = await supabase.auth.getSession()
    if (!data.session) return null
    const { error } = await supabase.auth.getUser()
    if (error && [401, 403, 404].includes(error.status)) {
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
      return null
    }
    return data.session
  },
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw friendly(error)
    return data.session
  },
  // 비밀번호 재설정 메일 보내기. 메일의 링크를 누르면 이 사이트의 /reset-password 화면으로 돌아와요.
  // (이 주소는 Supabase > Authentication > URL Configuration 의 Redirect URLs 에 등록돼 있어야 해요)
  async requestPasswordReset(email) {
    const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}reset-password`
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })
    if (error) throw friendly(error)
  },
  // 로그인한 상태(또는 재설정 링크로 들어온 상태)에서 새 비밀번호로 바꾸기
  async updatePassword(password) {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw friendly(error)
  },
  async signOut() {
    // 이 브라우저의 로그인만 끝내기 (서버 응답이 실패해도 브라우저 쪽 정보는 지움)
    await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
  },
  onAuthChange(cb) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => cb(session))
    return () => data.subscription.unsubscribe()
  },
}

export const store = isDemo ? localStore : supaStore
