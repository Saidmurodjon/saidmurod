// Which Google account may open the admin panel.

// Only Google counts: it owns the Gmail address it vouches for, while a GitHub
// or password account merely claims an email. An unset value matches nobody.
export function isAdminGoogleEmail(provider: string, email: string, adminEmail: string): boolean {
  const expected = adminEmail.trim().toLowerCase();
  return expected !== "" && provider === "google" && email.toLowerCase() === expected;
}
