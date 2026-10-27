# Architecture

## Folders

| Folder | Purpose |
| --- | --- |
| `src/` | Application |
| `database/` | Persistence |
| `public/` | Assets |
| `scripts/` | Tooling |
| `src/actions/` | Data |
| `src/app/` | Routing |
| `src/components/` | Reuse |
| `src/constants/` | Definitions |
| `src/hooks/` | Behavior |
| `src/theme/` | Appearance |
| `src/app/layout-composition/` | Shell |

Theme styles live directly under `src/theme/app-theme/` and
`src/theme/mainframe-theme/`. The Tailwind entry and Ant Design reset sit
alongside them in `src/theme/`.

## Pages And Composition

- `src/app/layout.tsx` assembles the shared app shell.
- Each route's `page.tsx` loads data and composes its page.
- Each page's `composition/` contains its page-specific components and helpers.
- `src/components/` contains reusable components shared across pages.

Composition subfolders group related responsibilities, not every parent-child
relationship:

| Subfolder | Contents |
| --- | --- |
| `forms/` | Forms, fields, transformers, and confirmation workflows |
| `grid/` | Grid views, cards, and grid preferences |
| `list/` | List views and collapsible entries |
| `table/` | Tables and table-specific components |
| `selection/` | Selection state, counts, and bulk-action controls |

Create only the folders a page needs. Page-wide filters and components shared
between views stay at the composition root. Keep CSS modules beside their components.

## Entry Points

Where a subfolder has one clear parent component, name that
component `index.tsx`. It should be the actual composing component, not a barrel
that re-exports every file. Keep its descriptive component name and keep supporting
components and CSS modules in named files.

For example, `thursdays/composition/forms/index.tsx` exports `ThursdayForm`:

```text
ThursdayForm (index.tsx)
  ThursdaySection
  ProductionsSection
    ProductionForm
      PresentationsField
```

Consumers import from `@/app/thursdays/composition/forms`. Independent
workflows, such as a delete confirmation, remain named components and do not
need to connect through that parent.

Folders such as `selection/` have several independent consumers rather than one
parent component, so they keep named files without an `index.tsx`.

## Form Layout

`src/components/form/` provides `Form`, `FormStack`, `FormField`, and `FormActions`
for shared field, section, label/error, and action spacing. People, Semester, and
Thursday add/edit forms use these components. `FieldError` lives inside this
folder and is rendered by `FormField`.

These components only own layout. React Hook Form, validation rules, submission,
and domain-specific arrangements remain in composition. New productions and
presentations are inserted at the start of their respective draft arrays.
