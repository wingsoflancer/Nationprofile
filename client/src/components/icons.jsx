// Small stroke icons. All are decorative (aria-hidden); the text next to them carries the meaning.

const Svg = ({ size = 20, children, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    {children}
  </svg>
);

export const GlobeIcon = (p) => (
  <Svg strokeWidth="1.8" {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </Svg>
);

export const SearchIcon = (p) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Svg>
);

export const ArrowRightIcon = (p) => (
  <Svg {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Svg>
);

export const ArrowLeftIcon = (p) => (
  <Svg {...p}>
    <path d="M19 12H5M11 18l-6-6 6-6" />
  </Svg>
);

export const ExternalIcon = (p) => (
  <Svg size={14} {...p}>
    <path d="M7 17 17 7M8 7h9v9" />
  </Svg>
);

export const BookIcon = (p) => (
  <Svg {...p}>
    <path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z" />
    <path d="M8 7h6M8 11h6" />
  </Svg>
);

export const ChartIcon = (p) => (
  <Svg {...p}>
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </Svg>
);

export const CoinIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M14.5 9.5a2.5 2 0 0 0-2.5-1.5c-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2a2.5 2 0 0 1-2.5-1.5M12 6.5V8M12 16v1.5" />
  </Svg>
);

export const MapIcon = (p) => (
  <Svg {...p}>
    <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15" />
  </Svg>
);

export const AlertIcon = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v5M12 16.5v.01" />
  </Svg>
);

const CLOUD = 'M7 20h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.6A3.2 3.2 0 0 0 7 20z';

/** Weather icon by name, as sent by the server (see server/data/weatherCodes.json). */
export function WeatherIcon({ name, size = 56 }) {
  const sun = (
    <g stroke="#FCD34D">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </g>
  );
  const smallSun = (
    <g stroke="#FCD34D">
      <circle cx="9" cy="9" r="3.2" />
      <path d="M9 2.5v1.3M3.2 9H2M4.4 4.4l.9.9M13.6 4.4l-.9.9" />
    </g>
  );
  const moon = <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" stroke="#E0E7FF" />;
  const smallMoon = <path d="M13 8.5A4.5 4.5 0 1 1 7.5 3a3.6 3.6 0 0 0 5.5 5.5z" stroke="#E0E7FF" />;
  const cloud = <path d={CLOUD} stroke="#FFFFFF" fill="var(--weather-bg, transparent)" />;
  const drops = (d) => <path d={d} stroke="#BAE6FD" />;

  const parts = {
    sun,
    moon,
    partly: [smallSun, cloud],
    'partly-night': [smallMoon, cloud],
    cloud: <path d={CLOUD} stroke="#FFFFFF" transform="translate(0 -3)" />,
    fog: (
      <g stroke="#FFFFFF">
        <path d="M4 9h16M6 13h12M4 17h16" />
      </g>
    ),
    drizzle: [<path key="c" d={CLOUD} stroke="#FFFFFF" transform="translate(0 -5)" />, drops('M9 19v1M13 19v1M17 19v1')],
    rain: [<path key="c" d={CLOUD} stroke="#FFFFFF" transform="translate(0 -5)" />, drops('M9 18l-1 3M13 18l-1 3M17 18l-1 3')],
    snow: [
      <path key="c" d={CLOUD} stroke="#FFFFFF" transform="translate(0 -5)" />,
      <path key="s" d="M9 19h.01M13 20h.01M17 19h.01M11 22h.01M15 22h.01" stroke="#FFFFFF" strokeWidth="2.6" />,
    ],
    storm: [<path key="c" d={CLOUD} stroke="#FFFFFF" transform="translate(0 -5)" />, <path key="b" d="M13 15l-2 4h3l-2 4" stroke="#FCD34D" />],
  };

  return (
    <Svg size={size} strokeWidth="1.6">
      {parts[name] ?? parts.cloud}
    </Svg>
  );
}
