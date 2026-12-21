import { createClient } from '@supabase/supabase-js'

// .env 파일(또는 GitHub 저장소 설정)에 넣은 Supabase 주소와 공개 키를 읽어요.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// 두 값이 없으면 '체험 모드'로 동작해요 (예시 글 + 이 브라우저에만 저장).
export const isDemo = !url || !key

export const supabase = isDemo ? null : createClient(url, key)
