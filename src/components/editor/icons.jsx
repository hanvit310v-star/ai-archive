// 글쓰기 도구 막대 아이콘 — 사이트 디자인과 같은 규칙으로 그렸어요.
// 규칙: 24×24 칸, 검은 단색(currentColor), 선 굵기 1.8, 둥근 끝, 채움 최소화.
// 글자 모양 아이콘(H2·H3·B·I·S)은 사이트 제목 글꼴(Archivo)로 표시해요.

const Svg = ({ children }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
)

// 글자로 된 아이콘 (예: H2, B)
export function Glyph({ children, style }) {
  return (
    <span className="glyph" style={style} aria-hidden="true">
      {children}
    </span>
  )
}

export const icons = {
  h2: <Glyph>H<sub>2</sub></Glyph>,
  h3: <Glyph>H<sub>3</sub></Glyph>,
  bold: <Glyph>B</Glyph>,
  italic: <Glyph style={{ fontStyle: 'italic', fontWeight: 600 }}>I</Glyph>,
  strike: <Glyph style={{ textDecoration: 'line-through', textDecorationThickness: '1.8px' }}>S</Glyph>,

  // 고리 두 개가 이어진 모양 = 링크
  link: (
    <Svg>
      <path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1 1" />
      <path d="M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1-1" />
    </Svg>
  ),
  // 큰따옴표 = 인용
  quote: (
    <Svg>
      <path d="M5 18c2.5-1 4-3.2 4-6V7H4.5v5H9" />
      <path d="M15 18c2.5-1 4-3.2 4-6V7h-4.5v5H19" />
    </Svg>
  ),
  // 점 + 줄 = 글머리 목록
  bullet: (
    <Svg>
      <path d="M10 6h10M10 12h10M10 18h10" />
      <circle cx="4.5" cy="6" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="18" r="1.2" fill="currentColor" stroke="none" />
    </Svg>
  ),
  // 1·2·3 + 줄 = 번호 목록
  ordered: (
    <Svg>
      <path d="M10 6h10M10 12h10M10 18h10" />
      <path d="M3.5 4.5 5 3.8V8" strokeWidth="1.5" />
      <path d="M3.6 11.2c.3-.5.8-.8 1.3-.8.7 0 1.2.5 1.2 1.1 0 .9-2.5 2.1-2.5 2.9h2.6" strokeWidth="1.5" />
      <path d="M3.7 16.6h2.3l-1.2 1.4c.8 0 1.3.4 1.3 1s-.6 1.1-1.3 1.1c-.5 0-1-.2-1.2-.6" strokeWidth="1.5" />
    </Svg>
  ),
  // </> = 코드·프롬프트
  code: (
    <Svg>
      <path d="M8 7 3 12l5 5M16 7l5 5-5 5M13.5 5l-3 14" />
    </Svg>
  ),
  // 가운데 굵은 선 + 위아래 흐린 글줄 = 구분선
  divider: (
    <Svg>
      <path d="M3 12h18" strokeWidth="2.2" />
      <path d="M6 6h12M6 18h12" opacity=".35" />
    </Svg>
  ),
  // 산과 해가 있는 액자 = 사진
  image: (
    <Svg>
      <rect x="3" y="4" width="18" height="16" rx="1" />
      <circle cx="9" cy="9.5" r="1.6" />
      <path d="m3.5 18 5.5-5.5 3.5 3.5 2.5-2.5 5.5 5.5" />
    </Svg>
  ),
  // 비디오카메라 = 영상 파일 올리기
  video: (
    <Svg>
      <rect x="2.5" y="6" width="13" height="12" rx="1" />
      <path d="m15.5 10.5 6-3.5v10l-6-3.5" />
    </Svg>
  ),
  // 둥근 화면 + 재생 삼각형 = 유튜브
  youtube: (
    <Svg>
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" />
    </Svg>
  ),
}
