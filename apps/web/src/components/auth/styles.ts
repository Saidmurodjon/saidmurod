// Kirish va hisob sahifalarida takrorlanadigan Tailwind to'plamlari: tugmalar
// saytning pill uslubida, 44px dan past emas, fokus halqasi ko'rinadi.
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const BUTTON = `inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-5 py-2.5 text-center font-medium leading-tight transition-[background-color,border-color,opacity] duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`;

// --pulse oq fonda 4.3:1 beradi, mayda matnga 4.5:1 kerak: siyoh bilan biroz to'qlashtirilgan.
export const warnText = "text-[color-mix(in_oklab,var(--pulse)_85%,var(--ink))]";

export const primaryButton = `${BUTTON} bg-accent text-[var(--pill-primary-ink)] enabled:hover:opacity-90`;
export const outlineButton = `${BUTTON} border border-[var(--pill-secondary-border)] bg-bg text-ink hover:border-accent hover:bg-bg-raised`;
// pulse: saytda xato va ogohlantirish rangi (aloqa formasida ham shu).
export const dangerButton = `${BUTTON} border border-pulse bg-bg ${warnText} hover:bg-bg-raised`;
export const textButton = `inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg font-medium text-accent hover:underline disabled:opacity-60 ${FOCUS}`;
export const inlineLink = `rounded font-medium text-accent underline underline-offset-2 ${FOCUS}`;
