import { describe, expect, it } from "vitest";
import { GET, POST } from "./route";

const post = (body: unknown) => POST(new Request("http://localhost/api/mcp", { method: "POST", headers: { "x-forwarded-for": `t-${Math.random()}` }, body: typeof body === "string" ? body : JSON.stringify(body) }));

describe("/api/mcp", () => {
  it("answers initialize and tools/list as JSON-RPC", async () => {
    const init = await post({ jsonrpc: "2.0", id: 1, method: "initialize" });
    expect(init.status).toBe(200);
    expect(await init.json()).toMatchObject({ id: 1, result: { serverInfo: { name: "return-radar" } } });
    const list = await post({ jsonrpc: "2.0", id: 2, method: "tools/list" });
    expect(await list.json()).toMatchObject({ result: { tools: [{ name: "return_deadline" }] } });
  });

  it("returns 202 for a notification, 400 for garbage, 405 for GET", async () => {
    expect((await post({ jsonrpc: "2.0", method: "notifications/initialized" })).status).toBe(202);
    expect((await post("not json")).status).toBe(400);
    expect(GET().status).toBe(405);
  });
});
