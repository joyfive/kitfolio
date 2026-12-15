import { managedAccounts } from "../app/lib/instagram-dm/meta";
import { syncNotionAccountOptions } from "../app/lib/instagram-dm/notion";

async function main() {
  if ((process.env.INSTAGRAM_DM_LOGIN ?? "unified") !== "unified") {
    throw new Error("Instagram account sync requires Unified Login");
  }
  const accounts = await managedAccounts();
  const result = await syncNotionAccountOptions(accounts.map(({ handle }) => handle));
  console.log(`Notion Instagram accounts ${result.changed ? "updated" : "already in sync"}: ${result.desired.join(", ")}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Instagram account sync failed");
  process.exitCode = 1;
});
