import { useEffect, useLayoutEffect, useRef } from 'react'

// ── 스크롤하면 아래에서 부드럽게 떠오르는 효과 ──
// 사용법: <div ref={reveal} className="reveal"> … </div>
// 화면에 들어오면 'is-in' 이 붙고, 실제 움직임은 styles.css 의 .reveal 이 담당해요.
const io =
  typeof window !== 'undefined' && 'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add('is-in')
              io.unobserve(e.target)
            }
          }),
        { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
      )
    : null

export function reveal(el) {
  if (!el) return
  if (io) io.observe(el)
  else el.classList.add('is-in')
}

// ── 큰 제목을 화면 너비에 꽉 차게 맞추기 ──
export function useFitText(deps = []) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const parent = el.parentElement
      el.style.fontSize = '100px'
      const ratio = parent.clientWidth / el.scrollWidth
      el.style.fontSize = `${Math.floor(100 * ratio * 0.995)}px`
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(el.parentElement)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}

// ── 글을 얼마나 읽었는지 (0~1) 를 화면 맨 위 막대에 표시 ──
export function useReadingProgress(barRef) {
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      const p = max > 0 ? Math.min(1, h.scrollTop / max) : 0
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
    }
    const onScroll = () => (raf ||= requestAnimationFrame(update))
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [barRef])
}
