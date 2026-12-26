// Shared Cloudflare Web Analytics beacon loader across ALL Save USA pages
// (hub, 12 JSON reports, 7 standalone HTML audits, and all future pages via site-search.js).
// Privacy-friendly & cookieless. Only loads on production saveusa.date hostnames.

const CF_BEACON_TOKEN = '79dfd5d3ec0a4d76a26fb92e1cce21e6';
const CF_BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';
const ALLOWED_HOSTS = new Set(['saveusa.date', 'www.saveusa.date']);

function mountCloudflareAnalytics() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!ALLOWED_HOSTS.has(window.location.hostname)) return;
  if (document.querySelector('script[data-cf-beacon]')) return;

  const script = document.createElement('script');
  script.defer = true;
  script.src = CF_BEACON_SRC;
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_BEACON_TOKEN }));
  document.head.appendChild(script);
}

mountCloudflareAnalytics();
