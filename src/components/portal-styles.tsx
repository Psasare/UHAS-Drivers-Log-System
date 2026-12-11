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
  margin-top: 28px;
  text-align: center;
  font-size: 0.85rem;
  color: #3f5748;
}
.portal-foot-note a {
  color: #023c14;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Focused 3-Zone Role Sign-In Card */
.portal-focused-shell {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.portal-focused-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.portal-back-btn {
  appearance: none;
  -webkit-appearance: none;
  border: 1px solid rgba(14, 116, 59, 0.18);
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  padding: 8px 14px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  color: #023c14;
  cursor: pointer;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(2, 60, 20, 0.06);
  transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease, transform 180ms ease;
}
.portal-back-btn:hover {
  background: #023c14;
  border-color: #023c14;
  color: #f3ec18;
  transform: translateX(-2px);
}
.portal-mini-switcher {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(14, 116, 59, 0.16);
  box-shadow: 0 4px 12px rgba(2, 60, 20, 0.06);
}
.portal-mini-tab {
  appearance: none;
  -webkit-appearance: none;
  border: none;
  background: transparent;
  padding: 6px 11px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 0.76rem;
  font-weight: 700;
  color: #355240;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 180ms ease, color 180ms ease;
}
.portal-mini-tab:hover {
  color: #023c14;
}
.portal-mini-tab-active {
  background: #023c14;
  color: #ffffff;
}
.portal-mini-tab-active:hover {
  color: #ffffff;
}

.portal-focused-card {
  width: 100%;
  border-radius: 28px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.98);
  box-shadow: 0 22px 54px rgba(2, 60, 20, 0.12), 0 1px 3px rgba(2, 60, 20, 0.06);
  animation: portalCardIn 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.portal-focused-header {
  padding: clamp(24px, 3.8vw, 32px) clamp(22px, 3.8vw, 34px) 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  border-bottom: 1px solid rgba(2, 60, 20, 0.08);
  background: linear-gradient(180deg, rgba(238, 248, 241, 0.55) 0%, rgba(255, 255, 255, 0) 100%);
}
.portal-uni-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px 5px 7px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid rgba(2, 60, 20, 0.1);
  box-shadow: 0 2px 8px rgba(2, 60, 20, 0.05);
  text-decoration: none;
  font-size: 0.74rem;
  font-weight: 700;
  color: #023c14;
  margin-bottom: 18px;
}
.portal-uni-pill-crest {
  width: 22px;
  height: 22px;
  object-fit: contain;
  display: block;
}
.portal-medallion {
  width: 60px;
  height: 60px;
  border-radius: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  box-shadow: 0 10px 24px rgba(2, 60, 20, 0.14);
}
.portal-medallion-driver {
  background: linear-gradient(135deg, #0e743b 0%, #0a5c2e 100%);
  color: #ffffff;
}
.portal-medallion-oversight {
  background: linear-gradient(135deg, #023c14 0%, #0e743b 100%);
  color: #9be6a1;
}
.portal-medallion-admin {
  background: linear-gradient(135deg, #02280e 0%, #023c14 100%);
  color: #f3ec18;
  border: 1.5px solid rgba(243, 236, 24, 0.45);
}
.portal-focused-title {
  margin: 0 0 6px;
  font-size: clamp(1.35rem, 2.5vw, 1.62rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.16;
  color: #023c14;
}
.portal-focused-sub {
  margin: 0 0 16px;
  font-size: 0.86rem;
  line-height: 1.5;
  color: #466050;
  max-width: 36ch;
}
.portal-scope-chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}
.portal-scope-chip {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: #eef8f1;
  border: 1px solid rgba(14, 116, 59, 0.16);
  color: #023c14;
}

.portal-focused-body {
  padding: clamp(22px, 3.6vw, 30px) clamp(22px, 3.8vw, 34px);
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
  font-weight: 700;
  color: #0e743b;
  text-decoration: none;
}
.portal-forgot-link:hover {
  color: #023c14;
  text-decoration: underline;
}
.portal-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.portal-input-icon {
  position: absolute;
  left: 14px;
  color: #4b6355;
  display: inline-flex;
  align-items: center;
  pointer-events: none;
}
.portal-input-wrap input {
  width: 100%;
  height: 48px;
  padding: 0 14px 0 42px;
  border: 1.5px solid rgba(2, 60, 20, 0.16);
  border-radius: 13px;
  font-family: inherit;
  font-size: 0.93rem;
  color: #0b1a10;
  background: #fbfdfb;
  box-sizing: border-box;
  transition: border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease;
}
.portal-input-wrap input:focus {
  background: #ffffff;
  border-color: #0e743b;
  box-shadow: 0 0 0 4px rgba(14, 116, 59, 0.15);
  outline: none;
}
.portal-toggle-pw {
  position: absolute;
  right: 10px;
  border: none;
  background: #eef8f1;
  color: #023c14;
  font-family: inherit;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 5px 10px;
  border-radius: 8px;
  cursor: pointer;
}
.portal-toggle-pw:hover {
  background: #dcf3e3;
}
.portal-error-box {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 11px 13px;
  border-radius: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 0.83rem;
  font-weight: 600;
  line-height: 1.44;
}
.portal-error-box svg {
  flex-shrink: 0;
  margin-top: 2px;
}
.portal-submit-btn {
  width: 100%;
  min-height: 50px;
  margin-top: 4px;
  padding: 12px 18px;
  border: none;
  border-radius: 13px;
  background: linear-gradient(135deg, #023c14 0%, #0e743b 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(2, 60, 20, 0.22);
  transition: transform 140ms ease, box-shadow 200ms ease, filter 200ms ease;
}
.portal-submit-btn:hover:not(:disabled) {
  filter: brightness(1.06);
  box-shadow: 0 12px 28px rgba(2, 60, 20, 0.3);
}
.portal-submit-btn:active:not(:disabled) {
  transform: scale(0.985);
}
.portal-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.portal-submit-arrow {
  display: inline-block;
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}
.portal-submit-btn:hover:not(:disabled) .portal-submit-arrow {
  transform: translateX(4px);
}

.portal-focused-footer {
  padding: 15px clamp(22px, 3.8vw, 34px);
  background: #f4f9f5;
  border-top: 1px solid rgba(2, 60, 20, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
}
.portal-footer-notice {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.78rem;
  font-weight: 500;
  color: #466050;
}
.portal-footer-notice svg {
  color: #0e743b;
  flex-shrink: 0;
}
.portal-home-link {
  font-size: 0.8rem;
  font-weight: 700;
  color: #023c14;
  text-decoration: none;
}
.portal-home-link:hover {
  color: #0e743b;
  text-decoration: underline;
}

/* AuthShell single-card pages (reset-password / restricted sign-up) */
.portal-form-stage {
  width: 100%;
  max-width: 440px;
}
.portal-form-card {
  position: relative;
  overflow: hidden;
  width: 100%;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(14, 116, 59, 0.18);
  border-radius: 26px;
  padding: clamp(26px, 4vw, 36px);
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
  padding: 12px 14px;
  border: 1.5px solid rgba(2, 60, 20, 0.18);
  border-radius: 12px;
  font-size: 0.94rem;
  font-family: inherit;
  color: #0b1a10;
  background: #ffffff;
  box-sizing: border-box;
  transition: border-color 180ms ease, box-shadow 180ms ease;
}
.portal-form-card .field input:focus {
  border-color: #0e743b;
  box-shadow: 0 0 0 4px rgba(14, 116, 59, 0.16);
  outline: none;
}
.portal-form-card .btn.btn-lg {
  width: 100%;
  min-height: 50px;
  border: none;
  border-radius: 13px;
  background: linear-gradient(135deg, #023c14 0%, #0e743b 100%);
  color: #ffffff;
  font-weight: 700;
  font-size: 0.96rem;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(2, 60, 20, 0.22);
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
  font-size: 1.38rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #023c14;
}

@keyframes portalCardIn {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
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

@media (max-width: 480px) {
  .portal-focused-nav {
    flex-direction: column;
    align-items: stretch;
  }
  .portal-back-btn {
    align-self: flex-start;
  }
  .portal-mini-switcher {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }
  .portal-mini-tab {
    text-align: center;
    padding: 7px 4px;
    font-size: 0.72rem;
  }
}
`;

export function PortalStyles() {
  return <style dangerouslySetInnerHTML={{ __html: PORTAL_STYLES_CSS }} />;
}
