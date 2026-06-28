// The LoopSpace signature mark: two interlocking arcs forming an open loop,
// echoed throughout the product as the active-story ring and loading state.
const LogoMark = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path
      d="M11 21a8 8 0 1 1 0-10"
      stroke="#ff6a3d"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M21 11a8 8 0 1 1 0 10"
      stroke="#8b7cf6"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
  </svg>
);

export default LogoMark;
