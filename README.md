# AI Archive

AI에 관한 글·영상·사진을 브런치처럼 차분하게 기록하는 개인 아카이브 웹사이트입니다.

- 🌐 사이트 주소: https://hanvit310v-star.github.io/ai-archive/
- 📋 기획서: [PLAN.md](PLAN.md)

## 주요 기능
- 형식(글/영상/사진) + 자유 태그로 분류
- 사이트 안에서 바로 글쓰기: 커버 사진, 소제목, 인용, 목록, 코드 블록, 사진·영상 파일, 유튜브 삽입
- 임시저장(서랍)과 발행
- 제목·본문·태그 검색
- 휴대폰 화면 대응

## 지금 상태: Supabase 연결 완료
- Supabase 프로젝트 `ai-archive` (지역: 서울)에 글·사진·영상이 저장돼요.
- 회원가입은 꺼져 있고, 등록된 관리자 계정만 글을 쓸 수 있어요.
- 사이트 맨 아래 **관리자 로그인** → 로그인 → 오른쪽 위 **글쓰기**

> 아래 안내는 처음 연결하던 과정의 기록이에요. 새 Supabase 프로젝트로 옮길 때 다시 참고하세요.
> Supabase 연결 정보가 없으면 사이트는 예시 글이 보이는 **체험 모드**로 동작해요.

---

## Supabase 연결하기 (한 번만 하면 돼요)

### 1. 가입하고 프로젝트 만들기
1. https://supabase.com 에 접속해 **Start your project** → GitHub 계정 등으로 가입합니다.
2. **New project**를 누르고 이름(예: `ai-archive`), 데이터베이스 비밀번호(따로 잘 보관), 지역은 **Northeast Asia (Seoul)** 을 고른 뒤 만듭니다.
3. 1~2분 기다리면 프로젝트가 준비됩니다.

### 2. 표와 파일 보관함 만들기
1. 왼쪽 메뉴 **SQL Editor** → **New query**
2. 이 저장소의 [`supabase/schema.sql`](supabase/schema.sql) 내용을 통째로 붙여 넣고 **Run**
3. 아래쪽에 `Success`가 보이면 성공

### 3. 로그인 계정 만들기 (나만 글쓰기)
1. 왼쪽 메뉴 **Authentication** → **Sign In / Providers**(또는 **Settings**)에서 **Allow new users to sign up** 을 **끕니다**. (다른 사람이 가입해서 글을 쓰지 못하게)
2. **Authentication** → **Users** → **Add user** → **Create new user**
3. 내 이메일과 비밀번호를 넣고 **Auto Confirm User** 를 켠 채로 만듭니다.

### 4. 사이트에 연결 정보 넣기
1. 왼쪽 아래 **Project Settings** → **API** (또는 **Data API / API Keys**)
2. **Project URL** 과 **anon public**(또는 **publishable**) 키를 확인합니다.
   - ⚠️ `service_role` / `secret` 키는 **절대** 어디에도 넣지 마세요. anon 키는 원래 공개용이라 사이트에 들어가도 괜찮아요(권한은 2단계의 규칙이 지켜 줘요).
3. GitHub 저장소 → **Settings** → **Secrets and variables** → **Actions** → **Variables** 탭 → **New repository variable**
   - `VITE_SUPABASE_URL` = Project URL
   - `VITE_SUPABASE_ANON_KEY` = anon 키
4. 저장소 **Actions** 탭 → **Deploy to GitHub Pages** → **Run workflow** 를 누르면 1~2분 뒤 사이트에 반영됩니다.
5. 사이트 맨 아래 **관리자 로그인** → 3단계에서 만든 이메일·비밀번호로 로그인 → 오른쪽 위 **글쓰기**

---

## 직접 바꿔 볼 수 있는 곳
| 바꾸고 싶은 것 | 파일 |
|---|---|
| 사이트 이름, 소개 문구, 작성자 이름 | `src/config.js` |
| 색상, 글꼴, 글 폭 | `src/styles.css` 맨 위 `:root` |
| 예시 글 (체험 모드) | `src/lib/sampleData.js` |
| 저장소 이름을 바꿨다면 | `vite.config.js`의 `base` |

## 내 컴퓨터에서 실행하기
```bash
npm install
npm run dev
```
브라우저에서 http://localhost:5173/ai-archive/ 를 엽니다.
내 컴퓨터에서도 Supabase에 연결하려면 `.env.example`을 복사해 `.env`로 이름을 바꾸고 값을 채우세요.

## 사용한 기술
React · Vite · Tiptap(편집기) · Supabase(데이터베이스·파일·로그인) · GitHub Pages
