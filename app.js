const form = document.getElementById("item-form");
const msg = document.getElementById("form-msg");
const list = document.getElementById("items");
const filter = document.getElementById("filter");

function esc(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

async function loadItems() {
  const q = filter.value ? `?type=${filter.value}` : "";
  const res = await fetch("/api/items" + q);
  const items = await res.json();
  if (!items.length) {
    list.innerHTML = '<li class="empty">Nothing here yet. Post the first item.</li>';
    return;
  }
  list.innerHTML = items.map((i) => `
    <li class="item ${i.type}">
      <h3><span class="tag">${i.type === "lost" ? "Lost" : "Found"}</span>${esc(i.title)}</h3>
      <p>${esc(i.location)}${i.description ? " — " + esc(i.description) : ""}</p>
      <p>Contact: ${esc(i.contact)} · ${new Date(i.createdAt).toLocaleDateString()}</p>
    </li>`).join("");
}

async function loadStats() {
  const res = await fetch("/api/stats");
  const s = await res.json();
  document.getElementById("stats").textContent =
    `${s.lost} lost, ${s.found} found, ${s.matches.length} possible match${s.matches.length === 1 ? "" : "es"}.`;
  document.getElementById("matches").innerHTML = s.matches.slice(0, 3).map((m) =>
    `<div class="match">Possible match: lost “${esc(m.lost)}” and found “${esc(m.found)}” (both mention “${esc(m.keyword)}”).</div>`
  ).join("");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = form.querySelector("button");
  msg.className = "msg"; msg.textContent = "";
  const body = Object.fromEntries(new FormData(form));
  btn.disabled = true;
  try {
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (res.status === 201) {
      msg.className = "msg ok"; msg.textContent = "Item posted.";
      form.reset();
      await Promise.all([loadItems(), loadStats()]);
    } else {
      msg.className = "msg error";
      msg.textContent = (data.errors || [data.error]).join(". ");
    }
  } catch {
    msg.className = "msg error"; msg.textContent = "Network error. Try again.";
  } finally {
    btn.disabled = false;
  }
});

filter.addEventListener("change", loadItems);
loadItems(); loadStats();
