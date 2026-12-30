type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function createSupabaseAuthStorage(
  sessionStorage: KeyValueStorage,
  sharedStorage: KeyValueStorage,
): KeyValueStorage {
  function isPkceVerifier(key: string): boolean {
    return key.endsWith("-code-verifier");
  }

  return {
    getItem(key) {
      return (isPkceVerifier(key) ? sharedStorage : sessionStorage).getItem(key);
    },
    setItem(key, value) {
      (isPkceVerifier(key) ? sharedStorage : sessionStorage).setItem(key, value);
    },
    removeItem(key) {
      (isPkceVerifier(key) ? sharedStorage : sessionStorage).removeItem(key);
    },
  };
}
