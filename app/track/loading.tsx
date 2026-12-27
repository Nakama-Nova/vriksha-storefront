export default function TrackLoading() {
  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 20, maxWidth: 680 }}>
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-bar" style={{ height: 180 }} />
      </div>
    </section>
  );
}
