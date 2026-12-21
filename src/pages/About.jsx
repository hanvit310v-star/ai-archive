import { site } from '../config'
import { usePageTitle } from '../lib/usePageTitle'

export default function About() {
  usePageTitle('소개')
  return (
    <article className="article">
      <header className="article__head">
        <p className="eyebrow">About</p>
        <h1 className="article__title">{site.name}</h1>
        <p className="article__subtitle">{site.description}</p>
      </header>
      <div className="article__body prose">
        {site.about.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="about__sign">— {site.author}</p>
        {site.contact && (
          <p>
            <a href={site.contact} target="_blank" rel="noopener noreferrer">
              {site.contact}
            </a>
          </p>
        )}
      </div>
    </article>
  )
}
