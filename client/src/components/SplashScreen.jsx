import { useEffect, useState } from 'react';

export default function SplashScreen() {
  const [visible, setVisible] = useState(() => !sessionStorage.getItem('canteen-intro-seen'));

  useEffect(() => {
    if (!visible) return undefined;
    const startedAt = Date.now();
    const finish = () => {
      const remaining = Math.max(0, 4800 - (Date.now() - startedAt));
      window.setTimeout(() => {
        sessionStorage.setItem('canteen-intro-seen', '1');
        setVisible(false);
      }, remaining);
    };
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });
    return () => window.removeEventListener('load', finish);
  }, [visible]);

  if (!visible) return null;
  return (
    <div className="canteen-splash" role="status" aria-label="Loading Campus Canteen">
      <div className="splash-glow" />
      <div className="splash-orbit splash-orbit-one" />
      <div className="splash-orbit splash-orbit-two" />
      <div className="splash-food" aria-hidden="true">🍛</div>
      <div className="splash-sparks" aria-hidden="true">✦　✧　✦　✧　✦</div>
      <h1>CAMPUS<br />CANTEEN</h1>
      <p>FRESH &amp; FLAVORFUL</p>
      <div className="splash-progress"><span /></div>
    </div>
  );
}
