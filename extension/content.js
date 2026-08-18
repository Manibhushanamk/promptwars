/**
 * Prompt Wars Web Extension — Content Script
 * Monitors YouTube Shorts, Instagram Reels, and TikTok video watching in real-time.
 */

console.log('🧬 [Prompt Wars Extension] Feed Monitor initialized on', window.location.host);

let currentObservedVideoId = null;
let watchStartTime = 0;

function inferCategoryFromTitle(title) {
  const t = (title || '').toLowerCase();
  if (t.includes('java') || t.includes('spring') || t.includes('jvm')) return 'Java';
  if (t.includes('ai') || t.includes('llm') || t.includes('gpt') || t.includes('rag') || t.includes('neural') || t.includes('machine learning')) return 'AI';
  if (t.includes('system design') || t.includes('architecture') || t.includes('hld') || t.includes('load balancer') || t.includes('redis')) return 'HLD';
  if (t.includes('docker') || t.includes('aws') || t.includes('k8s') || t.includes('kubernetes') || t.includes('cloud') || t.includes('devops')) return 'Cloud';
  if (t.includes('gpu') || t.includes('cuda') || t.includes('hardware') || t.includes('macbook') || t.includes('thinkpad')) return 'Hardware';
  if (t.includes('security') || t.includes('hack') || t.includes('cyber') || t.includes('password')) return 'Cybersecurity';
  if (t.includes('dsa') || t.includes('leetcode') || t.includes('algo') || t.includes('tree') || t.includes('graph')) return 'DSA';
  if (t.includes('interview') || t.includes('career') || t.includes('salary') || t.includes('faang') || t.includes('job')) return 'Career';
  return 'Other';
}

function captureActiveVideo() {
  const href = window.location.href;
  let title = document.title || 'Watched Short';
  let videoId = null;

  // 1. YouTube Shorts or YouTube Videos
  if (href.includes('youtube.com/shorts/')) {
    const match = href.match(/shorts\/([a-zA-Z0-9_-]+)/);
    if (match) videoId = `yt-short-${match[1]}`;
    const titleEl = document.querySelector('h2.title, ytd-reel-player-header-renderer .title, h1.ytd-watch-metadata');
    if (titleEl && titleEl.textContent.trim()) {
      title = titleEl.textContent.trim();
    }
  } else if (href.includes('youtube.com/watch')) {
    const match = href.match(/v=([a-zA-Z0-9_-]+)/);
    if (match) videoId = `yt-watch-${match[1]}`;
    const titleEl = document.querySelector('h1.ytd-watch-metadata, #container h1.ytd-video-primary-info-renderer');
    if (titleEl && titleEl.textContent.trim()) {
      title = titleEl.textContent.trim();
    }
  } 
  // 2. Instagram Reels
  else if (href.includes('instagram.com/reel/') || href.includes('instagram.com/reels/')) {
    const match = href.match(/reel[s]?\/([a-zA-Z0-9_-]+)/);
    if (match) videoId = `ig-reel-${match[1]}`;
    title = `Instagram Reel [${match ? match[1] : 'video'}]`;
  }
  // 3. TikTok Videos
  else if (href.includes('tiktok.com/')) {
    const match = href.match(/video\/([0-9]+)/);
    if (match) videoId = `tt-video-${match[1]}`;
    title = `TikTok Video [${match ? match[1] : 'short'}]`;
  }

  if (!videoId || videoId === currentObservedVideoId) return;

  currentObservedVideoId = videoId;
  watchStartTime = Date.now();

  const category = inferCategoryFromTitle(title);

  const watchedItem = {
    id: videoId,
    title: title.slice(0, 100),
    caption: `Captured live from browser: ${href}`,
    transcript: `Web video watched on ${window.location.host}: ${title}`,
    category: category,
    tags: ['web-extension', 'auto-captured', category.toLowerCase()],
    url: href,
    interaction: {
      watched: true,
      completionRate: 0.95,
      liked: false,
      saved: false,
      replayed: 1,
    },
    timestamp: Date.now()
  };

  console.log('🧬 [Prompt Wars Extension] Captured watched feed item:', watchedItem);

  // Send message to background script to record & sync to Prompt Wars backend
  chrome.runtime.sendMessage({
    type: 'ADD_WATCHED_ITEM',
    item: watchedItem
  }, (response) => {
    if (chrome.runtime.lastError) {
      console.warn('Extension response:', chrome.runtime.lastError.message);
    } else {
      console.log('Synced to background:', response);
    }
  });
}

// Observe URL changes for Single Page Application navigation (YouTube / TikTok / Instagram)
let lastUrl = location.href;
const observer = new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(captureActiveVideo, 1200);
  }
});

observer.observe(document.body, { childList: true, subtree: true });

// Initial check after load
setTimeout(captureActiveVideo, 2000);
