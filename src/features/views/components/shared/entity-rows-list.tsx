import { KeyboardEvent, ReactNode, useEffect, useRef } from 'react';
import './entity-rows-list.css';

interface EntityRowsListProps {
  /** One per entity being added, the last one empty for the next. */
  children: ReactNode[];
}

export function EntityRowsList({ children }: Readonly<EntityRowsListProps>) {
  const listRef = useRef<HTMLDivElement>(null);
  const previousCount = useRef(children.length);

  // Adding one opens an empty row at the end: keep it in sight.
  useEffect(() => {
    if (children.length > previousCount.current) {
      const newRow = listRef.current?.lastElementChild;
      newRow?.scrollIntoView({ block: 'nearest' });
      const isTyping = document.activeElement instanceof HTMLInputElement;
      if (isTyping) newRow?.querySelector('input')?.focus();
    }
    previousCount.current = children.length;
  }, [children.length]);

  const addWithEnter = (e: KeyboardEvent) => {
    const { target } = e;
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || !(target instanceof HTMLInputElement)) {
      return;
    }
    const row = Array.from(listRef.current?.children ?? []).find((r) => r.contains(target));
    const addButton = row?.querySelector<HTMLButtonElement>('[data-add-row]');
    if (!addButton) return;
    e.preventDefault();
    addButton.click();
  };

  return (
    <div className="entity-rows" ref={listRef} onKeyDown={addWithEnter}>
      {children}
    </div>
  );
}
