/**
 * Push services browsers use. A subscription endpoint is a URL the server will
 * later call, so only these hosts are accepted (blocks pointing it at
 * internal or arbitrary addresses).
 */
const ALLOWED_HOSTS = [
  'fcm.googleapis.com', // Chrome, Edge, Android
  'updates.push.services.mozilla.com', // Firefox
  'web.push.apple.com', // Safari / iOS
];
const ALLOWED_SUFFIXES = [
  '.push.apple.com', // Apple regional hosts
  '.notify.windows.com', // Windows / legacy Edge
  '.push.services.mozilla.com', // Firefox regional hosts
];

export function isAllowedPushEndpoint(endpoint: string): boolean {
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' || url.port !== '' || url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  return ALLOWED_HOSTS.includes(host) || ALLOWED_SUFFIXES.some((s) => host.endsWith(s));
}
