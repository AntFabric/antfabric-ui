/**
 * Lets Node render the React Native kit the way the catalogue does: `react-native` is
 * react-native-web, lucide's native icons are its DOM ones, and react-native-svg and the linear-gradient
 * packages are the stubs in src/preview/stubs. Loaded with `tsx --import`.
 *
 * The hooks are the synchronous kind (`registerHooks`), not `register`: react-native-gifted-charts is CommonJS, and
 * its `require("react-native")` only reaches react-native-web through a hook that sees `require` as well as `import`.
 *
 * Then Uniwind's (`uniwind/hooks.mjs`), registered last so it runs first: Uniwind's native runtime from its source, and Uniwind's
 * className wrappers as `react-native` for the class-styled phone files only. A 1.2 component resolves exactly as before.
 */
import { registerHooks } from "node:module";
import { resolve } from "./native-hooks.mjs";
import { resolve as uniwind } from "./uniwind/hooks.mjs";

registerHooks({ resolve });
registerHooks({ resolve: uniwind });
