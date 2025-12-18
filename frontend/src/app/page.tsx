import ImageUpload from "@/components/ImageUpload";

export default function Home() {
  return (
    <div className="fade-in">
      <section className="hero" style={{ textAlign: 'center', padding: '60px 0' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '20px', lineHeight: 1.1 }}>
          Intelligent <span style={{ color: 'var(--accent-primary)' }}>Traffic </span>
          Enforcement
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 40px', fontSize: '1.1rem' }}>
          Automated violation detection using deep learning. Upload vehicle images to identify seatbelt non-compliance and read number plates instantly.
        </p>
      </section>

      <section className="main-content" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '40px', maxWidth: '800px', margin: '0 auto' }}>
        <div className="glass-card" style={{ padding: '40px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ margin: 0 }}>Upload Vehicle Image</h2>
            <a href="/history" style={{ color: 'var(--accent-primary)', textDecoration: 'none', fontSize: '0.9rem' }}>
              View History →
            </a>
          </div>
          <ImageUpload />
        </div>
      </section>

      <section className="features" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '30px',
        marginTop: '80px'
      }}>
        {[
          { title: "Seatbelt Detection", desc: "CNN-based classification to detect driver seatbelt compliance.", icon: "🛡️" },
          { title: "ANPR Ready", desc: "Automatic Number Plate Recognition with Tesseract OCR.", icon: "🚗" },
          { title: "Instant Notify", desc: "Automated alerts sent to vehicle owners upon violation.", icon: "📧" }
        ].map((feat, i) => (
          <div key={i} className="glass-card" style={{ padding: '30px', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '15px' }}>{feat.icon}</div>
            <h3 style={{ marginBottom: '10px' }}>{feat.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{feat.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
