export const SHARED_VAULT_NAME = "Shared with Maverick";
const LEGACY_SHARED_VAULT_NAMES = ["Shared with Friday", "Shared with Maverick"];

export function sharedVaultName(names: readonly string[]): string | null {
  return [SHARED_VAULT_NAME, ...LEGACY_SHARED_VAULT_NAMES].find((shared) => names.includes(shared)) ?? null;
}
