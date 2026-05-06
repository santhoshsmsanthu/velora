export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="blob gradient-cosmic" style={{ width: 500, height: 500, top: "-10%", left: "-10%" }} />
      <div className="blob gradient-aurora" style={{ width: 420, height: 420, bottom: "-15%", right: "-10%", animationDelay: "3s" }} />
      <div className="blob" style={{ width: 360, height: 360, top: "40%", left: "55%", background: "var(--accent)", animationDelay: "6s" }} />
    </div>
  );
}
