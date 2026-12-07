export default function BrandLogo() {
  return (
    <span className="brand-inner">
      <span className="brand-mark" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" />
          <rect
            x="13"
            y="3"
            width="8"
            height="8"
            rx="3"
            fill="currentColor"
            fillOpacity="0.5"
          />
          <rect
            x="3"
            y="13"
            width="8"
            height="8"
            rx="3"
            fill="currentColor"
            fillOpacity="0.5"
          />
          <rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor" />
        </svg>
      </span>
      <span className="brand-text">SupportDesk</span>
    </span>
  );
}
