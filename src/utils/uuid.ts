export const generateUUID = (): string => {
  return globalThis.crypto.randomUUID();
};
