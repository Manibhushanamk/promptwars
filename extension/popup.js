document.addEventListener('DOMContentLoaded', () => {
  const feedCountEl = document.getElementById('feed-count');
  const feedListEl = document.getElementById('feed-list');
  const btnSync = document.getElementById('btn-sync');
  const btnOpenApp = document.getElementById('btn-open-app');

  function renderFeedItems(items) {
    feedCountEl.textContent = items.length;

    if (!items.length) {
      feedListEl.innerHTML = `
        <div class="empty-state">
          No video watch history captured yet.<br/>
          Watch YouTube Shorts or Reels in your browser to test live feed capture!
        </div>
      `;
      return;
    }

    feedListEl.innerHTML = items.map(item => `
      <div class="feed-item">
        <span class="feed-title">${item.title}</span>
        <span class="cat-tag">${item.category}</span>
      </div>
    `).join('');
  }

  // Fetch watched items from background script
  chrome.runtime.sendMessage({ type: 'GET_WATCHED_ITEMS' }, (response) => {
    if (response && response.items) {
      renderFeedItems(response.items);
    }
  });

  // Open Prompt Wars Analyze page
  btnSync.addEventListener('click', () => {
    chrome.tabs.create({ url: 'http://localhost:5173/analyze' });
  });

  // Open Prompt Wars Dashboard
  btnOpenApp.addEventListener('click', () => {
    chrome.tabs.create({ url: 'http://localhost:5173' });
  });
});
