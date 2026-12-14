import { images } from '../data/images'
export default function Follow() {
  return (
    <section className="shell follow">
      <h2>Follow Us @Modimal</h2>
      <div className="follow-grid">
        {[1, 2, 3, 4, 5].map(id => (
          <img loading="lazy" key={id} src={images.home['instagram-0' + id]} alt="" />
        ))}
      </div>
    </section>
  )
}
