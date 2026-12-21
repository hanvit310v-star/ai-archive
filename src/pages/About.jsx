import { site } from '../config'
import { usePageTitle } from '../lib/usePageTitle'
import { useProfile } from '../lib/profile'
import Avatar from '../components/Avatar'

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
    </div>
  )
}
