export function isInternalOrderVendor(value) {
  return /jellyfish|\bmntn\b/i.test(value ?? '');
}

export function clientOrderText(value) {
  return String(value ?? '').replace(/\S+/g, token => {
    if (!isInternalOrderVendor(token)) return token;
    if (/@|https?:\/\/|www\./i.test(token)) return '[media partner contact]';
    return token.replace(/jellyfish|\bmntn\b/gi, 'media partner');
  });
}

function youtubeProduct(name) {
  if (/^\s*youtube[\s-]*tv\s*[-–—·:]\s*live sports\s*$/i.test(name)) return 'YouTube TV - Live Sports';
  if (/\byoutube[\s-]*tv\b/i.test(name)) return 'YouTube TV';
  if (/\byoutube\b/i.test(name)) return 'YouTube Video';
}

export function clientOrderPlacement(name, station = '') {
  if (/^(?:iheart\s*[·:-]?\s*)?core display(?:\s*[·:-]\s*20%\s*retargeting)?$/i.test(String(name).trim())) return 'Display';
  const ctvTitle = String(name ?? '').replace(/^\s*mntn\b[\s:·–—-]*|[\s:·–—-]+mntn\b/gi, '').trim();
  return youtubeProduct(name) ?? youtubeProduct(station) ?? clientOrderText(ctvTitle || name);
}

export function cleanClientOrderText(root) {
  const textNodes = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (textNodes.nextNode()) {
    const node = textNodes.currentNode;
    if (isInternalOrderVendor(node.nodeValue)) node.nodeValue = clientOrderText(node.nodeValue);
  }
}
