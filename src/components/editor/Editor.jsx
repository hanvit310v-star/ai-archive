import { useRef, useState } from 'react'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Youtube from '@tiptap/extension-youtube'
import { Placeholder } from '@tiptap/extensions'
import { Video } from './VideoNode'
import { MAX_UPLOAD_MB } from '../../config'
import { icons } from './icons'

// 단축키 표기: 맥은 ⌘, 윈도우는 Ctrl
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
const key = (k) => k.replace('Mod', isMac ? '⌘' : 'Ctrl').replace('Shift', isMac ? '⇧' : 'Shift').replace('Alt', isMac ? '⌥' : 'Alt').replace(/\+/g, isMac ? '' : '+')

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
    // 저장된 글을 다시 열 때 띄어쓰기 여러 칸이 한 칸으로 줄지 않게
    parseOptions: { preserveWhitespace: true },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      // 클립보드에 사진이 있으면 올려서 커서 위치에 넣는다 (글자만 있으면 기본 동작)
      handlePaste: (_view, event) => {
        const item = [...(event.clipboardData?.items || [])].find((i) => i.kind === 'file' && i.type.startsWith('image/'))
        const file = item?.getAsFile()
        if (!file) return false
        pasteImageRef.current(file)
        return true
      },
    },
  })

  // 붙여넣은 사진 올리기 (항상 최신 onUpload를 쓰도록 ref에 보관)
  const pasteImageRef = useRef(() => {})
  pasteImageRef.current = async (file) => {
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
      alert(`파일이 너무 커요. ${MAX_UPLOAD_MB}MB 이하만 올릴 수 있어요.`)
      return
    }
    setBusy('사진 올리는 중…')
    try {
      const url = await onUpload(file)
      editor.chain().focus().setImage({ src: url, alt: file.name }).run()
    } catch (err) {
      alert(err.message)
    } finally {
      setBusy('')
    }
  }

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

  // 아이콘 버튼 하나. 마우스를 올리거나 키보드로 고르면 이름·단축키 말풍선이 떠요.
  const T = ({ icon, name, shortcut, on, active }) => (
    <button
      type="button"
      className={active ? 'tool is-active' : 'tool'}
      onClick={on}
      disabled={!!busy}
      aria-label={name}
      aria-pressed={active === undefined ? undefined : !!active}
      data-tip={shortcut ? `${name}  ${key(shortcut)}` : name}
    >
      {icon}
    </button>
  )

  return (
    <div className="editor">
      <div className="toolbar" role="toolbar" aria-label="본문 꾸미기">
        <div className="toolbar__group" aria-label="제목">
          <T icon={icons.h2} name="큰 소제목" shortcut="Mod+Alt+2" active={state.h2} on={() => chain().toggleHeading({ level: 2 }).run()} />
          <T icon={icons.h3} name="작은 소제목" shortcut="Mod+Alt+3" active={state.h3} on={() => chain().toggleHeading({ level: 3 }).run()} />
        </div>
        <span className="toolbar__sep" />
        <div className="toolbar__group" aria-label="글자">
          <T icon={icons.bold} name="굵게" shortcut="Mod+B" active={state.bold} on={() => chain().toggleBold().run()} />
          <T icon={icons.italic} name="기울임" shortcut="Mod+I" active={state.italic} on={() => chain().toggleItalic().run()} />
          <T icon={icons.strike} name="취소선" shortcut="Mod+Shift+S" active={state.strike} on={() => chain().toggleStrike().run()} />
          <T icon={icons.link} name={state.link ? '링크 해제' : '링크'} active={state.link} on={addLink} />
        </div>
        <span className="toolbar__sep" />
        <div className="toolbar__group" aria-label="문단">
          <T icon={icons.quote} name="인용" shortcut="Mod+Shift+B" active={state.quote} on={() => chain().toggleBlockquote().run()} />
          <T icon={icons.bullet} name="글머리 목록" shortcut="Mod+Shift+8" active={state.bullet} on={() => chain().toggleBulletList().run()} />
          <T icon={icons.ordered} name="번호 목록" shortcut="Mod+Shift+7" active={state.ordered} on={() => chain().toggleOrderedList().run()} />
          <T icon={icons.code} name="코드·프롬프트 블록" shortcut="Mod+Alt+C" active={state.code} on={() => chain().toggleCodeBlock().run()} />
          <T icon={icons.divider} name="구분선" on={() => chain().setHorizontalRule().run()} />
        </div>
        <span className="toolbar__sep" />
        <div className="toolbar__group" aria-label="넣기">
          <T icon={icons.image} name="사진 올리기" on={() => imageInput.current.click()} />
          <T icon={icons.video} name={`영상 파일 올리기 (${MAX_UPLOAD_MB}MB 이하)`} on={() => videoInput.current.click()} />
          <T icon={icons.youtube} name="유튜브 영상 넣기" on={addYoutube} />
        </div>
        {busy && <span className="toolbar__busy" role="status">{busy}</span>}
      </div>
      <input ref={imageInput} type="file" accept="image/*" hidden onChange={(e) => handleFile(e, 'image')} />
      <input ref={videoInput} type="file" accept="video/*" hidden onChange={(e) => handleFile(e, 'video')} />
      <EditorContent editor={editor} className="prose prose--editor" />
    </div>
  )
}
