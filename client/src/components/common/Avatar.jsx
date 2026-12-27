export default function Avatar({
  src,
  name = 'Kith Member',
  size = 'md',
  isOnline = false,
  className = '',
}) {
  const sizes = {
    xs: 'w-7 h-7 text-xs',
    sm: 'w-9 h-9 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-16 h-16 text-lg',
    xl: 'w-24 h-24 text-2xl',
  };

  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            if (e.currentTarget.nextSibling) {
              e.currentTarget.nextSibling.style.display = 'flex';
            }
          }}
          className={`${sizes[size]} rounded-full object-cover border border-[#E7E4DC] bg-[#F2EFE9]`}
        />
      ) : null}
      <div
        style={{ display: src ? 'none' : 'flex' }}
        className={`${sizes[size]} rounded-full bg-[#EDE9FE] text-[#6D28D9] font-bold items-center justify-center border border-[#DDD6FE]`}
      >
        {initials}
      </div>
      {isOnline && (
        <span
          title="Online now"
          className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#A3E635] ring-2 ring-white"
        />
      )}
    </div>
  );
}
