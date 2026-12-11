export const SHARED_VAULT_NAME = "Shared with Friday";
const LEGACY_SHARED_VAULT_NAME = "Shared with OpenBot";

export function sharedVaultName(names: readonly string[]): string | null {
  return [SHARED_VAULT_NAME, LEGACY_SHARED_VAULT_NAME].find((shared) => names.includes(shared)) ?? null;
}
