import { createDefine } from "fresh";
import { type Translator } from "./utils/i18n.ts";

// This specifies the type of "ctx.state" which is used to share
// data among middlewares, layouts and routes.
export interface State {
  lang: string;
  t: Translator;
}

export const define = createDefine<State>();
