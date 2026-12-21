import { isDemo } from '../lib/store'

export default function DemoBanner() {
  if (!isDemo) return null
  return (
    <div className="demo-banner">
      <strong>체험 모드</strong> · 아직 Supabase가 연결되지 않아 예시 글을 보여 주고 있어요. 여기서 쓴 글은 이 브라우저에만 저장돼요.
    </div>
  )
}
