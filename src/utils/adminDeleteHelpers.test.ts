import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdminDataCleanupRows,
  chunkIdsForBatchDelete,
  countOperationalRecords,
  filterOutDeletedIds,
  mergeDeletedIds,
  removeRecordById,
  resolveNextSelectedIdAfterDelete,
  unmarkDeletedId,
} from './adminDeleteHelpers';

describe('adminDeleteHelpers', () => {
  it('removes a single record by ID without mutating the original array', () => {
    const items = [{ id: 'a', name: 'One' }, { id: 'b', name: 'Two' }, { id: 'c', name: 'Three' }];
    const result = removeRecordById(items, 'b');

    assert.deepEqual(
      result.map((r) => r.id),
      ['a', 'c']
    );
    assert.equal(items.length, 3);
  });

  it('resolves the next selected chat ID cleanly after deleting active or non-active chat', () => {
    const remaining = [{ id: 'chat_2' }, { id: 'chat_3' }];

    assert.equal(resolveNextSelectedIdAfterDelete(remaining, 'chat_2', 'chat_1'), 'chat_2');
    assert.equal(resolveNextSelectedIdAfterDelete(remaining, 'chat_1', 'chat_1'), 'chat_2');
    assert.equal(resolveNextSelectedIdAfterDelete([], 'chat_1', 'chat_1'), '');
  });

  it('merges, deduplicates, filters, and unmarks suppressed deleted IDs', () => {
    const merged = mergeDeletedIds(['id_1', 'id_2'], ['id_2', 'id_3', '  ']);
    assert.deepEqual(merged, ['id_2', 'id_3', 'id_1']);

    const filtered = filterOutDeletedIds(
      [{ id: 'id_1' }, { id: 'id_3' }, { id: 'id_4' }],
      new Set(merged)
    );
    assert.deepEqual(filtered, [{ id: 'id_4' }]);

    const restored = unmarkDeletedId(merged, 'id_3');
    assert.deepEqual(restored, ['id_2', 'id_1']);
  });

  it('chunks IDs into bounded batches for Firestore deletion', () => {
    const chunks = chunkIdsForBatchDelete(['1', '2', '3', '4', '5'], 2);
    assert.deepEqual(chunks, [['1', '2'], ['3', '4'], ['5']]);
    assert.deepEqual(chunkIdsForBatchDelete([], 25), []);
  });

  it('summarizes growing admin collections and operational record counts', () => {
    const counts = {
      liveChats: 4,
      orders: 3,
      kycList: 2,
      customerAccounts: 5,
      userLogs: 12,
      notifications: 6,
      visitorLogs: 9,
      chatSubPanels: 1,
      products: 18,
    };

    const rows = buildAdminDataCleanupRows(counts);
    assert.equal(rows.length, 9);
    assert.equal(rows[0].key, 'liveChats');
    assert.equal(rows[0].count, 4);
    assert.equal(countOperationalRecords(counts), 41);
  });
});
