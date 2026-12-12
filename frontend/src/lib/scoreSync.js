import { readStorage, writeStorage } from './gameStorage.js';
import { API_BASE_URL } from './api.js';

const API_ROOT = API_BASE_URL.endsWith('/api')
  ? API_BASE_URL
  : `${API_BASE_URL}/api`;

function getInstallationId() {
  let installationId = readStorage('guest-installation-id', '');
  if (!installationId) {
    installationId = window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    writeStorage('guest-installation-id', installationId);
  }
  return installationId;
}

export async function getGuestToken(forceRefresh = false) {
  const savedToken = readStorage('guest-token', '');
  if (savedToken && !forceRefresh) return savedToken;

  const response = await fetch(`${API_ROOT}/auth/guest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ installationId: getInstallationId() }),
  });
  if (!response.ok) throw new Error('Guest profile could not be created');

  const payload = await response.json();
  writeStorage('guest-token', payload.token);
  writeStorage('guest-user', payload.user);
  return payload.token;
}

let syncTask = null;
let syncRequested = false;

// Called on app start and whenever the browser reports a restored connection.
export function syncPendingScores() {
  if (!navigator.onLine) return Promise.resolve();
  if (syncTask) {
    syncRequested = true;
    return syncTask;
  }
  syncTask = sendPendingScores().finally(() => {
    syncTask = null;
    if (syncRequested && navigator.onLine) {
      syncRequested = false;
      return syncPendingScores();
    }
    syncRequested = false;
    return undefined;
  });
  return syncTask;
}

async function sendPendingScores() {
  try {
    let token = await getGuestToken();
    let pending = readStorage('score-sync-outbox', []);
    if (!Array.isArray(pending)) pending = [];

    while (pending.length > 0) {
      // Keep each request within the backend's small batch limit.
      const batch = pending.slice(0, 100);
      const makeSyncRequest = accessToken => fetch(`${API_ROOT}/scores/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ scores: batch }),
      });
      let response = await makeSyncRequest(token);

      if (response.status === 401) {
        token = await getGuestToken(true);
        response = await makeSyncRequest(token);
      }
      if (!response.ok) throw new Error('Score sync failed');

      const sentIds = new Set(batch.map(score => score.sessionId));
      const currentOutbox = readStorage('score-sync-outbox', []);
      pending = (Array.isArray(currentOutbox) ? currentOutbox : []).filter(
        score => !sentIds.has(score.sessionId),
      );
      writeStorage('score-sync-outbox', pending);
    }
  } catch {
    // Keep the outbox on this device. A later online event will retry it.
  }
}

export async function fetchGuestLeaderboard(gameKey) {
  if (!navigator.onLine) throw new Error('Leaderboard needs an internet connection');
  const token = await getGuestToken();
  const url = `${API_ROOT}/scores/leaderboard?gameKey=${encodeURIComponent(gameKey)}`;
  let response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (response.status === 401) {
    const freshToken = await getGuestToken(true);
    response = await fetch(url, {
      headers: { Authorization: `Bearer ${freshToken}` },
    });
  }
  if (!response.ok) throw new Error('Leaderboard could not be loaded');
  return response.json();
}
