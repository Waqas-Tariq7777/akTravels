/**
 * Escapes special regular expression characters in user-supplied strings
 * to prevent ReDoS attacks and RegExp SyntaxErrors in MongoDB $regex queries.
 */
export function escapeRegex(str) {
  if (str === undefined || str === null) return "";
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
