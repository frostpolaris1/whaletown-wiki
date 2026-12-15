export function PixelIcon({ name, size = 24, alt = '', className = '' }: { name: string; size?: number; alt?: string; className?: string }) {
  return (
    <img
      src={'/pixel/' + name + '.png'}
      width={size}
      height={size}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      className={'pixel-icon ' + className}
      draggable={false}
    />
  );
}
