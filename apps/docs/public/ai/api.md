# nearui API reference index

This index links to the current `main` branch. The declarations included in your installed npm package are authoritative for its version. Packages are in alpha; lock the versions and review changes before upgrading.

## Public packages

- [`@nearui/solid` package exports](https://github.com/evofasthq/nearui/blob/main/packages/solid/package.json): root, `./ui`, and the supported chat component subpaths. Import only paths listed under `exports`.
- [Solid root exports](https://github.com/evofasthq/nearui/blob/main/packages/solid/src/index.ts) and [UI exports](https://github.com/evofasthq/nearui/blob/main/packages/solid/src/ui/index.ts): component names and links to their source files. Each component's exported props type describes its API.
- [`@nearui/core` exports](https://github.com/evofasthq/nearui/blob/main/packages/core/src/index.ts) and [package subpaths](https://github.com/evofasthq/nearui/blob/main/packages/core/package.json): framework-independent functions and types.
- [`@nearui/tokens` exports](https://github.com/evofasthq/nearui/blob/main/packages/tokens/package.json): CSS, theme schema, and token metadata. Token values live in [tokens.css](https://github.com/evofasthq/nearui/blob/main/packages/tokens/tokens.css).

## Component behavior

[Component specifications](https://github.com/evofasthq/nearui/tree/main/docs/specs) define behavior for the documented subset. The [spec index](https://github.com/evofasthq/nearui/blob/main/docs/specs/README.md) maps each spec to its Solid implementation. Some components have no separate spec; use their exported props types and implementation. The visual docs site has additional interactive examples but requires JavaScript.

## Customization

Many components expose `class` and optional part-specific `*Class` props. Their targets differ per component; inspect the relevant exported props type and spec. Added classes do not remove defaults, and conflicting CSS declarations follow the cascade rather than class attribute order. Compound components may instead accept `class` on each part.

[Installation and theming](./guide.md) explains stylesheet setup and theme overrides.
