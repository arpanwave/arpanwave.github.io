/** Says what is wrong with an email address, or returns "" when it has a proper domain. */
export function emailProblem(value: string): string {
  const email = value.trim();
  if (!email) return "Enter your email address.";
  if (/\s/.test(email)) return "Remove the space from your email address.";

  const at = email.lastIndexOf("@");
  if (at === -1) return "Add @ and a domain, like name@gmail.com.";
  const name = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (!name) return "Add your name before the @, like name@gmail.com.";
  if (name.includes("@")) return "Use only one @ in your email address.";
  if (!domain) return "Add a domain after the @, like gmail.com.";

  // Each part: letters, digits and inner hyphens. Ending: letters, or an encoded (xn--) one.
  const parts = domain.split(".");
  const ending = parts[parts.length - 1];
  if (parts.length < 2 || !ending) return `“${domain}” is missing its ending, like .com or .in.`;
  const partOk = (p: string) => p.length <= 63 && /^[\p{L}\p{M}\p{N}](?:[\p{L}\p{M}\p{N}-]*[\p{L}\p{M}\p{N}])?$/u.test(p);
  const endingOk = /^(?:[\p{L}\p{M}]{2,}|xn--[a-z0-9-]+)$/iu.test(ending);
  if (domain.length > 253 || !parts.every(partOk) || !endingOk) return `“${domain}” is not a valid domain. Check the spelling.`;
  return "";
}
