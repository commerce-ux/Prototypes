import { Divider, Stack } from '@cimpress-ui/react';
import { type ReactNode } from 'react';

type MetaItem = ReactNode | { node: ReactNode; optional: true };

const isOptional = (i: MetaItem): i is { node: ReactNode; optional: true } => !!i && typeof i === 'object' && 'optional' in i;

/** Inline metadata separated by vertical dividers, as in the Figma rows. Optional items hide when the row is narrow. */
export function MetaRow({ items, gap = 8 }: { items: MetaItem[]; gap?: 4 | 8 | 12 | 16 }) {
  const shown = items.filter(Boolean);
  return (
    <Stack gap={gap} direction="horizontal" align="center" wrap>
      {shown.map((item, i) => (
        <span key={i} className="meta-item" data-optional={isOptional(item)}>
          {isOptional(item) ? item.node : item}
          {i < shown.length - 1 && <Divider orientation="vertical" UNSAFE_className="meta-divider" />}
        </span>
      ))}
    </Stack>
  );
}
