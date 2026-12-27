export default function ProductLoading() {
  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 24 }}>
        <div className="skeleton skeleton-line short" />
        <div className="pd">
          <div className="skeleton skeleton-media" style={{ aspectRatio: "4 / 3" }} />
          <div className="stack" style={{ gap: 14 }}>
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-bar" style={{ height: 140 }} />
          </div>
        </div>
      </div>
    </section>
  );
}
