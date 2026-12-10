# App layout

## AppHeader and AppFooter

Both are independent, non-scrolling chrome regions. AppHeader renders a native
`header`, AppFooter a native `footer`. They accept optional `children` for the
leading content, `actions` for trailing controls, and `class` for root styling.
Contents wrap on narrow screens; controls keep their own keyboard behavior.
Both regions use surface, ink, spacing, and border tokens.

## Screen

Screen composes optional `sidebar`, `header`, and `footer` JSX slots with a
required `children` slot. Supply Sidebar, AppHeader, and AppFooter directly.
Screen fills the height of its parent, which must provide a definite height
(e.g. `h-dvh`). The sidebar sits to the left on desktop and above the content
column on mobile, retaining Sidebar's existing drawer and collapse behavior.
The content column is shrinkable and only the central content region scrolls.
Header and footer remain in flow outside the scroll region, so they never
cover its content. Slots can be omitted independently.

`class` and `contentClass` customize the root and scrolling content respectively.
`contentAs` defaults to `main`; use `section` when embedding a Screen in an
existing main landmark, and `contentLabel` to name the content region.
Screen introduces no navigation state, overlay, or keyboard handlers.

## Fixture

A workspace preview with a selectable sidebar, a title and reset action in the
header, and a footer reporting the current section. Check expanded and collapsed
rails, mobile drawer selection and Escape, and scrolling with both chrome regions
visible. Also check an embedded screen without a sidebar or footer.
