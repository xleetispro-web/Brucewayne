export interface ChatSubPanelRecord {
  id: string;
  panelCode: string;
  managerName: string;
  roleNote: string;
  accessKey: string;
  scope: 'chat_only';
  status: 'active' | 'closed';
  createdBy: string;
  createdAtIso: string;
  updatedAtIso: string;
  lastActiveIso: string;
  repliesCount: number;
}

export interface CreateSubPanelInput {
  managerName: string;
  roleNote?: string;
  panelCode?: string;
  accessKey?: string;
  createdBy?: string;
}

export type SubPanelAuthResult =
  | { ok: true; panel: ChatSubPanelRecord }
  | { ok: false; reason: 'invalid' | 'closed'; message: string };

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomToken(length: number): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return out;
}

export function generateSubPanelCode(): string {
  return `CHAT-${randomToken(4)}`;
}

export function generateSubPanelAccessKey(): string {
  return `RM-${randomToken(4)}-${randomToken(4)}`;
}

export function normalizePanelCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 24);
}

export function validateCreateSubPanelInput(input: CreateSubPanelInput): string | null {
  const cleanName = input.managerName.trim();
  if (cleanName.length < 2 || cleanName.length > 80) {
    return 'Please enter a valid Chat Manager name (2 to 80 characters).';
  }
  const cleanCode = normalizePanelCode(input.panelCode || '');
  if (cleanCode.length < 4 || cleanCode.length > 24) {
    return 'Panel Code must be 4 to 24 letters/numbers (e.g. CHAT-4829).';
  }
  const cleanKey = (input.accessKey || '').trim();
  if (cleanKey.length < 4 || cleanKey.length > 48) {
    return 'Access Passkey must be 4 to 48 characters.';
  }
  if ((input.roleNote || '').trim().length > 120) {
    return 'Shift / Role note must be 120 characters or fewer.';
  }
  return null;
}

export function buildChatSubPanelRecord(input: CreateSubPanelInput): ChatSubPanelRecord {
  const nowIso = new Date().toISOString();
  const cleanCode = normalizePanelCode(input.panelCode || generateSubPanelCode());
  const cleanKey = (input.accessKey || generateSubPanelAccessKey()).trim().slice(0, 48);
  const cleanName = input.managerName.trim().slice(0, 80);
  const cleanNote = (input.roleNote || 'Live Chat Support Desk').trim().slice(0, 120);
  const cleanCreator = (input.createdBy || 'main_admin').trim().slice(0, 128);

  return {
    id: `subpanel_${Date.now()}_${randomToken(4).toLowerCase()}`,
    panelCode: cleanCode,
    managerName: cleanName,
    roleNote: cleanNote || 'Live Chat Support Desk',
    accessKey: cleanKey,
    scope: 'chat_only',
    status: 'active',
    createdBy: cleanCreator || 'main_admin',
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
    lastActiveIso: '',
    repliesCount: 0,
  };
}

export function authenticateSubPanel(
  panels: ChatSubPanelRecord[],
  panelCodeInput: string,
  accessKeyInput: string
): SubPanelAuthResult {
  const cleanCode = normalizePanelCode(panelCodeInput);
  const cleanKey = accessKeyInput.trim();

  if (!cleanCode || !cleanKey) {
    return {
      ok: false,
      reason: 'invalid',
      message: 'Please enter both your Panel Code and Access Passkey.',
    };
  }

  const matched = panels.find(
    (p) => normalizePanelCode(p.panelCode) === cleanCode && p.accessKey === cleanKey
  );

  if (!matched) {
    return {
      ok: false,
      reason: 'invalid',
      message: 'Invalid Panel Code or Access Passkey. Check the credentials shared by Main Admin.',
    };
  }

  if (matched.status !== 'active') {
    return {
      ok: false,
      reason: 'closed',
      message:
        'This Chat Manager Sub-Panel has been closed by Main Admin. Contact Main Admin to reopen access.',
    };
  }

  return { ok: true, panel: matched };
}

export function findActiveSubPanelById(
  panels: ChatSubPanelRecord[],
  panelId: string | null
): ChatSubPanelRecord | null {
  if (!panelId) return null;
  const found = panels.find((p) => p.id === panelId);
  if (!found || found.status !== 'active') return null;
  return found;
}

export function isChatSubPanelRoute(pathname: string, hash: string): boolean {
  const cleanPath = (pathname || '').toLowerCase();
  const cleanHash = (hash || '').toLowerCase();
  return (
    cleanPath === '/chat-panel' ||
    cleanPath.startsWith('/chat-panel/') ||
    cleanHash === '#/chat-panel' ||
    cleanHash.startsWith('#/chat-panel/')
  );
}

export function extractSubPanelCodeFromRoute(pathname: string, hash: string): string {
  const pathMatch = (pathname || '').match(/^\/chat-panel\/([a-zA-Z0-9_-]+)/i);
  if (pathMatch?.[1]) {
    return normalizePanelCode(pathMatch[1]);
  }
  const hashMatch = (hash || '').match(/^#\/chat-panel\/([a-zA-Z0-9_-]+)/i);
  if (hashMatch?.[1]) {
    return normalizePanelCode(hashMatch[1]);
  }
  return '';
}

export function buildSubPanelShareUrl(origin: string, panelCode: string): string {
  const cleanOrigin = (origin || '').replace(/\/+$/, '');
  const cleanCode = normalizePanelCode(panelCode);
  return `${cleanOrigin}/#/chat-panel/${cleanCode}`;
}

export function buildSubPanelInviteText(origin: string, panel: ChatSubPanelRecord): string {
  const url = buildSubPanelShareUrl(origin, panel.panelCode);
  return [
    `Rentmojo Chat Manager Sub-Panel Access`,
    `Manager: ${panel.managerName}`,
    `Access Scope: Live Customer Chats Only`,
    `Login Link: ${url}`,
    `Panel Code: ${panel.panelCode}`,
    `Access Passkey: ${panel.accessKey}`,
  ].join('\n');
}
