/**
 * NEREO mark + wordmark. The mark is a mask, so its color follows `markClass`
 * (a background-color utility) and stays crisp on any background.
 */
export default function Logo({
  markClass = 'bg-[#8EE8F0]',
  textClass = 'text-[#0B2A4A]',
  size = 'w-7 h-7',
  showText = true,
}: {
  markClass?: string;
  textClass?: string;
  size?: string;
  showText?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden
        className={`${size} ${markClass} shrink-0`}
        style={{
          WebkitMaskImage: 'url(/logo-mask.png)',
          maskImage: 'url(/logo-mask.png)',
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
        }}
      />
      {showText && <span className={`text-xl tracking-tight ${textClass}`}>NEREO</span>}
    </span>
  );
}
