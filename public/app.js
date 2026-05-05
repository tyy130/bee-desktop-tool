const output = document.querySelector("#output");
const clearBtn = document.querySelector("#clearBtn");
const statusBtn = document.querySelector("#statusBtn");

function append(text, ok = true) {
  const marker = ok ? "OK" : "ERR";
  const time = new Date().toLocaleTimeString();
  output.textContent = `[${time}] ${marker}\n${text}\n\n${output.textContent}`;
}

function payloadFor(action) {
  if (action === "changed") {
    return { action, cursor: document.querySelector("#cursorInput").value.trim() };
  }
  if (action === "search") {
    return {
      action,
      query: document.querySelector("#queryInput").value.trim(),
      neural: document.querySelector("#neuralInput").checked,
      limit: Number(document.querySelector("#limitInput").value || 10)
    };
  }
  if (action === "sync") {
    return {
      action,
      output: document.querySelector("#outputInput").value.trim(),
      only: document.querySelector("#onlyInput").value
    };
  }
  return { action };
}

async function run(action, button) {
  const body = payloadFor(action);
  if (action === "search" && !body.query) {
    append("Search query is required.", false);
    return;
  }

  const buttons = [...document.querySelectorAll("button")];
  buttons.forEach((item) => item.disabled = true);
  if (button) button.textContent = "Running...";

  try {
    const response = await fetch("/api/bee", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const result = await response.json();
    const text = [
      `$ ${result.command}`,
      result.stdout || "",
      result.stderr ? `stderr:\n${result.stderr}` : ""
    ].filter(Boolean).join("\n");
    append(text, result.ok);
  } catch (error) {
    append(error.message, false);
  } finally {
    buttons.forEach((item) => item.disabled = false);
    document.querySelectorAll("[data-action]").forEach((item) => {
      item.textContent = item.dataset.label || item.textContent;
    });
  }
}

document.querySelectorAll("[data-action]").forEach((button) => {
  button.dataset.label = button.textContent;
  button.addEventListener("click", () => run(button.dataset.action, button));
});

statusBtn.addEventListener("click", () => run("status", statusBtn));
clearBtn.addEventListener("click", () => {
  output.textContent = "Ready.";
});
