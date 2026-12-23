/** Keep the approved lettering and mark together across both themes. */
export function BrandLogo({ className = 'w-40', compact = false }: { className?: string; compact?: boolean }) {
  const base = compact ? '/brand/mesarva-mark' : '/brand/mesarva';
  const dimensions = compact ? { width: 480, height: 420 } : { width: 1344, height: 336 };

  return (
    <span className={`inline-block shrink-0 ${className}`}>
      <img className="block w-full dark:hidden" src={base + '.svg'} {...dimensions} alt="MeSarva" />
      <img className="hidden w-full dark:block" src={base + '-reverse.svg'} {...dimensions} alt="MeSarva" />
    </span>
  );
}
