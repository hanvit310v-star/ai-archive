// ✏️ 사이트에 보이는 이름과 소개 문구는 여기서 바꾸면 돼요.
export const site = {
  name: 'AI Archive',
  tagline: 'AI를 읽고, 보고, 기록합니다.',
  description: 'AI에 관한 단상을 차곡차곡 모아 두는 개인 아카이브입니다.',
  author: 'AI Archive 기록자', // 내 이름이나 닉네임으로 바꿔 보세요
  about: [
    '이곳은 AI와 마주한 순간들의 흔적을 기록하는 공간입니다.',
    '곱씹어 정리한 생각들을 형식에 얽매이지 않고 모아 둡니다.',
    '기록이 쌓이면, 생각이 어디로 향하는지도 조금씩 보이리라 생각합니다.',
  ],
  contact: '', // 예: 'https://github.com/내아이디' — 비워 두면 표시되지 않아요
}

// 글의 형식(큰 분류)
export const KINDS = {
  article: '글',
  video: '영상',
  photo: '사진',
  link: '링크', // 기사·영상 주소를 짧은 메모와 함께 모아 두는 스크랩
}

// 로그인할 때 '@' 없이 아이디만 쓰면 뒤에 이 주소를 붙여요.
// 예: hanvit310 → hanvit310@ai-archive.local (메일이 실제로 가지 않는 내부용 주소)
export const LOGIN_DOMAIN = 'ai-archive.local'

// 직접 올리는 파일 크기 제한 (Supabase 무료 요금제 기준 50MB)
export const MAX_UPLOAD_MB = 50
