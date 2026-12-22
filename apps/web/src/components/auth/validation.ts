// Forma tekshiruvi: brauzerning o'z tilidagi tooltip o'rniga sayt tilidagi matn
// chiqishi uchun natija i18n kaliti sifatida qaytadi. Haqiqiy tekshiruv serverda.
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export function emailError(value: string): string | undefined {
  if (!value.trim()) return "auth.errors.required";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? undefined : "auth.errors.email";
}

export function newPasswordError(value: string): string | undefined {
  if (!value) return "auth.errors.required";
  return value.length < PASSWORD_MIN ? "auth.errors.weak_password" : undefined;
}

export function repeatPasswordError(value: string, password: string): string | undefined {
  if (!value) return "auth.errors.required";
  return value === password ? undefined : "auth.errors.mismatch";
}

/** Birinchi xato maydonga fokus beradi; xatolar yo'q bo'lsa true qaytaradi. */
export function focusFirstError(errors: Record<string, string | undefined>): boolean {
  const first = Object.keys(errors).find((id) => errors[id]);
  if (!first) return true;
  document.getElementById(first)?.focus();
  return false;
}
