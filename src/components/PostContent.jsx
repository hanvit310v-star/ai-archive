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

// 줄(블록)을 이루는 요소들 — 문단·목록·소제목·인용 등
const BLOCK = /^(P|LI|H[1-6]|BLOCKQUOTE|DD|DT|TD|TH|DIV)$/

// 블록의 맨 끝에 있는 줄바꿈(Shift+Enter)은 브라우저가 화면에 그리지 않아서 글 화면에서 사라져요.
// (편집기는 따로 보이게 처리해 줘서 거기서만 보였어요)
// 문단뿐 아니라 소제목·목록·인용, 그리고 굵게·기울임 글자 안에 들어간 줄바꿈까지
// '블록의 마지막' 줄바꿈이면 하나를 더 붙여, 편집기에서 보이던 빈 줄이 그대로 보이게 해요.
function keepLineBreaks(doc, root) {
  root.querySelectorAll('br').forEach((br) => {
    let node = br
    // 뒤에 아무것도 없으면 바깥(굵게·링크 등)으로 올라가며, 블록의 끝인지 확인
    while (!node.nextSibling && node.parentNode && !BLOCK.test(node.parentNode.nodeName)) node = node.parentNode
    if (!node.nextSibling && node.parentNode && node.parentNode !== root) br.after(doc.createElement('br'))
  })
}

// 띄어쓰기를 여러 번 한 곳은 브라우저가 한 칸으로 줄여 버려요.
// 코드 블록이 아닌 곳에서는 두 번째 칸부터 '줄어들지 않는 공백'으로 바꿔 편집기와 같게 보여요.
function keepSpaces(root) {
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const texts = []
  while (walker.nextNode()) texts.push(walker.currentNode)
  texts.forEach((t) => {
    if (t.parentElement?.closest('pre') || t.data.includes('\n') || !/ {2}/.test(t.data)) return
    t.data = t.data.replace(/ {2,}/g, (m) => ' ' + '\u00a0'.repeat(m.length - 1))
  })
}

// 본문을 정리하고, 소제목에 이동용 이름(id)을 붙여 목차를 만들어요
export function prepareContent(html) {
  const clean = DOMPurify.sanitize(html || '', PURIFY)
  const doc = new DOMParser().parseFromString(`<div>${clean}</div>`, 'text/html')
  const root = doc.body.firstChild
  keepLineBreaks(doc, root)
  keepSpaces(root)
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
