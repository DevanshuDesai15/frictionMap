# PreparationChecklist

A client component that shows a preparation checklist, its progress, and a "Reset checklist" button. Progress is kept in `localStorage`, so it lasts across visits on the same browser and is never sent to the server.

## Usage

```tsx
import PreparationChecklist from '@/components/preparation-checklist';

<PreparationChecklist
  processId="security-deposit"
  items={[
    { id: 'lease', label: 'Lease and deposit receipt', description: 'Keep the signed copy.' },
    { id: 'photos', label: 'Dated move-in and move-out photos' },
    { id: 'surrender', label: 'Record of surrendering the property' },
    { id: 'address', label: 'Written forwarding address' },
  ]}
/>
```

It's a `'use client'` component, so you can render it from a server or client page.

## Behaviour

- **Storage key:** `frictionmap:checklist:v1:<processId>`. The value is a JSON array of checked item IDs. If the stored format ever changes, bump `v1` and old data will be ignored.
- **Item IDs must be stable.** Progress is saved by `id`, not by position or label. You can rename a label without losing progress. If you remove an item, its saved ID is ignored and then dropped on the next save. New items start unchecked.
- **Storage unavailable** (private mode, blocked cookies, quota full): the checklist still works for the current page, and the note switches to say progress won't be saved.
- **Bad saved data** (invalid JSON, wrong shape, non-string entries) is treated as nothing checked.
- **Hydration:** the server renders everything unchecked, and saved progress loads after mount. Checked items may appear a moment after the page loads.
- **Accessibility:** it uses native checkboxes with `<label>`s, so Tab, Shift+Tab and Space work. Descriptions are linked with `aria-describedby`. Progress is announced through a polite `role="status"` region. The `<progress>` bar's accessible name comes from the title and the count.

## Swapping it into `/explore`

The Prepare tab in `app/explore/page.tsx` has an inline checklist that is only kept for the current visit. Not changed here, because Codex owns that page. To switch it over, replace the `.map(...)` of `<label className="checklist">` and the "N of 4 ready" text with the usage above, using `processId` set to the process slug.

## Tests

```bash
npx tsx --test tests/preparation-checklist.test.tsx
```

This isn't part of `npm test` yet, because package files are off-limits on this branch. To include it, add the file to the `test` script.
