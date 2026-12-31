// Put your eChampions admin key between the quotes. Admin login stays off while it is empty.
export const ADMIN_KEY = "";

export function verifyAdminKey(inputKey) {
  return ADMIN_KEY !== "" && inputKey === ADMIN_KEY;
}
