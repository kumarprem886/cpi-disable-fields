chrome.action.onClicked.addListener((tab) => {
  chrome.scripting.executeScript({
    target: { tabId: tab.id, allFrames: true },
    func: mainFunction
  });
});

async function mainFunction() {

  console.log("🚀 CPI Tool Loaded");

  // Toggle: remove if already exists
  const existing = document.getElementById("cpi-container");
  if (existing) {
    existing.remove();
    window.__cpiStop = true;
    console.log("🛑 Tool removed");
    return;
  }

  window.__cpiStop = false;

  // 🔲 Container
  const container = document.createElement("div");
  container.id = "cpi-container";

  Object.assign(container.style, {
    position: "fixed",
    top: "80px",
    right: "15px",
    zIndex: "999999",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "4px"
  });

  // ⚡ Main button
  const btn = document.createElement("button");
  btn.innerText = "⚡";

  Object.assign(btn.style, {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "#0a6ed1",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: "16px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.3)"
  });

  btn.title = "Disable visible fields";

  // ❌ Close button
  const closeBtn = document.createElement("button");
  closeBtn.innerText = "✖";

  Object.assign(closeBtn.style, {
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    background: "#e74c3c",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: "12px",
    lineHeight: "18px"
  });

  closeBtn.title = "Remove tool";

  closeBtn.onclick = function () {
    window.__cpiStop = true;
    container.remove();
    console.log("🛑 Closed tool");
  };

  container.appendChild(btn);
  container.appendChild(closeBtn);
  document.body.appendChild(container);

  // ▶ Disable logic (VISIBLE ONLY)
  btn.onclick = async function () {

    console.log("▶ Disabling visible fields...");

    while (true) {

      if (window.__cpiStop) break;

      const row = document.querySelector("tr.cpides-webuiNodeError");

      // No more visible rows → stop silently
      if (!row) {
        console.log("✅ Done (visible fields)");
        break;
      }

      try {
        row.scrollIntoView({ block: "center" });
        row.click();

        await sleep(250);

        const icon = row.querySelector(".cpides-webuiMappingActionIcon");
        if (icon) icon.click();

        await sleep(250);

        let clicked = false;

        for (let retry = 0; retry < 10; retry++) {

          const items = document.querySelectorAll(".sapMMenuItemText");

          for (let item of items) {
            if (
              item.innerText?.trim() === "Disable Field" &&
              item.offsetParent !== null
            ) {
              item.closest(".sapMMenuItem")?.click();
              clicked = true;
              console.log("✅ Disabled:", row.innerText);
              break;
            }
          }

          if (clicked) break;

          await sleep(150);
        }

        await sleep(300);

      } catch (e) {
        console.error("❌ Error:", e);
        break;
      }
    }
  };

  function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
  }
}