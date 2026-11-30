/**
 * `@antfabric/ui-react/templates`: whole frames composed from the kit's public entries, for an app to start from. Not part of the root:
 * an app that never imports a template carries none. A template is a consumer of the kit (it imports only the root, `./data`, `./shell`
 * and `./chat`, which `pnpm check code` holds), so its source is also the recipe an app copies when it outgrows it.
 */

export * from "./workspace-shell";
