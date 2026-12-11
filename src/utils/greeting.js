// Personal greeting of the empty chat window. The host page passes the
// reader's full name in data-user-name; only the first word is shown and it
// never leaves the browser (unlike data-username, which goes into chat logs).

const MAX_NAME_LENGTH = 30;

/**
 * @param {unknown} fullName
 * @returns {string|null} the first word of the name, or null when there is none
 */
export function firstName(fullName) {
  if (typeof fullName !== "string") return null;
  const first = fullName.trim().split(/\s+/)[0];
  if (!first) return null;
  return first.slice(0, MAX_NAME_LENGTH);
}

/**
 * Picks one question at random, with the name filled in when there is one.
 * @param {{ named: unknown, anonymous: unknown, name: string|null, random?: () => number }} options
 * @returns {string|null}
 */
export function pickGreeting({ named, anonymous, name, random = Math.random }) {
  const list = name ? named : anonymous;
  if (!Array.isArray(list) || list.length === 0) return null;
  const question = list[Math.floor(random() * list.length)];
  return name ? question.replaceAll("{{name}}", name) : question;
}
