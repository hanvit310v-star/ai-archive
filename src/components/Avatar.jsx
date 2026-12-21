import { safeImg } from '../lib/posts'

// 동그란 프로필 사진. 사진이 없으면 이름 첫 글자를 보여 줘요.
// size: 'sm'(32px, 머리말) · 기본(44px, 글 화면) · 'lg'(96px, 프로필 화면)
export default function Avatar({ name = '', src = '', size }) {
  const url = safeImg(src)
  return (
    <span className={`avatar${size ? ` avatar--${size}` : ''}`} aria-hidden="true">
      {url ? <img src={url} alt="" /> : name.trim().charAt(0).toUpperCase()}
    </span>
  )
}
