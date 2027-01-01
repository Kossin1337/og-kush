/** The finished galaxy as a picture. Made by scripts/blooms/galaxy-still.mjs. */
export default function GalaxyStill({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
    <img
      className={className}
      src="/galaxy/night-900.webp"
      srcSet="/galaxy/night-900.webp 900w, /galaxy/night-1800.webp 1800w"
      sizes="100vw"
      width={1560}
      height={1090}
      alt=""
    />
  )
}
