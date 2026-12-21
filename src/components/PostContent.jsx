import { useMemo } from 'react'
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

export default function PostContent({ html }) {
  const clean = useMemo(
    () =>
      DOMPurify.sanitize(html || '', {
        ADD_TAGS: ['iframe', 'video'],
        ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'controls', 'playsinline', 'preload', 'target', 'data-youtube-video'],
        ADD_DATA_URI_TAGS: ['video'],
        // 체험 모드의 임시 파일 주소(blob:)도 허용
        ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel|blob):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
      }),
    [html],
  )
  return <div className="prose" dangerouslySetInnerHTML={{ __html: clean }} />
}
