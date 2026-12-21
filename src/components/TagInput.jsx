import { useState } from 'react'

// 태그 입력: 쓰고 Enter(또는 쉼표)를 누르면 태그가 추가돼요
export default function TagInput({ tags, onChange, max = 10 }) {
  const [text, setText] = useState('')

  function add(raw) {
    const t = raw.replace(/^#/, '').replace(/,/g, '').trim()
    if (!t || tags.includes(t) || tags.length >= max) return
    onChange([...tags, t])
  }

  function onKeyDown(e) {
    if (e.nativeEvent.isComposing) return // 한글 조합 중에는 무시
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add(text)
      setText('')
    } else if (e.key === 'Backspace' && !text && tags.length) {
      onChange(tags.slice(0, -1))
    }
  }

  return (
    <div className="tag-input">
      {tags.map((t) => (
        <span key={t} className="chip">
          #{t}
          <button type="button" aria-label={`${t} 태그 지우기`} onClick={() => onChange(tags.filter((x) => x !== t))}>
            ×
          </button>
        </span>
      ))}
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => {
          add(text)
          setText('')
        }}
        placeholder={tags.length ? '' : '태그 입력 후 Enter (예: 생성형AI)'}
      />
    </div>
  )
}
