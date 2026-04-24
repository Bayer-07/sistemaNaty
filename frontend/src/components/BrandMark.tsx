type BrandMarkVariant = 'gradient' | 'purple' | 'green' | 'dark' | 'white';

import { useApp } from '../context/AppContext';

type BrandMarkProps = {
  variant?: BrandMarkVariant;
  size?: 'sm' | 'md' | 'lg';
  centered?: boolean;
  natyApp?: boolean;
  showSubtitle?: boolean;
};

const BrandMark: React.FC<BrandMarkProps> = ({
  variant = 'gradient',
  size = 'md',
  centered = false,
  natyApp = false,
  showSubtitle = true,
}) => {
  const { companyLogoUrl } = useApp();
  const hasCustomLogo = Boolean(companyLogoUrl);

  return (
    <div
      className={`brand-mark brand-mark--${variant} brand-mark--${size} ${centered ? 'brand-mark--centered' : ''} ${hasCustomLogo ? 'brand-mark--custom' : ''}`}
    >
      <div className={`brand-mark__icon ${hasCustomLogo ? 'brand-mark__icon--custom' : ''}`} aria-hidden="true">
        {hasCustomLogo ? (
          <img src={companyLogoUrl} className="brand-mark__custom-image" alt="Logo da empresa" />
        ) : (
          <svg viewBox="0 0 64 64" className="brand-mark__svg" role="img" aria-label="Logotipo Secretária Naty">
            <path
              d="M20 16h24c5.523 0 10 4.477 10 10v10c0 5.523-4.477 10-10 10H31.5L20 52v-6H20c-5.523 0-10-4.477-10-10V26c0-5.523 4.477-10 10-10Z"
              fill="currentColor"
              opacity="0.92"
            />
            <circle cx="26" cy="31" r="2.6" fill="var(--brand-surface)" />
            <circle cx="38" cy="31" r="2.6" fill="var(--brand-surface)" />
            <path
              d="M25 38c2.1 2.8 5.1 4.2 7 4.2s4.9-1.4 7-4.2"
              fill="none"
              stroke="var(--brand-surface)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      {!hasCustomLogo && (
        <div className="brand-mark__copy">
          {showSubtitle && <span className="brand-mark__eyebrow">SECRETÁRIA</span>}
          {natyApp ? (
            <span className="brand-mark__name brand-mark__name--app">
              <span className="brand-mark__name-accent">naty</span>
              <span className="brand-mark__name-part">App</span>
            </span>
          ) : (
            <span className="brand-mark__name">naty</span>
          )}
        </div>
      )}
    </div>
  );
};

export default BrandMark;