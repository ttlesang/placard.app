import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { listItems } from '@/db/items';
import type { Item, ItemStatus } from '@/domain/types';

/** Loads items with the given statuses and reloads them each time the screen gets focus. */
export function useItems(statuses: ItemStatus[]) {
  const db = useSQLiteContext();
  const [items, setItems] = useState<Item[]>([]);
  const key = statuses.join(',');

  const reload = useCallback(async () => {
    setItems(await listItems(db, key.split(',') as ItemStatus[]));
  }, [db, key]);

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { items, reload };
}
