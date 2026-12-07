const steps = [
  { title: 'سجّل معنا', text: 'عبّي نموذج "كن جزءاً منا" وبنتواصل معك.' },
  { title: 'منجهّز المنيو', text: 'منضيف شعارك وأصنافك وصورها بالشكل اللي بناسبك.' },
  { title: 'زبونك بمسح', text: 'رمز QR على الطاولة، والمنيو بتطلع على جواله فوراً.' },
]

function Intro({ restaurantsCount, marketsCount, onJoin }) {
  return (
    <div className="intro">
      <section className="hero">
        <span className="label">منيو رقمي للمشاريع الصغيرة</span>
        <h1>منيوك بمسحة وحدة</h1>
        <p>
          كوينو بتحوّل منيو مطعمك أو سوقك لصفحة رقمية مع رمز QR. بدون طباعة،
          وبتقدر تعدّل الأسعار والأصناف بأي وقت.
        </p>
        <button onClick={onJoin}>كن جزءاً منا</button>
      </section>

      <section className="stats">
        <div className="stat">
          <span className="stat-number">{restaurantsCount}</span>
          <span className="stat-label">مطعم</span>
        </div>
        <div className="stat">
          <span className="stat-number">{marketsCount}</span>
          <span className="stat-label">سوق</span>
        </div>
      </section>

      <section className="steps">
        {steps.map((step, index) => (
          <div className="step" key={step.title}>
            <span className="step-number">0{index + 1}</span>
            <h2>{step.title}</h2>
            <p>{step.text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}

export default Intro
