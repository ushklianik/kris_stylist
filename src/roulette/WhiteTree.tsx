export default function WhiteTree({ width = 34, height = 48 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 34 48" aria-hidden="true">
      <path d="M17 0L27 14H22L31 27H25L34 41H0L9 27H3L12 14H7Z" fill="#F4EEE6" />
      <rect x="15" y="41" width="4" height="7" fill="#C9B9AE" />
    </svg>
  );
}
