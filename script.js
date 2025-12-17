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

let lastImageDataUrl = null;

function updatePixelLabel() {
  pixelSizeLabel.textContent = `${pixelSizeSlider.value}px`;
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

// Event bindings
imageInput.addEventListener("change", (e) => handleImage(e.target.files[0]));
pixelSizeSlider.addEventListener("input", () => {
  updatePixelLabel();
  if (lastImageDataUrl) generateCssFromImage(lastImageDataUrl);
});
copyCssBtn.addEventListener("click", () => copyToClipboard(cssOutput.value, copyCssBtn));

textInput.addEventListener("input", () => generateTextCss(textInput.value));
copyTextCssBtn.addEventListener("click", () => copyToClipboard(textCssOutput.value, copyTextCssBtn));

// Init defaults
updatePixelLabel();
generateTextCss("Cats Saving Solana · $CSS");

