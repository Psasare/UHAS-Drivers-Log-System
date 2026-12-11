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
  padding: clamp(24px, 4vw, 48px) clamp(14px, 3vw, 28px);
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

/* Structured Role Sign-In View */
.portal-signin-wrap {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 880px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.portal-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 16px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(14, 116, 59, 0.14);
  box-shadow: 0 6px 20px rgba(2, 60, 20, 0.06);
}
.portal-topbar-brand {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: #023c14;
}
.portal-topbar-crest {
  width: 40px;
  height: 40px;
  object-fit: contain;
  display: block;
  flex-shrink: 0;
}
.portal-topbar-name {
  font-size: 0.94rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: #023c14;
}
.portal-topbar-sub {
  font-size: 0.76rem;
  font-weight: 500;
  color: #4b6355;
  line-height: 1.25;
}
.portal-back-btn {
  appearance: none;
  -webkit-appearance: none;
  border: 1px solid rgba(14, 116, 59, 0.2);
  background: #eef8f1;
  padding: 8px 14px;
  border-radius: 999px;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 700;
  color: #023c14;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease, transform 180ms ease;
}
.portal-back-btn:hover {
  background: #023c14;
  border-color: #023c14;
  color: #f3ec18;
  transform: translateX(-2px);
}

.portal-split-card {
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  border-radius: 26px;
  overflow: hidden;
  background: #ffffff;
  border: 1px solid rgba(14, 116, 59, 0.16);
  box-shadow: 0 22px 54px rgba(2, 60, 20, 0.14);
}

.portal-split-aside {
  background:
    radial-gradient(360px 260px at 92% 4%, rgba(155, 230, 161, 0.22), transparent 65%),
    radial-gradient(280px 220px at 8% 96%, rgba(243, 236, 24, 0.16), transparent 65%),
    linear-gradient(160deg, #02280e 0%, #023c14 55%, #064d1d 100%);
  color: #ffffff;
  padding: clamp(26px, 3.6vw, 38px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
}
.portal-aside-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 22px;
}
.portal-aside-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.11);
  border: 1px solid rgba(243, 236, 24, 0.35);
  color: #f3ec18;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.portal-aside-badge {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(155, 230, 161, 0.16);
  border: 1px solid rgba(155, 230, 161, 0.3);
  color: #9be6a1;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.portal-aside-title {
  margin: 0 0 10px;
  font-size: clamp(1.45rem, 2.4vw, 1.85rem);
  font-weight: 800;
  letter-spacing: -0.032em;
  line-height: 1.15;
  color: #ffffff;
}
.portal-aside-summary {
  margin: 0 0 22px;
  font-size: 0.88rem;
  line-height: 1.6;
  color: rgba(238, 248, 241, 0.82);
}
.portal-aside-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 12px;
}
.portal-aside-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.84rem;
  line-height: 1.48;
  color: rgba(255, 255, 255, 0.92);
}
.portal-check-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(243, 236, 24, 0.18);
  color: #f3ec18;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}
.portal-aside-footer {
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 0.76rem;
  font-weight: 500;
  color: rgba(238, 248, 241, 0.68);
}

.portal-split-form {
  background: #ffffff;
  padding: clamp(26px, 3.6vw, 38px);
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.portal-role-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 4px;
  margin-bottom: 22px;
  border-radius: 13px;
  background: #eef8f1;
  border: 1px solid rgba(14, 116, 59, 0.14);
}
.portal-role-tab {
  appearance: none;
  -webkit-appearance: none;
  border: none;
  background: transparent;
  padding: 8px 6px;
  border-radius: 9px;
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 700;
  color: #284634;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 180ms ease, color 180ms ease, box-shadow 180ms ease;
}
.portal-role-tab:hover {
  color: #023c14;
}
.portal-role-tab-active {
  background: #023c14;
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(2, 60, 20, 0.22);
}
.portal-role-tab-active:hover {
  color: #ffffff;
}
.portal-form-intro {
  margin-bottom: 20px;
}
.portal-form-intro h2 {
  margin: 0 0 4px;
  font-size: 1.32rem;
  font-weight: 800;
  letter-spacing: -0.028em;
  color: #023c14;
}
.portal-form-intro p {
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
  left: 13px;
  color: #4b6355;
  display: inline-flex;
  align-items: center;
  pointer-events: none;
}
.portal-input-wrap input {
  width: 100%;
  padding: 12px 14px 12px 40px;
  border: 1.5px solid rgba(2, 60, 20, 0.18);
  border-radius: 12px;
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
  padding: 5px 9px;
  border-radius: 7px;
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
  font-size: 0.84rem;
  font-weight: 600;
  line-height: 1.42;
}
.portal-error-box svg {
  flex-shrink: 0;
  margin-top: 2px;
}
.portal-submit-btn {
  width: 100%;
  min-height: 50px;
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
  box-shadow: 0 8px 20px rgba(2, 60, 20, 0.22);
  transition: transform 140ms ease, box-shadow 200ms ease, filter 200ms ease;
}
.portal-submit-btn:hover:not(:disabled) {
  filter: brightness(1.06);
  box-shadow: 0 12px 26px rgba(2, 60, 20, 0.3);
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
.portal-form-footer {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid rgba(2, 60, 20, 0.09);
  font-size: 0.8rem;
  line-height: 1.5;
  color: #4b6355;
  text-align: center;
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

@media (max-width: 820px) {
  .portal-split-card {
    grid-template-columns: 1fr;
    max-width: 480px;
    margin: 0 auto;
  }
  .portal-signin-wrap {
    max-width: 480px;
  }
  .portal-aside-list {
    display: none;
  }
  .portal-aside-summary {
    margin-bottom: 0;
  }
  .portal-aside-footer {
    display: none;
  }
  .portal-split-aside {
    padding: 22px 24px;
    gap: 0;
  }
  .portal-aside-top {
    margin-bottom: 12px;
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

@media (max-width: 460px) {
  .portal-topbar-name {
    font-size: 0.84rem;
  }
  .portal-role-tab {
    font-size: 0.73rem;
    padding: 8px 4px;
  }
}
`;

export function PortalStyles() {
  return <style dangerouslySetInnerHTML={{ __html: PORTAL_STYLES_CSS }} />;
}
