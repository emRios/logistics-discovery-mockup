export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  const seed = Math.random().toString(16).slice(2);
  return `${Date.now()}-${seed}`;
}
