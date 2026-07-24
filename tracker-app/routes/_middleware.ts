import { FreshContext } from "fresh";
import { getTranslator } from "../utils/i18n.ts";
import { State } from "../utils.ts";

export async function handler(ctx: FreshContext<State>) {
  const lang = ctx.url.searchParams.get("lang") || "en";
  ctx.state.lang = lang;
  ctx.state.t = getTranslator(lang);

  return await ctx.next();
}
