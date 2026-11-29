import React from 'react';

export type MonogramVariant = 'primary' | 'mono-dark' | 'white' | 'dark-duo';
export type LockupVariant = 'light' | 'dark' | 'mono' | 'white';

const SPINE_AND_LEG_PATH =
  'M 9.5 8 H 20 V 25.5 L 50.5 56 H 35.7 L 20 40.3 V 56 H 9.5 Z';
const ASCENDING_WING_PATH = 'M 24.5 23 L 39.5 8 H 54.3 L 31.9 30.4 Z';

function getMonogramFills(variant: MonogramVariant): {
  spine: string;
  wing: string;
} {
  switch (variant) {
    case 'primary':
      return { spine: '#0B192C', wing: '#168BC5' };
    case 'dark-duo':
      return { spine: '#FFFFFF', wing: '#8CCDF5' };
    case 'mono-dark':
      return { spine: '#0B192C', wing: '#0B192C' };
    case 'white':
      return { spine: '#FFFFFF', wing: '#FFFFFF' };
  }
}

export function KaviqMonogramSvg({
  variant = 'primary',
  showGrid = false,
  className = 'h-16 w-16',
  title = 'KAVIQ K Monogram',
}: {
  variant?: MonogramVariant;
  showGrid?: boolean;
  className?: string;
  title?: string;
}) {
  const { spine, wing } = getMonogramFills(variant);

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={title}
    >
      {showGrid && (
        <g stroke="#8CCDF5" strokeWidth="0.4" opacity="0.75">
          {[8, 16, 24, 32, 40, 48, 56].map((pos) => (
            <React.Fragment key={pos}>
              <line x1={pos} y1="0" x2={pos} y2="64" />
              <line x1="0" y1={pos} x2="64" y2={pos} />
            </React.Fragment>
          ))}
          <rect
            x="9.5"
            y="8"
            width="44.8"
            height="48"
            stroke="#168BC5"
            strokeWidth="0.6"
            strokeDasharray="2 2"
          />
          <line
            x1="20"
            y1="25.5"
            x2="50.5"
            y2="56"
            stroke="#168BC5"
            strokeWidth="0.6"
            strokeDasharray="1.5 1.5"
          />
          <line
            x1="24.5"
            y1="23"
            x2="39.5"
            y2="8"
            stroke="#168BC5"
            strokeWidth="0.6"
            strokeDasharray="1.5 1.5"
          />
        </g>
      )}
      <path d={SPINE_AND_LEG_PATH} fill={spine} />
      <path d={ASCENDING_WING_PATH} fill={wing} />
    </svg>
  );
}

export function KaviqPrimaryLockupSvg({
  variant = 'light',
  className = 'h-12 w-auto',
  title = 'KAVIQ Primary Logo',
}: {
  variant?: LockupVariant;
  className?: string;
  title?: string;
}) {
  const monoVariant: MonogramVariant =
    variant === 'light'
      ? 'primary'
      : variant === 'dark'
      ? 'dark-duo'
      : variant === 'mono'
      ? 'mono-dark'
      : 'white';

  const { spine, wing } = getMonogramFills(monoVariant);
  const wordmarkFill =
    variant === 'dark' || variant === 'white' ? '#FFFFFF' : '#0B192C';

  return (
    <svg
      viewBox="0 0 264 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={title}
    >
      <path d={SPINE_AND_LEG_PATH} fill={spine} />
      <path d={ASCENDING_WING_PATH} fill={wing} />
      <text
        x="70"
        y="46.5"
        fill={wordmarkFill}
        fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
        fontSize="41"
        fontWeight="700"
        letterSpacing="-1.2"
      >
        KAVIQ
      </text>
    </svg>
  );
}

export function KaviqWordmarkSvg({
  variant = 'light',
  className = 'h-9 w-auto',
  title = 'KAVIQ Wordmark',
}: {
  variant?: 'light' | 'dark';
  className?: string;
  title?: string;
}) {
  const fill = variant === 'dark' ? '#FFFFFF' : '#0B192C';

  return (
    <svg
      viewBox="0 0 192 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={title}
    >
      <text
        x="4"
        y="40"
        fill={fill}
        fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
        fontSize="42"
        fontWeight="700"
        letterSpacing="-1.2"
      >
        KAVIQ
      </text>
    </svg>
  );
}

export function KaviqAppIconSvg({
  variant = 'navy',
  className = 'h-20 w-20',
  title = 'KAVIQ Mobile App Icon',
}: {
  variant?: 'navy' | 'electric' | 'light';
  className?: string;
  title?: string;
}) {
  const bg =
    variant === 'navy'
      ? '#0B192C'
      : variant === 'electric'
      ? '#168BC5'
      : '#F4F6F9';
  const spine = variant === 'light' ? '#0B192C' : '#FFFFFF';
  const wing =
    variant === 'navy'
      ? '#8CCDF5'
      : variant === 'electric'
      ? '#FFFFFF'
      : '#168BC5';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={title}
    >
      <rect width="64" height="64" rx="14" fill={bg} />
      <g transform="translate(9.6 9.6) scale(0.7)">
        <path d={SPINE_AND_LEG_PATH} fill={spine} />
        <path d={ASCENDING_WING_PATH} fill={wing} />
      </g>
    </svg>
  );
}

export function SocialyticsProductMarkSvg({
  variant = 'light',
  className = 'h-12 w-auto',
  title = 'SOCIALYTICS by KAVIQ Product Lockup',
}: {
  variant?: 'light' | 'dark';
  className?: string;
  title?: string;
}) {
  const primaryText = variant === 'dark' ? '#FFFFFF' : '#0B192C';
  const secondaryText = variant === 'dark' ? '#8CCDF5' : '#168BC5';
  const mutedText = variant === 'dark' ? '#8CCDF5' : '#4B6073';
  const pillarBg = variant === 'dark' ? '#168BC5' : '#0B192C';

  return (
    <svg
      viewBox="0 0 310 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={title}
    >
      {/* Product Icon: Geometric Analytical Pillars */}
      <rect x="4" y="10" width="44" height="44" rx="8" fill={pillarBg} />
      <rect x="13" y="32" width="6" height="14" fill="#8CCDF5" />
      <rect x="23" y="24" width="6" height="22" fill="#FFFFFF" />
      <rect x="33" y="17" width="6" height="29" fill="#168BC5" />
      {variant === 'dark' && (
        <rect x="33" y="17" width="6" height="29" fill="#FFFFFF" opacity="0.9" />
      )}

      {/* Product Wordmark */}
      <text
        x="62"
        y="34"
        fill={primaryText}
        fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
        fontSize="24"
        fontWeight="700"
        letterSpacing="-0.5"
      >
        SOCIALYTICS
      </text>

      {/* Endorsement by KAVIQ */}
      <g transform="translate(62, 43) scale(0.24)">
        <path d={SPINE_AND_LEG_PATH} fill={primaryText} />
        <path d={ASCENDING_WING_PATH} fill={secondaryText} />
      </g>
      <text
        x="82"
        y="54.5"
        fill={mutedText}
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="10.5"
        fontWeight="500"
        letterSpacing="0.8"
      >
        BY KAVIQ · INTELLIGENCE PLATFORM
      </text>
    </svg>
  );
}

export function getLogoSvgMarkup(
  id:
    | 'primary'
    | 'wordmark'
    | 'monogram'
    | 'app-icon'
    | 'monochrome'
    | 'white'
    | 'socialytics-endorsed'
): string {
  switch (id) {
    case 'primary':
      return `<svg viewBox="0 0 264 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="${SPINE_AND_LEG_PATH}" fill="#0B192C"/>
  <path d="${ASCENDING_WING_PATH}" fill="#168BC5"/>
  <text x="70" y="46.5" fill="#0B192C" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="41" font-weight="700" letter-spacing="-1.2">KAVIQ</text>
</svg>`;
    case 'wordmark':
      return `<svg viewBox="0 0 192 52" fill="none" xmlns="http://www.w3.org/2000/svg">
  <text x="4" y="40" fill="#0B192C" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="42" font-weight="700" letter-spacing="-1.2">KAVIQ</text>
</svg>`;
    case 'monogram':
      return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="${SPINE_AND_LEG_PATH}" fill="#0B192C"/>
  <path d="${ASCENDING_WING_PATH}" fill="#168BC5"/>
</svg>`;
    case 'app-icon':
      return `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="64" height="64" rx="14" fill="#0B192C"/>
  <g transform="translate(9.6 9.6) scale(0.7)">
    <path d="${SPINE_AND_LEG_PATH}" fill="#FFFFFF"/>
    <path d="${ASCENDING_WING_PATH}" fill="#8CCDF5"/>
  </g>
</svg>`;
    case 'monochrome':
      return `<svg viewBox="0 0 264 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="${SPINE_AND_LEG_PATH}" fill="#0B192C"/>
  <path d="${ASCENDING_WING_PATH}" fill="#0B192C"/>
  <text x="70" y="46.5" fill="#0B192C" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="41" font-weight="700" letter-spacing="-1.2">KAVIQ</text>
</svg>`;
    case 'white':
      return `<svg viewBox="0 0 264 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="${SPINE_AND_LEG_PATH}" fill="#FFFFFF"/>
  <path d="${ASCENDING_WING_PATH}" fill="#FFFFFF"/>
  <text x="70" y="46.5" fill="#FFFFFF" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="41" font-weight="700" letter-spacing="-1.2">KAVIQ</text>
</svg>`;
    case 'socialytics-endorsed':
      return `<svg viewBox="0 0 310 72" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="4" y="10" width="44" height="44" rx="8" fill="#0B192C"/>
  <rect x="13" y="32" width="6" height="14" fill="#8CCDF5"/>
  <rect x="23" y="24" width="6" height="22" fill="#FFFFFF"/>
  <rect x="33" y="17" width="6" height="29" fill="#168BC5"/>
  <text x="62" y="34" fill="#0B192C" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="24" font-weight="700" letter-spacing="-0.5">SOCIALYTICS</text>
  <g transform="translate(62, 43) scale(0.24)">
    <path d="${SPINE_AND_LEG_PATH}" fill="#0B192C"/>
    <path d="${ASCENDING_WING_PATH}" fill="#168BC5"/>
  </g>
  <text x="82" y="54.5" fill="#4B6073" font-family="'IBM Plex Mono', monospace" font-size="10.5" font-weight="500" letter-spacing="0.8">BY KAVIQ · INTELLIGENCE PLATFORM</text>
</svg>`;
  }
}

export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType: string
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
