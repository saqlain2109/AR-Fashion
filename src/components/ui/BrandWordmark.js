export default function BrandWordmark({
  name = 'Adaa Boutique',
  dark = false,
  size = 'md',
}) {
  const parts = String(name || 'Adaa Boutique').trim().split(/\s+/);
  const rawFirst = parts[0] || 'Adaa';
  const firstWord = rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1);
  const restWords = parts.slice(1).join(' ');

  const scriptSizes = {
    sm: 'text-[22px] sm:text-[26px] leading-[1.2]',
    md: 'text-[26px] sm:text-[32px] leading-[1.2]',
    lg: 'text-[34px] sm:text-[42px] leading-[1.2]',
  };

  const subSizes = {
    sm: 'text-[8px] tracking-[0.26em]',
    md: 'text-[9px] sm:text-[10px] tracking-[0.32em]',
    lg: 'text-[10px] sm:text-[11px] tracking-[0.34em]',
  };

  return (
    <div className="inline-flex flex-col items-center text-center select-none py-0.5">
      <span
        className={`font-brand-script font-bold px-1 ${scriptSizes[size] || scriptSizes.md} ${
          dark ? 'text-[#F4A6C5]' : 'text-[#C2185B]'
        } whitespace-nowrap`}
      >
        {firstWord}
      </span>
      {restWords && (
        <span
          className={`font-serif-luxury font-bold uppercase ${subSizes[size] || subSizes.md} ${
            dark ? 'text-[#E9DCC7]' : 'text-[#22161A]'
          } -mt-1.5 whitespace-nowrap`}
        >
          {restWords}
        </span>
      )}
    </div>
  );
}
