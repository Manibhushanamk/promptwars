/**
 * Prompt Wars Web Extension — Background Service Worker
 * Receives watched video events, manages local extension storage, and syncs with Prompt Wars Backend API.
 */

const API_SYNC_URL = 'http://localhost:3001/api/recommend/upload';

// Listen for messages from content.js and popup.js
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ADD_WATCHED_ITEM') {
    saveAndSyncWatchedItem(message.item)
      .then(res => sendResponse({ success: true, synced: res }))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true; // Keeps channel open for async response
  }

  if (message.type === 'GET_WATCHED_ITEMS') {
    getStoredWatchedItems()
      .then(items => sendResponse({ items }))
      .catch(err => sendResponse({ items: [] }));
    return true;
  }

  if (message.type === 'CLEAR_WATCHED_ITEMS') {
    chrome.storage.local.set({ watchedFeed: [] }, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});

async function getStoredWatchedItems() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['watchedFeed'], (result) => {
      resolve(result.watchedFeed || []);
    });
  });
}

async function saveAndSyncWatchedItem(newItem) {
  const items = await getStoredWatchedItems();
  const existingIndex = items.findIndex(i => i.id === newItem.id);

  if (existingIndex >= 0) {
    items[existingIndex] = { ...items[existingIndex], ...newItem };
  } else {
    items.unshift(newItem);
  }

  // Keep top 50 watched items
  const trimmedItems = items.slice(0, 50);

  // Save to Chrome local storage
  await new Promise((resolve) => {
    chrome.storage.local.set({ watchedFeed: trimmedItems }, resolve);
  });

  // Attempt sync to Prompt Wars Backend API (http://localhost:3001)
  try {
    const response = await fetch(API_SYNC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reels: trimmedItems })
    });
    if (response.ok) {
      const data = await response.json();
      console.log('🧬 [Prompt Wars Extension] Synced feed items with backend:', data);
      return true;
    }
  } catch (e) {
    console.warn('🧬 [Prompt Wars Extension] Backend server offline or unreachable at http://localhost:3001');
  }

  return false;
}
