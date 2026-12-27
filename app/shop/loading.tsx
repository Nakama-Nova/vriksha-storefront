export default function ShopLoading() {
  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 24 }}>
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-bar" />
        <div className="grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="product-card">
              <div className="skeleton skeleton-media" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line short" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
