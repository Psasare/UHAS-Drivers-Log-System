export const PORTAL_STYLES_CSS = `
.portal-page {
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow: hidden;
  background: linear-gradient(155deg, #f6fbf7 0%, #edf6ef 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: clamp(22px, 4vw, 48px) clamp(14px, 3vw, 28px);
  box-sizing: border-box;
}
.portal-orb-left {
  position: absolute;
  left: -9%;
  bottom: -24%;
  width: clamp(320px, 41vw, 570px);
  height: clamp(320px, 41vw, 570px);
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(2, 60, 20, 0.78) 0%, rgba(14, 116, 59, 0.56) 100%);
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
  background: rgba(243, 236, 24, 0.58);
  pointer-events: none;
  z-index: 0;
}
.portal-inner {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 840px;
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
  width: clamp(74px, 8vw, 92px);
  height: clamp(74px, 8vw, 92px);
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
  font-weight: 600;
  color: #0e743b;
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
  position: relative;
  overflow: hidden;
  appearance: none;
  -webkit-appearance: none;
  font-family: inherit;
  border: 1px solid rgba(14, 116, 59, 0.16);
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  min-height: 228px;
  padding: clamp(28px, 3.4vw, 38px) clamp(18px, 2.2vw, 24px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 12px 34px rgba(2, 60, 20, 0.08), 0 1px 2px rgba(2, 60, 20, 0.05);
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 260ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 260ms cubic-bezier(0.22, 1, 0.36, 1);
}
.portal-role-card:hover {
  transform: translateY(-6px);
  background: rgba(255, 255, 255, 0.97);
  border-color: #0e743b;
  box-shadow: 0 22px 44px rgba(2, 60, 20, 0.16);
}
.portal-role-card:active {
  transform: translateY(-2px) scale(0.99);
}
.portal-icon-circle {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #eef8f1;
  border: 1.5px solid rgba(14, 116, 59, 0.22);
  box-shadow: 0 8px 20px rgba(2, 60, 20, 0.1);
  color: #023c14;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
  transition: background-color 240ms cubic-bezier(0.22, 1, 0.36, 1),
    color 240ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 240ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1);
}
.portal-role-card:hover .portal-icon-circle {
  background: #023c14;
  border-color: #023c14;
  color: #f3ec18;
  transform: scale(1.06);
  box-shadow: 0 12px 24px rgba(2, 60, 20, 0.28);
}
.portal-role-title {
  display: block;
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #023c14;
  margin-bottom: 6px;
}
.portal-role-desc {
  display: block;
  font-size: 0.84rem;
  line-height: 1.48;
  color: #3f5748;
  max-width: 22ch;
}
.portal-foot-note {
  margin-top: 24px;
  text-align: center;
  font-size: 0.85rem;
}
.portal-foot-note a {
  color: #023c14;
  font-weight: 700;
  text-decoration: none;
}
.portal-foot-note a:hover {
  color: #0e743b;
  text-decoration: underline;
}

/* Minimal Role Sign-In Card */
.portal-simple-wrap {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 410px;
  margin: 0 auto;
  animation: portalCardIn 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.portal-simple-card {
  width: 100%;
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.98);
  padding: clamp(26px, 4vw, 34px);
  box-shadow: 0 20px 48px rgba(2, 60, 20, 0.11), 0 1px 2px rgba(2, 60, 20, 0.05);
  box-sizing: border-box;
}
.portal-back-link {
  appearance: none;
  -webkit-appearance: none;
  border: none;
  background: transparent;
  padding: 0;
  margin-bottom: 14px;
  font-family: inherit;
  font-size: 0.84rem;
  font-weight: 700;
  color: #0e743b;
  cursor: pointer;
  transition: color 160ms ease, transform 160ms ease;
}
.portal-back-link:hover {
  color: #023c14;
  transform: translateX(-2px);
}
.portal-simple-head {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  margin-bottom: 24px;
}
.portal-simple-crest {
  display: block;
  width: 54px;
  height: 54px;
  object-fit: contain;
  margin-bottom: 14px;
}
.portal-simple-head h1 {
  margin: 0 0 6px;
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #023c14;
}
.portal-simple-head p {
  margin: 0;
  font-size: 0.86rem;
  color: #4b6355;
}

.portal-auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.portal-field label {
  display: block;
  font-size: 0.82rem;
  font-weight: 700;
  color: #023c14;
  margin-bottom: 6px;
}
.portal-label-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.portal-forgot-link {
  font-size: 0.78rem;
  font-weight: 600;
  color: #0e743b;
  text-decoration: none;
}
.portal-forgot-link:hover {
  color: #023c14;
  text-decoration: underline;
}
.portal-field input {
  width: 100%;
  height: 46px;
  padding: 0 14px;
  border: 1.5px solid rgba(2, 60, 20, 0.16);
  border-radius: 12px;
  font-family: inherit;
  font-size: 0.93rem;
  color: #0b1a10;
  background: #ffffff;
  box-sizing: border-box;
  transition: border-color 180ms ease, box-shadow 180ms ease;
}
.portal-field input:focus {
  border-color: #0e743b;
  box-shadow: 0 0 0 4px rgba(14, 116, 59, 0.14);
  outline: none;
}
.portal-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.portal-toggle-pw {
  position: absolute;
  right: 10px;
  border: none;
  background: transparent;
  color: #0e743b;
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 4px 6px;
  cursor: pointer;
}
.portal-toggle-pw:hover {
  color: #023c14;
}
.portal-error-box {
  padding: 10px 12px;
  border-radius: 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 0.83rem;
  font-weight: 600;
  line-height: 1.42;
}
.portal-submit-btn {
  width: 100%;
  height: 48px;
  margin-top: 4px;
  border: none;
  border-radius: 12px;
  background: #023c14;
  color: #ffffff;
  font-family: inherit;
  font-size: 0.94rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(2, 60, 20, 0.2);
  transition: background-color 180ms ease, transform 140ms ease, box-shadow 180ms ease;
}
.portal-submit-btn:hover:not(:disabled) {
  background: #0e743b;
  box-shadow: 0 10px 22px rgba(2, 60, 20, 0.26);
}
.portal-submit-btn:active:not(:disabled) {
  transform: scale(0.985);
}
.portal-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* AuthShell single-card pages (reset-password / restricted sign-up) */
.portal-form-stage {
  width: 100%;
  max-width: 410px;
}
.portal-form-card {
  width: 100%;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.98);
  border-radius: 26px;
  padding: clamp(26px, 4vw, 34px);
  box-shadow: 0 18px 42px rgba(2, 60, 20, 0.11), 0 1px 2px rgba(2, 60, 20, 0.05);
  box-sizing: border-box;
}
.portal-form-card .field {
  margin-bottom: 15px;
}
.portal-form-card .field label {
  display: block;
  font-size: 0.82rem;
  font-weight: 700;
  color: #023c14;
  margin-bottom: 6px;
}
.portal-form-card .field input {
  width: 100%;
  height: 46px;
  padding: 0 14px;
  border: 1.5px solid rgba(2, 60, 20, 0.16);
  border-radius: 12px;
  font-size: 0.93rem;
  font-family: inherit;
  color: #0b1a10;
  background: #ffffff;
  box-sizing: border-box;
}
.portal-form-card .field input:focus {
  border-color: #0e743b;
  box-shadow: 0 0 0 4px rgba(14, 116, 59, 0.14);
  outline: none;
}
.portal-form-card .btn.btn-lg {
  width: 100%;
  height: 48px;
  border: none;
  border-radius: 12px;
  background: #023c14;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.94rem;
  cursor: pointer;
}
.portal-form-card .btn.btn-lg:hover:not(:disabled) {
  background: #0e743b;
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
  color: #023c14;
}

@keyframes portalCardIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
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
