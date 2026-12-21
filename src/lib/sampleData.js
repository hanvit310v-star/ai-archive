// 체험 모드에서 보여주는 예시 글이에요. Supabase를 연결하면 더 이상 쓰이지 않아요.
const img = (name) => `${import.meta.env.BASE_URL}samples/${name}`

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(10, 0, 0, 0)
  return d.toISOString()
}

const posts = [
  {
    id: 'sample-welcome',
    title: 'AI Archive를 시작하며',
    subtitle: '흩어진 AI 공부 기록을 한곳에 모으기로 했다',
    kind: 'article',
    tags: ['아카이브', '기록'],
    series: '아카이브 사용 설명서',
    cover_url: img('cover-1.svg'),
    status: 'published',
    days: 0,
    content: `
<p>새로운 AI 도구를 써 보고, 영상을 보고, 이미지를 만들어 보는 일은 매일 일어나는데 정작 무엇을 배웠는지는 금방 잊혀진다. 메모 앱, 북마크, 캡처 폴더에 흩어진 기록을 한곳에 모으기 위해 이 아카이브를 만들었다.</p>
<h2>무엇을 기록할까</h2>
<p>형식은 세 가지로 나눈다.</p>
<ul>
  <li><p><strong>글</strong> — 배운 내용, 도구 사용 후기, 생각 정리</p></li>
  <li><p><strong>영상</strong> — 인상 깊었던 강의나 데모, 직접 찍은 화면 녹화</p></li>
  <li><p><strong>사진</strong> — 이미지 생성 실험 결과, 행사 사진, 화면 캡처</p></li>
</ul>
<p>주제는 태그로 자유롭게 붙인다. 형식은 단순하게, 주제는 유연하게.</p>
<blockquote><p>기록은 기억보다 오래 간다.</p></blockquote>
<h2>이 글은 예시입니다</h2>
<p>지금 보이는 글들은 사이트가 어떻게 보이는지 확인하기 위한 예시예요. Supabase를 연결하면 예시 글은 사라지고, 직접 쓴 글만 남습니다.</p>
`,
  },
  {
    id: 'sample-prompt',
    title: '프롬프트 기록 템플릿',
    subtitle: '잘 된 프롬프트는 다시 쓸 수 있게 남겨 두자',
    kind: 'article',
    tags: ['프롬프트', '템플릿'],
    series: '아카이브 사용 설명서',
    cover_url: img('cover-2.svg'),
    status: 'published',
    days: 2,
    content: `
<p>AI에게 일을 시키다 보면 유난히 결과가 좋은 프롬프트가 있다. 그런데 막상 다시 쓰려고 하면 정확히 어떻게 썼는지 기억나지 않는다. 그래서 프롬프트를 남길 때 쓰는 간단한 틀을 정리했다.</p>
<h2>기록 틀</h2>
<ol>
  <li><p><strong>목적</strong> — 무엇을 얻고 싶었나</p></li>
  <li><p><strong>사용한 도구</strong> — 어떤 AI 서비스, 어떤 설정</p></li>
  <li><p><strong>프롬프트 원문</strong> — 그대로 복사</p></li>
  <li><p><strong>결과</strong> — 잘 된 점, 아쉬운 점</p></li>
  <li><p><strong>다음에 바꿔 볼 것</strong></p></li>
</ol>
<h3>예시</h3>
<pre><code>목적: 회의록을 3줄 요약으로 정리
프롬프트: 아래 회의록을 결정 사항, 할 일, 미정 사항으로 나눠 3줄로 요약해 줘.
결과: 형식은 좋았지만 담당자 이름이 빠짐
다음: "할 일에는 담당자를 꼭 적어 줘" 추가</code></pre>
<p>이 틀을 그대로 복사해서 새 글을 쓸 때 활용해 보세요.</p>
`,
  },
  {
    id: 'sample-photo',
    title: '이미지 생성 실험 노트',
    subtitle: '같은 주제, 다른 표현 — 결과를 나란히 놓고 보기',
    kind: 'photo',
    tags: ['이미지생성', '실험'],
    cover_url: img('cover-3.svg'),
    status: 'published',
    days: 5,
    content: `
<p>사진 형식의 기록은 이미지를 중심으로, 글은 짧게 남긴다. 아래 이미지는 예시용 그림이에요. 실제로는 직접 만든 이미지나 캡처를 올리면 됩니다.</p>
<img src="${img('photo-1.svg')}" alt="예시 이미지 1">
<p>첫 번째 시도. 색감은 마음에 들었지만 구도가 단조로웠다.</p>
<img src="${img('photo-2.svg')}" alt="예시 이미지 2">
<p>두 번째 시도. 프롬프트에 구도에 대한 설명을 추가했다.</p>
`,
  },
  {
    id: 'sample-video',
    title: '영상 기록은 이렇게 남겨요',
    subtitle: '유튜브 링크도, 직접 찍은 짧은 영상도 글 안에 넣을 수 있다',
    kind: 'video',
    tags: ['사용법', '영상'],
    series: '아카이브 사용 설명서',
    cover_url: img('cover-4.svg'),
    status: 'published',
    days: 9,
    content: `
<p>영상 형식의 글에는 두 가지 방법으로 영상을 넣을 수 있어요.</p>
<h2>1. 유튜브 링크</h2>
<p>글쓰기 화면의 도구 막대에서 <strong>YouTube</strong> 버튼을 누르고 영상 주소를 붙여 넣으면, 글 안에 바로 재생되는 플레이어가 들어갑니다. 용량 걱정이 없어서 긴 영상은 이 방법을 추천해요.</p>
<h2>2. 영상 파일 직접 올리기</h2>
<p><strong>영상</strong> 버튼을 누르고 mp4 파일을 고르면 업로드됩니다. 무료 요금제에서는 파일 하나에 50MB까지 올릴 수 있어요. 화면 녹화나 짧은 데모 영상에 알맞습니다.</p>
<blockquote><p>영상 아래에는 무엇이 인상 깊었는지 두세 줄이라도 적어 두면, 나중에 다시 볼 때 훨씬 도움이 돼요.</p></blockquote>
`,
  },
  {
    id: 'sample-link',
    title: 'Supabase 공식 문서',
    subtitle: '이 아카이브의 글과 사진이 저장되는 곳의 설명서',
    kind: 'link',
    link_url: 'https://supabase.com/docs',
    tags: ['도구', '사용법'],
    cover_url: null,
    status: 'published',
    days: 3,
    content: `
<p>링크 형식은 읽은 기사나 영상의 주소를 짧은 메모와 함께 남기는 스크랩이에요. 글쓰기 화면에서 형식을 ‘링크’로 고르고 주소를 붙여 넣으면 됩니다.</p>
<p>유튜브 주소를 넣으면 대표 이미지와 플레이어가 자동으로 붙어요.</p>
`,
  },
  {
    id: 'sample-draft',
    title: '작성 중인 글 (초안 예시)',
    subtitle: '임시저장한 글은 서랍에서만 보여요',
    kind: 'article',
    tags: ['초안'],
    cover_url: null,
    status: 'draft',
    days: 1,
    content: '<p>임시저장한 글은 방문자에게 보이지 않고, 로그인한 나만 서랍에서 볼 수 있어요. 다 쓰면 발행하기를 누르세요.</p>',
  },
]

export function samplePosts() {
  const parser = new DOMParser()
  return posts.map(({ days, ...p }) => {
    const plain = (parser.parseFromString(p.content, 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim()
    const date = daysAgo(days)
    return {
      ...p,
      excerpt: plain.slice(0, 140) + (plain.length > 140 ? '…' : ''),
      plain_text: [p.title, p.subtitle, p.tags.join(' '), plain].join('\n'),
      created_at: date,
      updated_at: date,
      published_at: p.status === 'published' ? date : null,
    }
  })
}
