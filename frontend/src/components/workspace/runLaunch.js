export function buildWebSocketUrl(path, params = {}) {
  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  const url = new URL(path, `${protocol}://${window.location.host}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url.toString();
}

export function chatIdToStableInt(chatId) {
  // Preserve the backend's integer conversation IDs.
  let hash = 0;
  for (let index = 0; index < chatId.length; index += 1) {
    hash = (hash * 31 + chatId.charCodeAt(index)) | 0;
  }
  return (Math.abs(hash) % 2147483646) + 1;
}

export function createTextMessage(text, isUser, channel = "main") {
  return { id: crypto.randomUUID(), type: "text", text, isUser, channel };
}

