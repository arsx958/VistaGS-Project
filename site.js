const bdRates = {
  psnr: [
    [0, 0, 0, 0, 0],
    [-18.04, -53.83, -52.50, -52.78, -44.29],
    [-53.16, -57.16, -55.97, -59.32, -56.40],
    [-72.74, -64.34, -58.80, -62.70, -64.64],
  ],
  ssim: [
    [0, 0, 0, 0, 0],
    [-24.64, -46.69, -41.55, -49.45, -40.58],
    [-50.49, -49.10, -46.75, -56.77, -50.78],
    [-71.54, -58.87, -54.67, -59.07, -61.04],
  ],
  lpips: [
    [0, 0, 0, 0, 0],
    [-30.59, -34.62, -29.36, -31.25, -31.45],
    [-48.35, -37.68, -38.75, -45.02, -42.45],
    [-70.39, -50.88, -51.24, -49.04, -55.39],
  ],
};

const metricButtons = document.querySelectorAll("button[data-metric]");
const metricRows = document.querySelectorAll("#metric-rows tr");
const metricStatus = document.querySelector("#metric-status");

for (const button of metricButtons) {
  button.addEventListener("click", () => {
    const metric = button.dataset.metric;
    const rates = bdRates[metric];
    if (!rates || metricRows.length !== rates.length) return;

    metricRows.forEach((row, index) => {
      row.querySelectorAll("td").forEach((cell, column) => {
        const value = cell.querySelector("strong") || cell;
        value.textContent = rates[index][column].toFixed(2).replace("-", "−");
      });
    });
    for (const control of metricButtons) {
      control.setAttribute("aria-pressed", String(control === button));
    }
    if (metricStatus) metricStatus.textContent = `${metric.toUpperCase()} BD-Rate values shown.`;
  });
}

const copyCitation = document.querySelector("#copy-citation");
const citationText = document.querySelector("#citation-text");
const copyStatus = document.querySelector("#copy-status");

if (copyCitation && citationText && copyStatus) {
  copyCitation.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(citationText.textContent.trim());
      copyStatus.textContent = "Citation copied.";
    } catch {
      const selection = window.getSelection();
      if (!selection) {
        copyStatus.textContent = "Select the citation text and copy it manually.";
        return;
      }
      const range = document.createRange();
      range.selectNodeContents(citationText);
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = "Citation selected. Press Ctrl+C or Command+C to copy.";
    }
  });
}

const figureDialog = document.querySelector("#figure-dialog");
const figureImage = figureDialog?.querySelector("img");
const figureCaption = document.querySelector("#figure-caption");

if (figureImage && figureCaption && typeof figureDialog.showModal === "function") {
  let trigger;
  for (const link of document.querySelectorAll("a[data-zoom]")) {
    link.addEventListener("click", (event) => {
      if (event.button > 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const preview = link.querySelector("img");
      const caption = link.closest("figure")?.querySelector("figcaption")?.textContent.trim();
      event.preventDefault();
      trigger = link;
      figureImage.src = link.href;
      figureImage.alt = preview?.alt || caption || "";
      figureCaption.textContent = caption || link.dataset.zoom || preview?.alt || "";
      figureDialog.showModal();
    });
  }

  figureDialog.addEventListener("click", (event) => {
    if (event.target !== figureDialog) return;
    const { left, right, top, bottom } = figureDialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      figureDialog.close();
    }
  });
  figureDialog.addEventListener("close", () => {
    trigger?.focus();
    trigger = undefined;
  });
}

for (const stage of document.querySelectorAll("[data-comparison]")) {
  const position = stage.querySelector(".comparison-position");
  const updateSplit = () => {
    stage.style.setProperty("--comparison-split", `${position.value}%`);
  };
  const moveDivider = (event) => {
    const { left, width } = stage.getBoundingClientRect();
    const percent = 100 * (event.clientX - left) / width;
    position.value = Math.round(Math.max(0, Math.min(100, percent)));
    updateSplit();
  };

  position.addEventListener("input", updateSplit);
  position.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    position.focus({ preventScroll: true });
    position.setPointerCapture(event.pointerId);
    moveDivider(event);
  });
  position.addEventListener("pointermove", (event) => {
    if (position.hasPointerCapture(event.pointerId)) moveDivider(event);
  });
}
