import { Link } from 'react-router'
import { site } from '../config'
import { usePageTitle } from '../lib/usePageTitle'
import { reveal } from '../lib/motion'
import { useProfile } from '../lib/profile'
import Avatar from '../components/Avatar'

// 이 아카이브의 기록 원칙 (✏️ 자유롭게 바꿔 보세요)
const RULES = [
  ['01', '형식은 단순하게', '글·영상·사진·링크 네 가지로만 나누고, 주제는 태그로 자유롭게.'],
  ['02', '이어지는 건 시리즈로', '같은 주제를 여러 번 쓰면 시리즈 이름을 붙여 순서대로 묶어요.'],
  ['03', '좋은 자료는 링크로', '읽은 기사·영상은 주소와 한 줄 메모만이라도 남겨 둬요.'],
]

export default function About() {
  usePageTitle('소개')
  const profile = useProfile()
  return (
    <div className="container">
      <section className="list-head">
        <div>
          <p className="label">About</p>
          <h1 className="list-head__title">{site.name}</h1>
        </div>
      </section>
      <div className="about">
        <p className="about__lead">{site.description}</p>
        <div className="about__body">
          {site.about.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <p className="about__sign">
            <Avatar name={profile.name} src={profile.avatar} />
            <span>— {profile.name}</span>
          </p>
          {site.contact && (
            <p>
              <a href={site.contact} target="_blank" rel="noopener noreferrer">
                {site.contact}
              </a>
            </p>
          )}
        </div>
      </div>
      <section className="about__rules">
        <div className="section-head" style={{ paddingTop: 0 }}>
          <h2 className="section-head__title">How I Archive</h2>
          <Link to="/">기록 보러 가기</Link>
        </div>
        <ol className="rules" style={{ borderTop: 0 }}>
          {RULES.map(([n, t, d], i) => (
            <li key={n} className="reveal" ref={reveal} style={{ '--d': `${i * 90}ms` }}>
              <b>{n}</b>
              <strong>{t}</strong>
              <span>{d}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
