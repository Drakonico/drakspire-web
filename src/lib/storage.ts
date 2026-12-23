const STORAGE_KEY = "drakspire_selected_account_id";

export function getSavedAccountId(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setSavedAccountId(accountId: string): void {
  try {
    if (accountId) {
      window.localStorage.setItem(STORAGE_KEY, accountId);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or privacy mode failures.
  }
}
