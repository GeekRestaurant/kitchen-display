// Which button is allowed for each status (contract: steps must be in order)
const NEXT_STEP = { RECEIVED: "preparing", PREPARING: "ready", READY: "complete" };

// Oldest first. Copies the array so the original is never changed.
function sortOldestFirst(orders) {
  return [...orders].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
}

// Friendly text for users. The error code is logged separately for debugging.
function friendlyMessage(status, code) {
  if (!status) return "Cannot reach the server. Retrying...";
  if (status === 401) return "Wrong or missing kitchen key. Check config.js.";
  if (status === 403) return "This key is not allowed to do that.";
  if (status === 404) return "Order not found. It may have been cancelled.";
  if (status === 409) return "That step is not allowed right now. Refreshing...";
  if (status === 429) return "Too many requests. Slowing down...";
  if (status >= 500) return "Server problem. Retrying...";
  return "Something went wrong.";
}

if (typeof module !== "undefined") module.exports = { NEXT_STEP, sortOldestFirst, friendlyMessage };
