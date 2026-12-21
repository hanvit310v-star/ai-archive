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
  async getSession() {
    return sessionStorage.getItem(SESSION_KEY) ? { user: { email: '체험 모드' } } : null
  },
  async signIn() {
    sessionStorage.setItem(SESSION_KEY, '1')
    const s = await this.getSession()
    listeners.forEach((cb) => cb(s))
    return s
  },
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

function friendly(error) {
  const msg = error?.message || ''
  if (/Invalid login credentials/i.test(msg)) return new Error('아이디 또는 비밀번호가 맞지 않아요.')
  if (/Email not confirmed/i.test(msg)) return new Error('이메일 인증이 아직 안 됐어요. Supabase에서 사용자 상태를 확인해 주세요.')
  if (/exceeded the maximum allowed size|Payload too large/i.test(msg)) return new Error('파일이 너무 커요. 50MB 이하 파일만 올릴 수 있어요.')
  if (/row-level security|permission denied/i.test(msg)) return new Error('권한이 없어요. 다시 로그인해 주세요.')
  if (/Failed to fetch|NetworkError/i.test(msg)) return new Error('인터넷 연결 또는 Supabase 주소를 확인해 주세요.')
  return new Error(msg || '알 수 없는 문제가 생겼어요.')
}

const supaStore = {
  async listPosts({ kind, tag, status = 'published', q, limit = 300 } = {}) {
    const orderCol = status === 'published' ? 'published_at' : 'updated_at'
    let query = supabase.from('posts').select(LIST_COLS).eq('status', status).order(orderCol, { ascending: false }).limit(limit)
    if (kind) query = query.eq('kind', kind)
    if (tag) query = query.contains('tags', [tag])
    const s = cleanSearch(q)
    if (s) query = query.ilike('plain_text', `%${s}%`)
    const { data, error } = await query
    if (error) throw friendly(error)
    return data
  },
  async getPost(id) {
    const { data, error } = await supabase.from('posts').select('*').eq('id', id).maybeSingle()
    if (error) {
      if (/invalid input syntax for type uuid/i.test(error.message)) return null
      throw friendly(error)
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
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase()
    const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`
    const { error } = await supabase.storage.from('media').upload(path, file, {
      cacheControl: '31536000',
      contentType: file.type || undefined,
    })
    if (error) throw friendly(error)
    return supabase.storage.from('media').getPublicUrl(path).data.publicUrl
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
