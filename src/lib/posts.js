// 글 목록을 다루는 작은 도구 모음 (번호 매기기, 시리즈 묶기, 관련 글 찾기, 링크 정리)

// 안전한 웹 주소(http/https)인지 확인 — 'javascript:' 같은 위험한 주소를 막아요
export function safeUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url.trim()) ? url.trim() : ''
}

// 사진 주소로 써도 안전한지 확인 — 웹 주소, 체험 모드의 사진 데이터(data:image)·임시 주소(blob:)만 허용
export function safeImg(url) {
  if (typeof url !== 'string') return ''
  const u = url.trim()
  return /^https?:\/\//i.test(u) || /^data:image\/(png|jpe?g|gif|webp|avif);/i.test(u) || /^blob:/i.test(u) ? u : ''
}

// 주소에서 사이트 이름만 뽑기 (예: https://www.youtube.com/watch?v=… → youtube.com)
export function domainOf(url) {
  try {
    return new URL(safeUrl(url)).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

// 유튜브 주소면 영상 번호 뽑기
export function youtubeId(url) {
  const u = safeUrl(url)
  const m = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/)
  return m ? m[1] : ''
}

// 카드에 쓸 대표 이미지: 직접 올린 커버 → 유튜브 썸네일 순서
export function coverOf(post) {
  if (post.cover_url) return post.cover_url
  const yt = post.kind === 'link' && youtubeId(post.link_url)
  return yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : ''
}

// 발행 순서대로 번호 붙이기 (가장 오래된 글이 No. 001)
export function numberMap(posts) {
  const map = {}
  ;[...posts]
    .sort((a, b) => (a.published_at || '').localeCompare(b.published_at || ''))
    .forEach((p, i) => (map[p.id] = i + 1))
  return map
}

export const pad3 = (n) => String(n || 0).padStart(3, '0')

// 시리즈별로 묶기 (시리즈 안에서는 먼저 쓴 글이 1편)
export function groupSeries(posts) {
  const groups = {}
  posts.forEach((p) => {
    if (!p.series) return
    ;(groups[p.series] ||= []).push(p)
  })
  return Object.entries(groups)
    .map(([name, list]) => {
      const items = list.sort((a, b) => (a.published_at || '').localeCompare(b.published_at || ''))
      return { name, items, latest: items[items.length - 1] }
    })
    .sort((a, b) => (b.latest.published_at || '').localeCompare(a.latest.published_at || ''))
}

// 태그가 많이 겹치는 글부터, 없으면 최근 글로 채우기
export function related(post, posts, n = 3) {
  const others = posts.filter((p) => p.id !== post.id)
  const score = (p) => (p.tags || []).filter((t) => post.tags?.includes(t)).length + (p.series && p.series === post.series ? 0.5 : 0)
  return others
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s || (b.p.published_at || '').localeCompare(a.p.published_at || ''))
    .slice(0, n)
    .map((x) => x.p)
}

// 형식의 영어 이름 (매거진 느낌의 표기용)
export const KIND_EN = { article: 'Text', video: 'Video', photo: 'Photo', link: 'Link' }
