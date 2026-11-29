import test from 'node:test';
import assert from 'node:assert/strict';
import {
  authenticateSubPanel,
  buildChatSubPanelRecord,
  buildSubPanelInviteText,
  buildSubPanelShareUrl,
  extractSubPanelCodeFromRoute,
  findActiveSubPanelById,
  isChatSubPanelRoute,
  validateCreateSubPanelInput,
} from './subPanelHelpers';

test('buildChatSubPanelRecord enforces chat_only scope, active initial status, and normalized code', () => {
  const err = validateCreateSubPanelInput({
    managerName: 'A',
    panelCode: '12',
    accessKey: '12',
  });
  assert.ok(err);

  const validErr = validateCreateSubPanelInput({
    managerName: 'Priya Verma',
    roleNote: 'Evening Shift Support',
    panelCode: 'chat-2041',
    accessKey: 'RM-9K2P-44XQ',
  });
  assert.equal(validErr, null);

  const record = buildChatSubPanelRecord({
    managerName: 'Priya Verma',
    roleNote: 'Evening Shift Support',
    panelCode: 'chat-2041',
    accessKey: 'RM-9K2P-44XQ',
    createdBy: 'xleetispro@gmail.com',
  });

  assert.equal(record.scope, 'chat_only');
  assert.equal(record.status, 'active');
  assert.equal(record.panelCode, 'CHAT-2041');
  assert.equal(record.repliesCount, 0);
});

test('authenticateSubPanel allows active panels and blocks closed or wrong-credential panels', () => {
  const activePanel = buildChatSubPanelRecord({
    managerName: 'Rohan Mehta',
    panelCode: 'CHAT-1102',
    accessKey: 'RM-PASS-1102',
  });
  const closedPanel = {
    ...buildChatSubPanelRecord({
      managerName: 'Kiran Nair',
      panelCode: 'CHAT-9901',
      accessKey: 'RM-PASS-9901',
    }),
    status: 'closed' as const,
  };

  const panels = [activePanel, closedPanel];

  const success = authenticateSubPanel(panels, 'chat-1102', 'RM-PASS-1102');
  assert.equal(success.ok, true);
  if (success.ok) {
    assert.equal(success.panel.id, activePanel.id);
    assert.equal(success.panel.scope, 'chat_only');
  }

  const closedAttempt = authenticateSubPanel(panels, 'CHAT-9901', 'RM-PASS-9901');
  assert.equal(closedAttempt.ok, false);
  if (!closedAttempt.ok) {
    assert.equal(closedAttempt.reason, 'closed');
  }

  const wrongKey = authenticateSubPanel(panels, 'CHAT-1102', 'WRONG-KEY');
  assert.equal(wrongKey.ok, false);
  if (!wrongKey.ok) {
    assert.equal(wrongKey.reason, 'invalid');
  }
});

test('findActiveSubPanelById immediately revokes access when a sub-panel is closed or deleted', () => {
  const panel = buildChatSubPanelRecord({
    managerName: 'Ananya Desk',
    panelCode: 'CHAT-5511',
    accessKey: 'RM-KEY-5511',
  });

  assert.equal(findActiveSubPanelById([panel], panel.id)?.id, panel.id);
  assert.equal(findActiveSubPanelById([{ ...panel, status: 'closed' }], panel.id), null);
  assert.equal(findActiveSubPanelById([], panel.id), null);
});

test('route detection and shareable link builders parse /chat-panel and #/chat-panel URLs cleanly', () => {
  assert.equal(isChatSubPanelRoute('/chat-panel', ''), true);
  assert.equal(isChatSubPanelRoute('/chat-panel/CHAT-8812', ''), true);
  assert.equal(isChatSubPanelRoute('/', '#/chat-panel/CHAT-8812'), true);
  assert.equal(isChatSubPanelRoute('/admin', ''), false);

  assert.equal(extractSubPanelCodeFromRoute('/chat-panel/chat-8812', ''), 'CHAT-8812');
  assert.equal(extractSubPanelCodeFromRoute('/', '#/chat-panel/chat-4421'), 'CHAT-4421');

  const panel = buildChatSubPanelRecord({
    managerName: 'Neha Singh',
    panelCode: 'CHAT-7710',
    accessKey: 'RM-7710-KEY',
  });
  const shareUrl = buildSubPanelShareUrl('https://rentmojo.app/', panel.panelCode);
  assert.equal(shareUrl, 'https://rentmojo.app/#/chat-panel/CHAT-7710');

  const invite = buildSubPanelInviteText('https://rentmojo.app', panel);
  assert.ok(invite.includes('Live Customer Chats Only'));
  assert.ok(invite.includes('CHAT-7710'));
  assert.ok(invite.includes('RM-7710-KEY'));
});
