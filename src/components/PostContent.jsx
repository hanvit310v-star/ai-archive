import { useEffect, useMemo, useRef, useState } from 'react'
import DOMPurify from 'dompurify'

// 본문 HTML을 화면에 안전하게 보여주기 (위험한 코드 제거, 유튜브 플레이어만 허용)
DOMPurify.addHook('uponSanitizeElement', (node, data) => {
  if (data.tagName === 'iframe') {
    const src = node.getAttribute('src') || ''
    if (!/^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\//.test(src)) {
      node.parentNode?.removeChild(node)
    }
  }
})

// 새 창으로 열리는 링크는 원래 페이지를 건드리지 못하게 (탭 바꿔치기 공격 방지)
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && node.getAttribute('target')) {
    node.setAttribute('target', '_blank')
    node.setAttribute('rel', 'noopener noreferrer')
  }
})

const PURIFY = {
  ADD_TAGS: ['iframe', 'video'],
  ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'controls', 'playsinline', 'preload', 'target', 'data-youtube-video'],
  ADD_DATA_URI_TAGS: ['video'],
  // 체험 모드의 임시 파일 주소(blob:)도 허용
  ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel|blob):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
}

// 본문을 정리하고, 소제목에 이동용 이름(id)을 붙여 목차를 만들어요
export function prepareContent(html) {
  const clean = DOMPurify.sanitize(html || '', PURIFY)
  const doc = new DOMParser().parseFromString(`<div>${clean}</div>`, 'text/html')
  const root = doc.body.firstChild
  // 문단 맨 끝의 줄바꿈(Shift+Enter)은 브라우저가 무시해서 글 화면에서 사라져요.
  // 편집기에서 보이던 그대로 보이도록 줄바꿈을 하나 더 붙여요.
  root.querySelectorAll('p, li').forEach((el) => {
    if (el.lastChild?.nodeName === 'BR') el.append(doc.createElement('br'))
  })
  const headings = []
  root.querySelectorAll('h2, h3').forEach((h, i) => {
    const text = h.textContent.trim()
    if (!text) return
    h.id = `sec-${i + 1}`
    headings.push({ id: h.id, text, level: h.tagName === 'H2' ? 2 : 3 })
  })
  return { html: root.innerHTML, headings }
}

export default function PostContent({ html }) {
  const ref = useRef(null)
  const [zoom, setZoom] = useState('')
  // 글자 그대로 받으면 여기서 정리하고, 이미 정리된 것(prepareContent 결과)을 받으면 그대로 써요
  const prepared = useMemo(() => (typeof html === 'string' ? prepareContent(html) : html), [html])

  // 코드·프롬프트 블록마다 '복사' 버튼 달기
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.querySelectorAll('pre').forEach((pre) => {
      if (pre.querySelector('.copy-btn')) return
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'copy-btn'
      b.textContent = '복사'
      b.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(pre.querySelector('code')?.innerText || pre.innerText)
          b.textContent = '복사됨'
          b.classList.add('is-done')
          setTimeout(() => {
            b.textContent = '복사'
            b.classList.remove('is-done')
          }, 1600)
        } catch {
          b.textContent = '복사 실패'
        }
      })
      pre.appendChild(b)
    })
  }, [prepared])

  // 사진을 누르면 크게 보기
  function onClick(e) {
    if (e.target.tagName === 'IMG') setZoom(e.target.currentSrc || e.target.src)
  }

  useEffect(() => {
    if (!zoom) return
    const onKey = (e) => e.key === 'Escape' && setZoom('')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom])

  return (
    <>
      <div ref={ref} className="prose" onClick={onClick} dangerouslySetInnerHTML={{ __html: prepared.html }} />
      {zoom && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="사진 크게 보기" onClick={() => setZoom('')}>
          <button type="button" className="lightbox__close" autoFocus onClick={() => setZoom('')}>
            닫기 ✕
          </button>
          <img src={zoom} alt="" />
        </div>
      )}
    </>
  )
}
