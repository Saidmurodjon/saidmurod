// Mavsumiy bezak sanalari: qor va Yangi yil tabrigi qachon ko'rinishini shu yerdan boshqariladi.

/**
 * Qish: hero zarrachalari qor bo'lib yog'adigan davr (dekabr-fevral).
 * Sana tashrifchining soati bo'yicha olinadi, shunda bezak deploysiz o'zi yo'qoladi.
 */
export function isWinter(now: Date): boolean {
  return [11, 0, 1].includes(now.getMonth());
}

/**
 * Bayram davri: "eve" 15-31 dekabr, "newYear" 1-14 yanvar, qolgan paytda null.
 * Ikkiga bo'lingan, chunki 1-yanvargacha tabrik "arafa" haqida bo'ladi.
 */
export function holidayPhase(now: Date): "eve" | "newYear" | null {
  if (now.getMonth() === 11 && now.getDate() >= 15) return "eve";
  if (now.getMonth() === 0 && now.getDate() <= 14) return "newYear";
  return null;
}
