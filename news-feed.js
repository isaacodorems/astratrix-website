/* ========================================
   Enhanced News Feed Module
   Features: RSS parsing, caching, error handling
   Dependencies: DOMPurify (CDN)
======================================== */

// RSS Feed Sources
const RSS_FEEDS = [
  'https://techcrunch.com/feed/',
  'https://www.theverge.com/rss/index.xml',
  'https://www.technologyreview.com/feed/',
  'https://www.wired.com/feed/rss',
  'https://www.artificialintelligence-news.com/feed/',
  'https://venturebeat.com/feed/',
  'https://www.zdnet.com/news/rss.xml'
];

// Cache configuration
const CACHE_KEY = 'astratrix-news-cache';
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

// Sanitization (load DOMPurify from CDN)
async function sanitizeHTML(html) {
  if (window.DOMPurify) {
    return window.DOMPurify.sanitize(html);
  }
  // Fallback if DOMPurify not loaded
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
}

// Fetch with timeout and error handling
async function fetchWithTimeout(url, options = {}) {
  const { timeout = 8000 } = options;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.text();
  } catch (error) {
    clearTimeout(id);
    console.warn(`Fetch failed for ${url}:`, error.message);
    return null;
  }
}

// Parse RSS feed
function parseRSS(xmlString, source) {
  if (!xmlString) return [];
  
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString, 'text/xml');
  
  // Handle parsing errors
  const parserError = doc.querySelector('parsererror');
  if (parserError) {
    console.warn('RSS parse error for', source, parserError.textContent);
    return [];
  }
  
  const items = Array.from(doc.querySelectorAll('item, entry'));
  
  return items.map(item => {
    const title = item.querySelector('title')?.textContent || 'No title';
    const linkEl = item.querySelector('link');
    let link = linkEl?.getAttribute('href') || linkEl?.textContent || '';
    if (!link) {
      link = item.querySelector('guid')?.textContent || '#';
    }
    
    const pubDate = item.querySelector('pubDate, published, updated')?.textContent || '';
    const description = item.querySelector('description, summary')?.textContent || '';
    
    // Extract image
    let image = '';
    const enclosure = item.querySelector('enclosure');
    if (enclosure?.getAttribute('url')) {
      image = enclosure.getAttribute('url');
    } else {
      const imgMatch = description.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (imgMatch) image = imgMatch[1];
    }
    
    return {
      title: title.trim(),
      link: link.trim(),
      pubDate: pubDate.trim(),
      description: description.trim(),
      image,
      source: source.replace('www.', '').split('.')[0]
    };
  });
}

// Get cached news or return null
function getCachedNews() {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    
    const { data, timestamp } = JSON.parse(cached);
    const isExpired = Date.now() - timestamp > CACHE_DURATION;
    
    return isExpired ? null : data;
  } catch (error) {
    console.warn('Cache read error:', error);
    return null;
  }
}

// Cache news data
function setCachedNews(data) {
  try {
    const cache = {
      data,
      timestamp: Date.now()
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (error) {
    console.warn('Cache write error:', error);
  }
}

// Format date for display
function formatDate(dateString) {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  
  const now = new Date();
  const diff = now - date;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);
  
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Escape HTML to prevent XSS
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Render news items
function renderNews(items) {
  const newsList = document.getElementById('newsList');
  if (!newsList) return;
  
  if (items.length === 0) {
    newsList.innerHTML = '<div class="small muted">No headlines available. Try refreshing.</div>';
    return;
  }
  
  newsList.innerHTML = '';
  
  items.slice(0, 12).forEach((item, index) => {
    const article = document.createElement('article');
    article.className = 'news-item';
    article.setAttribute('role', 'article');
    article.setAttribute('aria-labelledby', `news-title-${index}`);
    
    const safeTitle = escapeHTML(item.title);
    const safeSource = escapeHTML(item.source);
    
    article.innerHTML = `
      <img class="news-thumb" 
           src="${item.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="84" height="64"><rect width="84" height="64" fill="%23f1f5f9"/></svg>'}" 
           alt="" 
           loading="lazy">
      <div style="flex:1">
        <a id="news-title-${index}" 
           class="news-link" 
           href="${item.link}" 
           target="_blank" 
           rel="noopener noreferrer"
           onclick="trackNewsClick('${safeSource}')">
          ${safeTitle}
        </a>
        <div class="news-meta">
          ${formatDate(item.pubDate)} 
          <span class="news-source"> • ${safeSource}</span>
        </div>
      </div>
    `;
    
    newsList.appendChild(article);
  });
}

// Track news clicks
function trackNewsClick(source) {
  if (typeof plausible !== 'undefined') {
    plausible('News Link Click', { props: { source } });
  }
}

// Load news from cache or fetch fresh
async function loadNews() {
  const newsList = document.getElementById('newsList');
  if (!newsList) return;
  
  // Show skeleton loading
  newsList.innerHTML = `
    <div class="skeleton-card"></div>
    <div class="skeleton-card"></div>
    <div class="skeleton-card"></div>
  `;
  
  // Try cache first
  const cached = getCachedNews();
  if (cached) {
    renderNews(cached);
    // Still fetch fresh in background
    fetchFreshNews();
    return;
  }
  
  // Fetch fresh if no cache
  await fetchFreshNews();
}

// Fetch and process all feeds
async function fetchFreshNews() {
  const results = await Promise.allSettled(
    RSS_FEEDS.map(url => 
      fetchWithTimeout(`https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`, { timeout: 5000 })
    )
  );
  
  const allItems = [];
  
  results.forEach((result, index) => {
    if (result.status === 'fulfilled' && result.value) {
      const source = new URL(RSS_FEEDS[index]).hostname;
      const items = parseRSS(result.value, source);
      allItems.push(...items);
    }
  });
  
  // Sort by date (newest first)
  const sortedItems = allItems
    .filter(item => item.pubDate)
    .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
  
  // Cache the results
  setCachedNews(sortedItems);
  
  // Render
  renderNews(sortedItems);
}

// Auto-refresh every 10 minutes
let autoRefreshInterval;
function startAutoRefresh() {
  autoRefreshInterval = setInterval(() => {
    fetchFreshNews();
  }, 10 * 60 * 1000);
}

function stopAutoRefresh() {
  if (autoRefreshInterval) {
    clearInterval(autoRefreshInterval);
  }
}

// Initialize news feed
document.addEventListener('DOMContentLoaded', () => {
  // Defer loading until page is interactive
  window.addEventListener('load', () => {
    setTimeout(loadNews, 1000);
    startAutoRefresh();
  });
  
  // Manual refresh button
  const refreshBtn = document.getElementById('refreshNews');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      loadNews();
      if (typeof AOS !== 'undefined') {
        setTimeout(() => AOS.refresh(), 600);
      }
    });
  }
});

// Cleanup on page unload
window.addEventListener('beforeunload', stopAutoRefresh);