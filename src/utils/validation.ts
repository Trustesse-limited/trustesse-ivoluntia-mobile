/** Small, dependency-free validators. Each returns an error message or undefined. */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validators = {
  required: (label: string) => (v: string) => (v.trim() ? undefined : `${label} is required`),
  email: (v: string) => (!v.trim() ? 'Email is required' : EMAIL_RE.test(v.trim()) ? undefined : 'Enter a valid email address'),
  password: (v: string) => (!v ? 'Password is required' : v.length < 8 ? 'Use at least 8 characters' : undefined),
  match: (other: string, label = 'Passwords') => (v: string) => (v === other ? undefined : `${label} don't match`),
  phone: (v: string) =>
    !v.trim() ? 'Phone number is required' : /^\+?\d{10,14}$/.test(v.replace(/[\s-]/g, '')) ? undefined : 'Enter a valid phone number',
};

/** "therese.anne@gmail.com" → "the********ne@gmail.com", as in the Figma OTP screen. */
export function maskEmail(email: string) {
  const [name, domain] = email.split('@');
  if (!domain || name.length <= 4) return email;
  return `${name.slice(0, 3)}${'*'.repeat(Math.max(name.length - 5, 3))}${name.slice(-2)}@${domain}`;
}

/** "08012345643" → "08********43" */
export function maskPhone(phone: string) {
  const d = phone.replace(/\s/g, '');
  if (d.length < 6) return phone;
  return `${d.slice(0, 2)}${'*'.repeat(d.length - 4)}${d.slice(-2)}`;
}
