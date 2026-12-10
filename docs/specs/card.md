# Card

A section with optional header and footer surrounding required content.

## Props

- `title`, `description`: optional header text.
- `action`: optional header content.
- `children`: card content.
- `footer`: optional footer content.
- `class`: additional class for the outer section.
- `headerClass`, `contentClass`, `footerClass`: additional classes on the corresponding elements. These augment default classes; CSS cascade determines precedence for conflicting declarations.

## Rendering and accessibility

- Render a header only when a title, description, or action is provided.
- Render a footer only when footer content is provided.
- Preserve the section, header, heading, content, and footer semantics. Class props do not create absent sections.
- Class props react to changes without losing default classes.
