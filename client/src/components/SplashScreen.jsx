import { useState } from 'react';

export default function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [failed, setFailed] = useState(false);

  if (!visible) return null;
  return (
    <div className="canteen-splash" role="status" aria-label="Loading Campus Canteen">
      {!failed ? (
        <video
          className="splash-video"
          src="/campus-canteen-intro.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={() => setVisible(false)}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="splash-video-fallback">
          <h1>CAMPUS CANTEEN</h1>
          <p>FRESH &amp; FLAVORFUL</p>
          <button type="button" onClick={() => setVisible(false)}>Enter canteen</button>
        </div>
      )}
    </div>
  );
}
