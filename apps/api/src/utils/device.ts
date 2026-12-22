// Turns a User-Agent into a short label like "Chrome 140, macOS". Rough on
// purpose: it only helps people recognise their own sign-in request in Telegram.

const BROWSERS: [string, RegExp][] = [
  ["Edge", /Edg(?:e|A|iOS)?\/(\d+)/],
  ["Opera", /OPR\/(\d+)/],
  ["Yandex", /YaBrowser\/(\d+)/],
  ["Samsung Internet", /SamsungBrowser\/(\d+)/],
  ["Firefox", /(?:Firefox|FxiOS)\/(\d+)/],
  ["Chrome", /(?:CriOS|Chrome)\/(\d+)/],
  ["Safari", /Version\/(\d+).*Safari\//],
];

const SYSTEMS: [string, RegExp][] = [
  ["Windows", /Windows/],
  ["iOS", /iPhone|iPad|iPod/],
  ["Android", /Android/],
  ["ChromeOS", /CrOS/],
  ["macOS", /Mac OS X|Macintosh/],
  ["Linux", /Linux/],
];

// Order in the lists matters: Edge, Opera and others also claim to be Chrome.
export function describeDevice(userAgent: string | undefined): string | null {
  const ua = userAgent ?? "";
  const browser = BROWSERS.find(([, pattern]) => pattern.test(ua));
  const system = SYSTEMS.find(([, pattern]) => pattern.test(ua));
  const label = [browser && `${browser[0]} ${browser[1].exec(ua)?.[1] ?? ""}`.trim(), system?.[0]];
  return label.filter(Boolean).join(", ") || null;
}
