import { Handlers } from "fresh/server.ts";
import { assetDao } from "../../../db/index.ts";

export const handler: Handlers = {
  async POST(req, ctx) {
    const { isin } = ctx.params;
    const body = await req.json();

    if (typeof body.name !== "string" || !body.name.trim()) {
      return new Response("Invalid name", { status: 400 });
    }

    try {
      assetDao.updateAssetName(isin, body.name.trim());
      return new Response(JSON.stringify({ success: true }), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (e) {
      console.error(e);
      return new Response("Internal Server Error", { status: 500 });
    }
  },
};
