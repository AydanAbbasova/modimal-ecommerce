import { images } from '../data/images'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import mission from './mission.json'
import Materials from './Materials'
import './sustainability.css'

const mobileView = window.matchMedia('(max-width: 760px)')

function Values({ mobile }) {
  return <section className="mission-values">
    <h2>{mission.title}</h2>
    {mission.values.map(({ title, body }) => mobile
      ? <details key={title} open={title === 'Transparency'}>
          <summary>{title}</summary>
          <p>{body}</p>
        </details>
      : <article key={title}><h3>{title}</h3><p>{body}</p></article>)}
  </section>
}

function PackagingMark({ size }) {
  return <span className={'tag-' + size} aria-hidden="true">
    modimal<img src="/ui/mark.svg" alt="" />
    <small>women clothing</small>
  </span>
}

function Topics() {
  return <section className="mission-topics">
    {mission.cards.map(({ id, title, image }) => {
      const card = <>
        <span className="topic-photo">
          <img loading="lazy" src={images.mission[image]} alt="" />
          {id === 'product-care' && <img className="care-label" src={images.mission[mission.care]} alt="" />}
          {id === 'packaging' && <><PackagingMark size="small" /><PackagingMark size="large" /></>}
        </span>
        <span className="topic-label">{title}</span>
      </>
      return id === 'materials'
        ? <Link key={id} to="/sustainability/materials">{card}</Link>
        : <article id={id} key={id}>{card}</article>
    })}
  </section>
}

function Mission({ mobile }) {
  return <>
    <div className="mission-banner">
      <img src={images.mission[mission.banner]} alt="" />
      <strong>{mission.slogan}</strong>
    </div>
    <section className="mission-intro"><h1>{mission.heading}</h1><p>{mission.intro}</p></section>
    <Values mobile={mobile} />
    <p>{mission.guide}</p>
    <Topics />
    <p>{mission.quote}</p>
    <section id="our-suppliers">
      <h2>{mission.people}</h2>
      <div className="people-grid">
        {mission.photos.map(src => <img loading="lazy" key={src} src={images.mission[src]} alt="" />)}
        <img className="award" src={images.mission[mission.award]} alt="" />
      </div>
      <span className="topic-label">{mission.suppliers}</span>
    </section>
    <p>{mission.closing}</p>
  </>
}

export default function Sustainability({ materials = false }) {
  const { hash, key } = useLocation()
  const [mobile, setMobile] = useState(mobileView.matches)
  useEffect(() => {
    const update = () => setMobile(mobileView.matches)
    mobileView.addEventListener('change', update)
    return () => mobileView.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    const target = document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [hash, key])

  return <div className="shell impact">
    <nav aria-label="Breadcrumb">
      <Link to="/">Home</Link> / <Link to="/sustainability">Sustainability</Link> /
      <span aria-current="page">{materials ? 'Materials' : 'Mission'}</span>
    </nav>
    {materials ? <Materials mobile={mobile} /> : <Mission mobile={mobile} />}
  </div>
}
