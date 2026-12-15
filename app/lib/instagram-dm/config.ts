export function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing configuration: ${name}`);
  return value;
}

export function isInstagramId(value: unknown): value is string {
  return typeof value === "string" && /^\d{1,32}$/.test(value);
}

export function instagramHandle(value: string) {
  return value.trim().replace(/^@/, "").toLowerCase();
}

export function accountId(): string {
  const id = env("INSTAGRAM_DM_ACCOUNT_ID");
  if (!isInstagramId(id)) throw new Error("Invalid INSTAGRAM_DM_ACCOUNT_ID");
  return id;
}
