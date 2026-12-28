"use client";

export function IntroLoader({ progress }: { progress: number }) {
  return (
    <div className="intro-loader" role="status" aria-label="Loading cinematic introduction">
      <div className="intro-loader__mark">KAHAVA</div>
      <p>COFFEE HOUSE</p>
      <div className="intro-loader__track">
        <span style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
