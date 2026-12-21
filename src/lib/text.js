// HTML 본문에서 글자만 뽑아내기 (검색·요약용)
export function htmlToPlain(html = '') {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
}

export function makeExcerpt(plain = '', length = 140) {
  if (plain.length <= length) return plain
  return plain.slice(0, length).trim() + '…'
}

// 한국어 기준 1분에 약 500자를 읽는다고 보고 계산한 대략적인 값
export function readingMinutes(plain = '') {
  return Math.max(1, Math.round(plain.length / 500))
}

export function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}. ${p(d.getMonth() + 1)}. ${p(d.getDate())}`
}

export function formatTime(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${p(date.getHours())}:${p(date.getMinutes())}`
}

// 검색어에서 데이터베이스 검색을 방해하는 기호를 빼기
export function cleanSearch(q = '') {
  return q.replace(/^#/, '').replace(/[%,()*\\]/g, ' ').trim()
}
