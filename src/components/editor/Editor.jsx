import { useRef, useState } from 'react'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Youtube from '@tiptap/extension-youtube'
import { Placeholder } from '@tiptap/extensions'
import { Video } from './VideoNode'
import { MAX_UPLOAD_MB } from '../../config'

// 브런치처럼 쓰는 본문 편집기 (도구 막대 + 글 쓰는 영역)
export default function Editor({ content, onChange, onUpload }) {
  const imageInput = useRef(null)
  const videoInput = useRef(null)
  const [busy, setBusy] = useState('')

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer' } },
      }),
      Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
      Youtube.configure({ nocookie: true, width: 640, height: 360 }),
      Video,
      Placeholder.configure({ placeholder: '내용을 입력하세요. 사진·영상·유튜브는 위 도구 막대에서 넣을 수 있어요.' }),
    ],
    content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  })

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            h2: e.isActive('heading', { level: 2 }),
            h3: e.isActive('heading', { level: 3 }),
            bold: e.isActive('bold'),
            italic: e.isActive('italic'),
            strike: e.isActive('strike'),
            quote: e.isActive('blockquote'),
            bullet: e.isActive('bulletList'),
            ordered: e.isActive('orderedList'),
            link: e.isActive('link'),
            code: e.isActive('codeBlock'),
          }
        : {},
  })

  if (!editor) return null
  const chain = () => editor.chain().focus()

  async function handleFile(e, type) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      alert(`파일이 너무 커요. ${MAX_UPLOAD_MB}MB 이하만 올릴 수 있어요.\n긴 영상은 유튜브에 올린 뒤 'YouTube' 버튼으로 넣어 주세요.`)
      return
    }
    setBusy(type === 'image' ? '사진 올리는 중…' : '영상 올리는 중…')
    try {
      const url = await onUpload(file)
      if (type === 'image') chain().setImage({ src: url, alt: file.name }).run()
      else chain().setVideo({ src: url }).run()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusy('')
    }
  }

  function addLink() {
    if (state.link) {
      chain().unsetLink().run()
      return
    }
    const url = window.prompt('연결할 주소(URL)를 입력하세요', 'https://')
    if (url && url !== 'https://') chain().extendMarkRange('link').setLink({ href: url }).run()
  }

  function addYoutube() {
    const url = window.prompt('유튜브 영상 주소를 붙여 넣으세요\n예: https://www.youtube.com/watch?v=...')
    if (!url) return
    const ok = editor.commands.setYoutubeVideo({ src: url })
    if (!ok) alert('유튜브 주소를 인식하지 못했어요. 영상 페이지의 주소를 그대로 복사해 주세요.')
  }

  const B = ({ on, active, label, title }) => (
    <button type="button" className={active ? 'tool is-active' : 'tool'} onClick={on} title={title || label} disabled={!!busy}>
      {label}
    </button>
  )

  return (
    <div className="editor">
      <div className="toolbar" role="toolbar" aria-label="본문 꾸미기">
        <B label="제목" title="큰 소제목" active={state.h2} on={() => chain().toggleHeading({ level: 2 }).run()} />
        <B label="소제목" title="작은 소제목" active={state.h3} on={() => chain().toggleHeading({ level: 3 }).run()} />
        <span className="toolbar__sep" />
        <B label={<b>B</b>} title="굵게" active={state.bold} on={() => chain().toggleBold().run()} />
        <B label={<i>I</i>} title="기울임" active={state.italic} on={() => chain().toggleItalic().run()} />
        <B label={<s>S</s>} title="취소선" active={state.strike} on={() => chain().toggleStrike().run()} />
        <B label="링크" active={state.link} on={addLink} />
        <span className="toolbar__sep" />
        <B label="인용" active={state.quote} on={() => chain().toggleBlockquote().run()} />
        <B label="• 목록" title="글머리 목록" active={state.bullet} on={() => chain().toggleBulletList().run()} />
        <B label="1. 목록" title="번호 목록" active={state.ordered} on={() => chain().toggleOrderedList().run()} />
        <B label="코드" title="코드·프롬프트 블록" active={state.code} on={() => chain().toggleCodeBlock().run()} />
        <B label="구분선" on={() => chain().setHorizontalRule().run()} />
        <span className="toolbar__sep" />
        <B label="사진" title="사진 올리기" on={() => imageInput.current.click()} />
        <B label="영상" title={`영상 파일 올리기 (${MAX_UPLOAD_MB}MB 이하)`} on={() => videoInput.current.click()} />
        <B label="YouTube" title="유튜브 영상 넣기" on={addYoutube} />
        {busy && <span className="toolbar__busy">{busy}</span>}
      </div>
      <input ref={imageInput} type="file" accept="image/*" hidden onChange={(e) => handleFile(e, 'image')} />
      <input ref={videoInput} type="file" accept="video/*" hidden onChange={(e) => handleFile(e, 'video')} />
      <EditorContent editor={editor} className="prose prose--editor" />
    </div>
  )
}
