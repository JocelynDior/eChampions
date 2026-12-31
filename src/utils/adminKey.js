// Admin mode works like career mode: one code, checked in the app itself.
export const ADMIN_KEY = "818";

export function verifyAdminKey(inputKey) {
  return String(inputKey).trim() === ADMIN_KEY;
}
