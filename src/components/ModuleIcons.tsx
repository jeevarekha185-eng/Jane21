export function ModuleBadgeSvg({ id }: { id: string }) {
  switch (id) {
    case 'skin':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#EAF4EE" stroke="#1D6B4A" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="4" fill="#FBF4E4" stroke="#9A6B16" strokeWidth="1.8" />
        </svg>
      );
    case 'medicine':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="6" width="16" height="12" rx="6" fill="#EAF4EE" stroke="#1D6B4A" strokeWidth="1.8" />
          <path d="M12 6V18" stroke="#9A6B16" strokeWidth="1.8" />
        </svg>
      );
    case 'report':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 3H14L18 7V21H6V3Z" fill="#EAF4EE" stroke="#1D6B4A" strokeWidth="1.8" />
          <path d="M9 12H15M9 16H13" stroke="#9A6B16" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'monitoring':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3" fill="#EAF4EE" stroke="#1D6B4A" strokeWidth="1.8" />
          <path
            d="M6 15L10 11L14 13L18 8"
            stroke="#9A6B16"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'nutrition':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="#EAF4EE" stroke="#1D6B4A" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="4" fill="#FBF4E4" stroke="#9A6B16" strokeWidth="1.8" />
        </svg>
      );
    default:
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V15C20 16.1046 19.1046 17 18 17H9L4 21V6Z"
            fill="#EAF4EE"
            stroke="#1D6B4A"
            strokeWidth="1.8"
          />
          <path d="M9 10H15M9 13H13" stroke="#9A6B16" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
  }
}
