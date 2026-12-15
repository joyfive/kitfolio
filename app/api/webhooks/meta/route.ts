import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../../../lib/instagram-dm/config";
import { handleEvent } from "../../../lib/instagram-dm/automation";
import { managedAccounts, metaClient } from "../../../lib/instagram-dm/meta";
import { instagramEvents } from "../../../lib/instagram-dm/events";

export const runtime = "nodejs";
export const maxDuration = 30;

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const token = process.env.INSTAGRAM_DM_VERIFY_TOKEN;
  const challenge = params.get("hub.challenge");
  if (!token || params.get("hub.mode") !== "subscribe" || params.get("hub.verify_token") !== token || !challenge) {
    return new Response("Forbidden", { status: 403 });
  }
  return new Response(challenge);
}

export async function POST(request: Request) {
  const signature = request.headers.get("x-hub-signature-256");
  if (!signature || !/^sha256=[a-f0-9]{64}$/.test(signature)) {
    return new Response("Forbidden", { status: 403 });
  }

  const raw = Buffer.from(await request.arrayBuffer());
  try {
    const digest = createHmac("sha256", env("INSTAGRAM_DM_APP_SECRET")).update(raw).digest();
    if (!timingSafeEqual(digest, Buffer.from(signature.slice(7), "hex"))) {
      return new Response("Forbidden", { status: 403 });
    }
  } catch {
    return new Response("Instagram DM is not configured", { status: 503 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw.toString("utf8"));
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  let entries;
  try {
    entries = await managedAccounts();
  } catch {
    console.error("Instagram DM webhook: account lookup failed");
    return new Response("Try again later", { status: 503 });
  }
  const tasks = entries.flatMap(({ id, handle, token }) => {
    const instagram = metaClient(token);
    return instagramEvents(body, id).map((event) => handleEvent(id, handle, event, instagram));
  });
  const results = await Promise.allSettled(tasks);
  if (results.some((result) => result.status === "rejected")) {
    console.error("Instagram DM webhook: an event could not be processed");
    return new Response("Try again later", { status: 503 });
  }
  return new Response("OK");
}
