import assert from "node:assert/strict";
import { test } from "node:test";
import { managedAccounts, metaClient } from "../meta";
import { syncNotionAccountOptions } from "../notion";

test("uses assigned IDs across distinct credentials and sends with the matching account token", async (t) => {
  const settings = {
    INSTAGRAM_DM_LOGIN: "unified", INSTAGRAM_DM_GRAPH_VERSION: "v27.0",
    INSTAGRAM_DM_ACCESS_TOKEN_ENVS: "INSTAGRAM_DM_ACCESS_TOKEN_ONE,INSTAGRAM_DM_ACCESS_TOKEN_TWO",
    INSTAGRAM_DM_ACCESS_TOKEN_ONE: "test-one", INSTAGRAM_DM_ACCESS_TOKEN_TWO: "test-two",
  };
  for (const [key, value] of Object.entries(settings)) {
    const old = process.env[key];
    process.env[key] = value;
    t.after(() => { if (old === undefined) delete process.env[key]; else process.env[key] = old; });
  }

  t.mock.method(globalThis, "fetch", async (input: URL, init: RequestInit) => {
    const token = new Headers(init.headers).get("Authorization");
    if (input.pathname.endsWith("/assigned_instagram_accounts")) {
      return Response.json({ data: token === "Bearer test-one"
        ? [{ id: "100", username: "hobeomnim" }]
        : [{ id: "200", username: "doit.ailo" }] });
    }
    assert.equal(input.pathname, "/v27.0/200/messages");
    assert.equal(token, "Bearer test-two");
    return Response.json({ message_id: "sent" });
  });

  const accounts = await managedAccounts();
  assert.deepEqual(accounts.map(({ id, handle }) => ({ id, handle })), [
    { id: "100", handle: "hobeomnim" }, { id: "200", handle: "doit.ailo" },
  ]);
  await metaClient(accounts[1].token).send(accounts[1].id, {});
});

test("syncs new Notion options and preserves existing option IDs and colors", async (t) => {
  const settings = { INSTAGRAM_DM_NOTION_RULES_ID: "rules", INSTAGRAM_DM_NOTION_TOKEN: "test-notion" };
  for (const [key, value] of Object.entries(settings)) {
    const old = process.env[key];
    process.env[key] = value;
    t.after(() => { if (old === undefined) delete process.env[key]; else process.env[key] = old; });
  }
  const existing = { id: "option-one", name: "@hobeomnim", color: "blue" };
  const requests = t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    if (init.method === "GET") {
      return Response.json({ properties: { "게시 계정": { select: { options: [existing] } } } });
    }
    assert.equal(init.method, "PATCH");
    assert.deepEqual(JSON.parse(String(init.body)).properties["게시 계정"].select.options,
      [existing, { name: "@doit.ailo", color: "default" }]);
    return Response.json({});
  });

  assert.equal((await syncNotionAccountOptions(["hobeomnim"])).changed, false);
  assert.equal((await syncNotionAccountOptions(["hobeomnim", "doit.ailo"])).changed, true);
  assert.equal(requests.mock.callCount(), 3);
});
