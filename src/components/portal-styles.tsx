export const PORTAL_STYLES_CSS = `
.portal-page {
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow: hidden;
  background: #f7faf8;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: clamp(28px, 4.5vw, 56px) clamp(16px, 3vw, 28px);
  box-sizing: border-box;
}
.portal-orb-left {
  position: absolute;
  left: -9%;
  bottom: -24%;
  width: clamp(320px, 41vw, 570px);
  height: clamp(320px, 41vw, 570px);
  border-radius: 50%;
  background: rgba(2, 60, 20, 0.26);
  pointer-events: none;
  z-index: 0;
}
.portal-orb-right {
  position: absolute;
  right: -7%;
  top: -20%;
  width: clamp(270px, 34vw, 470px);
  height: clamp(270px, 34vw, 470px);
  border-radius: 50%;
  background: rgba(212, 177, 6, 0.24);
  pointer-events: none;
  z-index: 0;
}
.portal-inner {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.portal-institution {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: clamp(26px, 3.8vw, 38px);
}
.portal-crest-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
.portal-crest-link:hover {
  transform: scale(1.04);
}
.portal-crest-img {
  display: block;
  width: clamp(72px, 8vw, 90px);
  height: clamp(72px, 8vw, 90px);
  object-fit: contain;
}
.portal-univ-title {
  margin: 0 0 8px;
  font-size: clamp(1.5rem, 3.3vw, 2.5rem);
  font-weight: 800;
  letter-spacing: -0.036em;
  line-height: 1.12;
  text-wrap: balance;
  color: #023c14;
}
.portal-univ-sub {
  margin: 0;
  font-size: clamp(0.9rem, 1.25vw, 1rem);
  font-weight: 500;
  color: #516659;
}
.portal-chooser-stage {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.portal-card-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(16px, 2.2vw, 22px);
}
.portal-role-card {
  appearance: none;
  -webkit-appearance: none;
  font-family: inherit;
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  min-height: 224px;
  padding: clamp(28px, 3.4vw, 38px) clamp(18px, 2.2vw, 24px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 12px 34px rgba(2, 40, 14, 0.06), 0 1px 2px rgba(2, 40, 14, 0.04);
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 260ms cubic-bezier(0.22, 1, 0.36, 1);
}
.portal-role-card:hover {
  transform: translateY(-6px);
  background: rgba(255, 255, 255, 0.96);
  border-color: rgba(14, 116, 59, 0.3);
  box-shadow: 0 22px 44px rgba(2, 40, 14, 0.12);
}
.portal-role-card:active {
  transform: translateY(-2px) scale(0.99);
}
.portal-icon-circle {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: #ffffff;
  border: 1px solid rgba(2, 60, 20, 0.06);
  box-shadow: 0 8px 22px rgba(2, 40, 14, 0.09);
  color: #023c14;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
  transition: background-color 240ms cubic-bezier(0.22, 1, 0.36, 1),
    color 240ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
.portal-icon-circle-sm {
  width: 52px;
  height: 52px;
  margin-bottom: 12px;
}
.portal-role-card:hover .portal-icon-circle {
  background: #023c14;
  color: #f3ec18;
  transform: scale(1.06);
  box-shadow: 0 12px 24px rgba(2, 60, 20, 0.22);
}
.portal-role-title {
  display: block;
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #0b1a10;
  margin-bottom: 6px;
}
.portal-role-desc {
  display: block;
  font-size: 0.84rem;
  line-height: 1.48;
  color: #516659;
  max-width: 22ch;
}
.portal-foot-note {
  margin-top: 28px;
  text-align: center;
  font-size: 0.85rem;
  color: #516659;
}
.portal-form-stage {
  width: 100%;
  max-width: 430px;
}
.portal-form-card {
  width: 100%;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.96);
  border-radius: 26px;
  padding: clamp(24px, 4vw, 34px);
  box-shadow: 0 16px 40px rgba(2, 40, 14, 0.08), 0 1px 2px rgba(2, 40, 14, 0.04);
  box-sizing: border-box;
}
.portal-back-btn {
  appearance: none;
  -webkit-appearance: none;
  border: none;
  background: transparent;
  padding: 0;
  margin-bottom: 16px;
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 600;
  color: #0e743b;
  cursor: pointer;
  transition: color 180ms ease, transform 180ms ease;
}
.portal-back-btn:hover {
  color: #023c14;
  transform: translateX(-2px);
}
.portal-form-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 20px;
}
.portal-form-header h2 {
  margin: 0 0 6px;
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #0b1a10;
}
.portal-form-header p {
  margin: 0;
  font-size: 0.86rem;
  color: #516659;
  max-width: 34ch;
}
@media (max-width: 780px) {
  .portal-card-grid {
    grid-template-columns: 1fr;
    max-width: 400px;
  }
  .portal-role-card {
    min-height: 176px;
    padding: 26px 22px;
  }
  .portal-orb-left {
    left: -26%;
    bottom: -18%;
  }
  .portal-orb-right {
    right: -24%;
    top: -16%;
  }
}
`;

export function PortalStyles() {
  return <style dangerouslySetInnerHTML={{ __html: PORTAL_STYLES_CSS }} />;
}
