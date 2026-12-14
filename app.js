const BASE_URL = "http://localhost:3001"; // ONE place to change at the meetup
const POLL_MS = 3000;

async function api(path, method = "GET") {
  const headers = { "X-Staff-Key": STAFF_KEY };
  if (method !== "GET") headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(BASE_URL + path, { method, headers });
  } catch {
    const e = new Error(friendlyMessage(0)); // network failure
    e.status = 0;
    throw e;
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const code = body.error && body.error.code;
    console.error("API error", res.status, code, body.error && body.error.message);
    const e = new Error(friendlyMessage(res.status, code));
    e.status = res.status;
    e.code = code;
    throw e;
  }
  return body;
}

function showBanner(message) {
  const b = document.getElementById("banner");
  b.textContent = message;
  b.style.display = message ? "block" : "none";
}

function renderOrders(orders) {
  const queue = document.getElementById("queue");
  queue.replaceChildren();

  for (const order of sortOldestFirst(orders)) {
    const card = document.createElement("div");
    card.className = "card";

    const title = document.createElement("h2");
    title.textContent = order.order_no;
    card.appendChild(title);

    const meta = document.createElement("div");
    meta.textContent = order.fulfillment_status + " | " +
      new Date(order.created_at).toLocaleTimeString();
    card.appendChild(meta);

    const list = document.createElement("ul");
    for (const item of order.items) {
      const li = document.createElement("li");
      li.textContent = item.quantity + " x " + item.name;
      list.appendChild(li);
    }
    card.appendChild(list);

    for (const step of ["preparing", "ready", "complete"]) {
      const btn = document.createElement("button");
      btn.textContent = step[0].toUpperCase() + step.slice(1);
      btn.disabled = NEXT_STEP[order.fulfillment_status] !== step; // only the next step
      btn.onclick = () => changeStatus(order.order_no, step);
      card.appendChild(btn);
    }
    queue.appendChild(card);
  }
}

async function changeStatus(orderNo, step) {
  try {
    await api(`/api/v1/orders/${orderNo}/${step}`, "PATCH");
    await refresh();
  } catch (err) {
    showBanner(err.message);
    if (err.status === 409 || err.status === 404) refresh(); // state changed, reload
  }
}

async function refresh() {
  try {
    const body = await api("/api/v1/kitchen/orders");
    renderOrders(body.data);
    showBanner("");
  } catch (err) {
    showBanner(err.message);
  }
}

refresh();
setInterval(refresh, POLL_MS);
