export interface IdentifiableRecord {
  id: string;
}

export interface AdminCollectionCounts {
  liveChats: number;
  orders: number;
  kycList: number;
  customerAccounts: number;
  userLogs: number;
  notifications: number;
  visitorLogs: number;
  chatSubPanels: number;
  products: number;
}

export type AdminCleanupTarget = keyof AdminCollectionCounts | 'all_operational';

export interface AdminCleanupRow {
  key: keyof AdminCollectionCounts;
  label: string;
  description: string;
  count: number;
}

/**
 * Pure helper to remove a single item by ID without mutating the source array.
 */
export function removeRecordById<T extends IdentifiableRecord>(
  items: readonly T[],
  targetId: string
): T[] {
  return items.filter((item) => item.id !== targetId);
}

/**
 * Resolves which item ID should stay selected after deleting a record from a master-detail view.
 */
export function resolveNextSelectedIdAfterDelete<T extends IdentifiableRecord>(
  remainingItems: readonly T[],
  currentSelectedId: string,
  deletedId: string
): string {
  if (
    currentSelectedId &&
    currentSelectedId !== deletedId &&
    remainingItems.some((item) => item.id === currentSelectedId)
  ) {
    return currentSelectedId;
  }
  return remainingItems[0]?.id || '';
}

/**
 * Merges newly deleted IDs into a bounded unique array for persistent suppression
 * against stale Firestore offline caches or demo seed resurrection.
 */
export function mergeDeletedIds(
  existingDeletedIds: readonly string[],
  newlyDeletedIds: readonly string[],
  maxEntries = 1000
): string[] {
  const seen = new Set<string>();
  const combined: string[] = [];

  for (const id of newlyDeletedIds) {
    const clean = id.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      combined.push(clean);
    }
  }

  for (const id of existingDeletedIds) {
    const clean = id.trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      combined.push(clean);
    }
  }

  return combined.slice(0, maxEntries);
}

/**
 * Removes an ID from the deleted suppression list (e.g., if a document is recreated).
 */
export function unmarkDeletedId(
  existingDeletedIds: readonly string[],
  restoredId: string
): string[] {
  return existingDeletedIds.filter((id) => id !== restoredId);
}

/**
 * Filters out any items whose IDs have been marked deleted.
 */
export function filterOutDeletedIds<T extends IdentifiableRecord>(
  items: readonly T[],
  deletedIds: ReadonlySet<string>
): T[] {
  if (deletedIds.size === 0) return [...items];
  return items.filter((item) => !deletedIds.has(item.id));
}

/**
 * Splits large collections into manageable async delete batches.
 */
export function chunkIdsForBatchDelete(ids: readonly string[], chunkSize = 25): string[][] {
  const size = Math.max(1, Math.floor(chunkSize));
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += size) {
    chunks.push(ids.slice(i, i + size));
  }
  return chunks;
}

/**
 * Builds an overview list of all growing Admin collections and their current record counts.
 */
export function buildAdminDataCleanupRows(counts: AdminCollectionCounts): AdminCleanupRow[] {
  return [
    {
      key: 'liveChats',
      label: 'Live Customer Chats (Laxmi)',
      description: 'Customer support threads, enquiries, and conversation histories.',
      count: counts.liveChats,
    },
    {
      key: 'orders',
      label: 'Orders & Payment Receipts',
      description: 'Rental orders, payment proofs, and live tracking records.',
      count: counts.orders,
    },
    {
      key: 'kycList',
      label: 'KYC Submissions',
      description: 'Uploaded Aadhaar & PAN photos, numbers, and verification remarks.',
      count: counts.kycList,
    },
    {
      key: 'customerAccounts',
      label: 'Registered Customer Accounts',
      description: 'Customer profiles, login credentials, and IP records.',
      count: counts.customerAccounts,
    },
    {
      key: 'userLogs',
      label: 'Activity Audit Logs',
      description: 'Chronological storefront, checkout, and admin audit events.',
      count: counts.userLogs,
    },
    {
      key: 'notifications',
      label: 'Customer Notifications',
      description: 'Dispatched order, shipping, KYC, and promotional alerts.',
      count: counts.notifications,
    },
    {
      key: 'visitorLogs',
      label: 'Visitor IP Logs',
      description: 'Tracked storefront visitor IP addresses, browsers, and paths.',
      count: counts.visitorLogs,
    },
    {
      key: 'chatSubPanels',
      label: 'Chat Manager Sub-Panels',
      description: 'Dedicated chat-only sub-panel credentials for support agents.',
      count: counts.chatSubPanels,
    },
    {
      key: 'products',
      label: 'Rental Catalog Products',
      description: 'Inventory SKUs, monthly pricing plans, and stock quantities.',
      count: counts.products,
    },
  ];
}

export function countOperationalRecords(counts: AdminCollectionCounts): number {
  return (
    counts.liveChats +
    counts.orders +
    counts.kycList +
    counts.customerAccounts +
    counts.userLogs +
    counts.notifications +
    counts.visitorLogs
  );
}
