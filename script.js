const imageInput = document.getElementById("image-input");
const pixelSizeSlider = document.getElementById("pixel-size");
const pixelSizeLabel = document.getElementById("pixel-size-label");
const cssOutput = document.getElementById("css-output");
const preview = document.getElementById("css-preview");
const copyCssBtn = document.getElementById("copy-css");
const canvas = document.getElementById("hidden-canvas");
const textInput = document.getElementById("text-input");
const textCssOutput = document.getElementById("text-css-output");
const textPreview = document.getElementById("text-preview");
const copyTextCssBtn = document.getElementById("copy-text-css");
const ctx = canvas.getContext("2d");
const pfpInput = document.getElementById("pfp-input");
const pfpCanvas = document.getElementById("pfp-canvas");
const pfpCtx = pfpCanvas ? pfpCanvas.getContext("2d") : null;
const pfpDownload = document.getElementById("pfp-download");
const pfpTextInput = document.getElementById("pfp-text");
const pfpSize = document.getElementById("pfp-size");
const pfpSizeLabel = document.getElementById("pfp-size-label");
const pfpX = document.getElementById("pfp-x");
const pfpY = document.getElementById("pfp-y");
const pfpXLabel = document.getElementById("pfp-x-label");
const pfpYLabel = document.getElementById("pfp-y-label");
const pfpShare = document.getElementById("pfp-share");

let lastImageDataUrl = null;
const pfpState = {
  img: null,
  text: "CATS SAVING SOLANA $CSS",
  size: 26,
  x: 50,
  y: 80,
};

function updatePixelLabel() {
  pixelSizeLabel.textContent = `${pixelSizeSlider.value}px`;
}

function updatePfpSizeLabel() {
  if (pfpSizeLabel && pfpSize) {
    pfpSizeLabel.textContent = `${pfpSize.value}px`;
  }
}

function updatePfpPosLabels() {
  if (pfpXLabel && pfpX) pfpXLabel.textContent = `${pfpX.value}%`;
  if (pfpYLabel && pfpY) pfpYLabel.textContent = `${pfpY.value}%`;
}

async function handleImage(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    lastImageDataUrl = reader.result;
    generateCssFromImage(reader.result);
  };
  reader.readAsDataURL(file);
}

function generateCssFromImage(dataUrl) {
  const img = new Image();
  img.onload = () => {
    const maxPixels = parseInt(pixelSizeSlider.value, 10);
    const scale = Math.min(maxPixels / img.width, maxPixels / img.height, 1);
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    canvas.width = targetW;
    canvas.height = targetH;
    ctx.clearRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const data = ctx.getImageData(0, 0, targetW, targetH).data;
    const pixelDisplay = Math.max(4, Math.floor(220 / Math.max(targetW, targetH)));
    const shadows = [];

    for (let y = 0; y < targetH; y++) {
      for (let x = 0; x < targetW; x++) {
        const i = (y * targetW + x) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3] / 255;
        if (a < 0.08) continue;
        shadows.push(`${x * pixelDisplay}px ${y * pixelDisplay}px rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`);
      }
    }

    if (!shadows.length) {
      cssOutput.value = "No clear pixels found. Try a higher contrast image.";
      preview.innerHTML = '<div class="preview-placeholder">Could not render CSS</div>';
      return;
    }

    const shadowString = shadows.join(",\n  ");
    const totalW = targetW * pixelDisplay;
    const totalH = targetH * pixelDisplay;
    const className = "cat-css-art";

    const snippet = [
      `.${className} {`,
      `  position: relative;`,
      `  width: ${totalW}px;`,
      `  height: ${totalH}px;`,
      `}`,
      `.${className}::before {`,
      `  content: "";`,
      `  position: absolute;`,
      `  inset: 0;`,
      `  width: ${pixelDisplay}px;`,
      `  height: ${pixelDisplay}px;`,
      `  background: transparent;`,
      `  box-shadow:`,
      `  ${shadowString};`,
      `}`,
    ].join("\n");

    cssOutput.value = snippet;
    renderPreview(shadowString, pixelDisplay, totalW, totalH);
  };
  img.src = dataUrl;
}

function renderPreview(shadowString, pixelDisplay, totalW, totalH) {
  preview.innerHTML = "";
  const pixel = document.createElement("div");
  pixel.className = "pixel-art";
  pixel.style.setProperty("--shadow", shadowString);
  pixel.style.width = `${pixelDisplay}px`;
  pixel.style.height = `${pixelDisplay}px`;
  pixel.style.boxShadow = shadowString;
  pixel.style.position = "absolute";
  pixel.style.left = "50%";
  pixel.style.top = "50%";
  pixel.style.transform = `translate(-${totalW / 2}px, -${totalH / 2}px)`;
  pixel.style.minWidth = `${pixelDisplay}px`;
  pixel.style.minHeight = `${pixelDisplay}px`;
  preview.appendChild(pixel);
}

function copyToClipboard(value, button) {
  if (!value) return;
  navigator.clipboard.writeText(value).then(() => {
    const original = button.textContent;
    button.textContent = "Copied!";
    setTimeout(() => (button.textContent = original), 1200);
  });
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function hslFromHash(seed, offset = 0) {
  const hue = (seed + offset * 57) % 360;
  const sat = 62 + ((seed + offset * 13) % 18);
  const light = 48 + ((seed + offset * 29) % 12);
  return `hsl(${hue}, ${sat}%, ${light}%)`;
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 18) || "cat-css";
}

function generateTextCss(text) {
  const base = text.trim() || "cats-saving-solana";
  const seed = hashString(base);
  const c1 = hslFromHash(seed, 0);
  const c2 = hslFromHash(seed, 1);
  const c3 = hslFromHash(seed, 2);
  const className = slugify(base);

  const gradient = `linear-gradient(135deg, ${c1}, ${c2}, ${c3})`;
  const css = [
    `.${className} {`,
    `  background: ${gradient};`,
    `  color: #05070d;`,
    `  padding: 12px 16px;`,
    `  border-radius: 14px;`,
    `  font-weight: 700;`,
    `  letter-spacing: 0.4px;`,
    `  box-shadow: 0 12px 30px rgba(0,0,0,0.28), 0 0 40px ${c1}33;`,
    `  transition: transform 0.2s ease, box-shadow 0.2s ease;`,
    `  position: relative;`,
    `  overflow: hidden;`,
    `}`,
    `.${className}:hover {`,
    `  transform: translateY(-2px) rotate(-0.5deg);`,
    `  box-shadow: 0 16px 38px rgba(0,0,0,0.32), 0 0 50px ${c2}44;`,
    `}`,
    `.${className}::after {`,
    `  content: "😺";`,
    `  position: absolute;`,
    `  right: 10px;`,
    `  bottom: 8px;`,
    `  font-size: 16px;`,
    `  animation: purr 4s ease-in-out infinite;`,
    `}`,
    `@keyframes purr {`,
    `  0%, 100% { transform: translateY(0); opacity: 0.6; }`,
    `  50% { transform: translateY(-4px); opacity: 1; }`,
    `}`,
  ].join("\n");

  textCssOutput.value = css;
  textPreview.textContent = text || "Cat CSS will sparkle here.";
  textPreview.style.background = gradient;
  textPreview.style.boxShadow = "0 12px 30px rgba(0,0,0,0.28)";
}

function handlePfpFile(file) {
  if (!pfpCtx || !file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      pfpState.img = img;
      renderPfp();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function renderPfp() {
  if (!pfpCtx || !pfpCanvas) return;
  const canvasSize = 420;
  pfpCanvas.width = canvasSize;
  pfpCanvas.height = canvasSize;
  pfpCtx.clearRect(0, 0, canvasSize, canvasSize);
  pfpCtx.fillStyle = "#fffaf4";
  pfpCtx.fillRect(0, 0, canvasSize, canvasSize);

  if (pfpState.img) {
    const { width, height } = pfpState.img;
    const scale = Math.min((canvasSize - 40) / width, (canvasSize - 80) / height, 1);
    const drawW = width * scale;
    const drawH = height * scale;
    const dx = (canvasSize - drawW) / 2;
    const dy = (canvasSize - drawH) / 2;
    pfpCtx.drawImage(pfpState.img, dx, dy, drawW, drawH);
  } else {
    pfpCtx.fillStyle = "#d8c5b0";
    pfpCtx.font = "20px Space Grotesk, sans-serif";
    pfpCtx.textAlign = "center";
    pfpCtx.fillText("Upload a PFP to stamp", canvasSize / 2, canvasSize / 2);
  }

  const text = (pfpTextInput?.value || pfpState.text || "").toUpperCase();
  const size = Number(pfpSize?.value || pfpState.size || 26);
  pfpCtx.font = `700 ${size}px Space Grotesk, sans-serif`;
  pfpCtx.textAlign = "center";
  pfpCtx.textBaseline = "middle";
  pfpCtx.lineWidth = Math.max(2, size * 0.12);
  pfpCtx.strokeStyle = "rgba(0,0,0,0.45)";
  pfpCtx.fillStyle = "#ff9b42";
  const posX = (Number(pfpX?.value || pfpState.x || 50) / 100) * canvasSize;
  const posY = (Number(pfpY?.value || pfpState.y || 80) / 100) * canvasSize;
  pfpCtx.strokeText(text, posX, posY);
  pfpCtx.fillText(text, posX, posY);
}

function downloadPfp() {
  if (!pfpCanvas) return;
  const link = document.createElement("a");
  link.download = "css-pfp.png";
  link.href = pfpCanvas.toDataURL("image/png");
  link.click();
}

async function sharePfp() {
  if (!pfpCanvas) return;
  const text = (pfpTextInput?.value || pfpState.text || "").trim() || "CATS SAVING SOLANA $CSS";
  const shareText = `${text} | Cats Saving Solana $CSS`;
  if (navigator.canShare && navigator.canShare({ files: [] }) && navigator.share) {
    pfpCanvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], "css-pfp.png", { type: "image/png" });
      try {
        await navigator.share({ files: [file], text: shareText });
      } catch (e) {
        // fallback to intent if user cancels or not supported
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
        window.open(url, "_blank", "noopener");
      }
    });
  } else {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener");
  }
}

// Event bindings
imageInput.addEventListener("change", (e) => handleImage(e.target.files[0]));
pixelSizeSlider.addEventListener("input", () => {
  updatePixelLabel();
  if (lastImageDataUrl) generateCssFromImage(lastImageDataUrl);
});
copyCssBtn.addEventListener("click", () => copyToClipboard(cssOutput.value, copyCssBtn));

textInput.addEventListener("input", () => generateTextCss(textInput.value));
copyTextCssBtn.addEventListener("click", () => copyToClipboard(textCssOutput.value, copyTextCssBtn));

if (pfpInput) {
  pfpInput.addEventListener("change", (e) => handlePfpFile(e.target.files[0]));
}
if (pfpTextInput) {
  pfpTextInput.addEventListener("input", () => {
    pfpState.text = pfpTextInput.value;
    renderPfp();
  });
}
if (pfpSize) {
  pfpSize.addEventListener("input", () => {
    pfpState.size = Number(pfpSize.value);
    updatePfpSizeLabel();
    renderPfp();
  });
}
if (pfpDownload) {
  pfpDownload.addEventListener("click", downloadPfp);
}
if (pfpShare) {
  pfpShare.addEventListener("click", sharePfp);
}
if (pfpX) {
  pfpX.addEventListener("input", () => {
    pfpState.x = Number(pfpX.value);
    updatePfpPosLabels();
    renderPfp();
  });
}
if (pfpY) {
  pfpY.addEventListener("input", () => {
    pfpState.y = Number(pfpY.value);
    updatePfpPosLabels();
    renderPfp();
  });
}

// Init defaults
updatePixelLabel();
updatePfpSizeLabel();
updatePfpPosLabels();
generateTextCss("Cats Saving Solana · $CSS");
renderPfp();

