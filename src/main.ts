import Matter from "matter-js";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import ffmpegCoreUrl from "@ffmpeg/core?url";
import ffmpegCoreWasmUrl from "@ffmpeg/core/wasm?url";
import fillColorIconUrl from "./assets/fill-color.svg?url";
import iconSizeIconUrl from "./assets/icon-size.svg?url";
import uploadImageIconUrl from "./assets/upload-image.svg?url";
import videoDurationIconUrl from "./assets/video-duration.svg?url";
import videoFpsIconUrl from "./assets/video-fps.svg?url";
import "./styles.css";

type IconAsset = {
  id: string;
  name: string;
  signature: string;
  image: HTMLImageElement;
  url: string;
};

type IconBody = {
  body: Matter.Body;
  asset: IconAsset;
  width: number;
  height: number;
};

type BackgroundAsset = {
  name: string;
  image: HTMLImageElement;
  url: string;
};

type OverlayAsset = {
  name: string;
  image: HTMLImageElement;
  url: string;
};

type Settings = {
  width: number;
  height: number;
  iconHeight: number;
  gravity: number;
  friction: number;
  restitution: number;
  duration: number;
  fps: number;
  background: string;
  shadow: boolean;
  shadowX: number;
  shadowY: number;
  shadowColor: string;
  shadowOpacity: number;
};

const DEFAULT_SETTINGS: Settings = {
  width: 1500,
  height: 2000,
  iconHeight: 128,
  gravity: 1,
  friction: 0.45,
  restitution: 0.12,
  duration: 8,
  fps: 60,
  background: "#f7f4ee",
  shadow: true,
  shadowX: 4,
  shadowY: 4,
  shadowColor: "#000000",
  shadowOpacity: 5,
};

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("App root not found.");
}

app.innerHTML = `
  <main class="shell">
    <aside class="panel">
      <div class="brand">
        <span class="brandMark"></span>
        <div>
          <h1>ImgShow</h1>
          <p>模拟重力动态展示工具</p>
        </div>
      </div>

      <section class="panelSection iconSection">
        <div class="sectionTitleRow">
          <h2>上传图片</h2>
          <label class="iconAddButton" title="上传图标图片">
            <span>+</span>
            <input id="fileInput" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" multiple />
          </label>
        </div>
        <div class="assetPanel">
          <div class="assetTools">
            <div id="assetCount" class="assetCount">已上传(0)</div>
            <button id="clearIconsButton" type="button">清空</button>
          </div>
          <div id="assetList" class="assetList"><span>还没有上传图标</span></div>
        </div>
      </section>

      <section class="panelSection controlGrid">
        <h2>画布尺寸</h2>
        <label class="compactInput"><span>w</span><input id="widthInput" type="number" min="320" max="3840" step="10" /></label>
        <label class="compactInput"><span>h</span><input id="heightInput" type="number" min="320" max="3840" step="10" /></label>
      </section>

      <section class="panelSection">
        <div class="sectionTitleRow">
          <h2>背景</h2>
          <div class="miniActionGroup">
            <label class="miniIconButton" title="填充颜色">
              <img alt="" src="${fillColorIconUrl}" />
              <input id="backgroundInput" type="color" />
            </label>
            <label class="miniIconButton" title="上传背景图">
              <img alt="" src="${uploadImageIconUrl}" />
              <input id="backgroundFileInput" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" />
            </label>
          </div>
        </div>
        <div id="backgroundPreview" class="layerPreview">
          <button id="clearBackgroundButton" type="button">移除</button>
        </div>
      </section>

      <section class="panelSection">
        <div class="sectionTitleRow">
          <h2>前景</h2>
          <label class="miniIconButton" title="上传前景图">
            <img alt="" src="${uploadImageIconUrl}" />
            <input id="overlayFileInput" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" />
          </label>
        </div>
        <div id="overlayPreview" class="layerPreview">
          <button id="clearOverlayButton" type="button">移除</button>
        </div>
      </section>

      <section class="panelSection">
        <div class="sectionTitleRow">
          <h2>投影</h2>
          <label class="checkIcon" title="启用投影"><input id="shadowInput" type="checkbox" /><span></span></label>
        </div>
        <div class="shadowGrid">
          <label class="compactInput"><span>X</span><input id="shadowXInput" type="number" min="-200" max="200" step="1" /></label>
          <label class="compactInput"><span>Y</span><input id="shadowYInput" type="number" min="-200" max="200" step="1" /></label>
          <label class="compactInput colorInput"><input id="shadowColorInput" type="color" /><span id="shadowColorText">#000000</span></label>
          <label class="compactInput opacityInput"><input id="shadowOpacityInput" type="number" min="0" max="100" step="1" /><span>%</span></label>
        </div>
      </section>

      <section class="panelSection">
        <h2>动画</h2>
        <div class="animationMetrics">
          <label class="compactInput"><img class="inputIcon" alt="" src="${iconSizeIconUrl}" /><input id="iconHeightInput" type="number" min="32" max="420" step="4" /></label>
          <label class="compactInput"><img class="inputIcon" alt="" src="${videoDurationIconUrl}" /><input id="durationInput" type="number" min="2" max="30" step="1" /></label>
          <label class="compactInput"><img class="inputIcon" alt="" src="${videoFpsIconUrl}" /><input id="fpsInput" type="number" min="12" max="60" step="1" /></label>
        </div>
        <div class="rangePanel">
          <label>重力 <input id="gravityInput" type="range" min="0.2" max="2.4" step="0.05" /></label>
          <label>摩擦 <input id="frictionInput" type="range" min="0" max="1" step="0.01" /></label>
          <label>弹性 <input id="restitutionInput" type="range" min="0" max="0.8" step="0.01" /></label>
        </div>
      </section>

      <section class="panelSection actions">
        <button id="startButton" class="primary" type="button">开始生成</button>
        <button id="resetButton" type="button">重置</button>
      </section>

      <p id="status" class="status">上传图标后开始生成。</p>
    </aside>

    <section class="stageWrap">
      <div class="stageHeader">
        <div>
          <strong>预览</strong>
          <span id="canvasLabel">1500 x 2000</span>
        </div>
        <div class="previewActions">
          <button id="snapshotButton" type="button">导出png</button>
          <button id="videoButton" type="button">导出视频</button>
          <div id="recordBadge" class="recordBadge">待机</div>
        </div>
      </div>
      <div id="stage" class="stage">
        <canvas id="canvas"></canvas>
      </div>
    </section>
  </main>
`;

const canvas = getElement<HTMLCanvasElement>("canvas");
const canvasContext = canvas.getContext("2d");

if (!canvasContext) {
  throw new Error("Canvas 2D context is unavailable.");
}

const ctx = canvasContext;

const fileInput = getElement<HTMLInputElement>("fileInput");
const backgroundFileInput = getElement<HTMLInputElement>("backgroundFileInput");
const overlayFileInput = getElement<HTMLInputElement>("overlayFileInput");
const assetList = getElement<HTMLDivElement>("assetList");
const assetCount = getElement<HTMLDivElement>("assetCount");
const backgroundPreview = getElement<HTMLDivElement>("backgroundPreview");
const overlayPreview = getElement<HTMLDivElement>("overlayPreview");
const statusNode = getElement<HTMLParagraphElement>("status");
const recordBadge = getElement<HTMLDivElement>("recordBadge");
const canvasLabel = getElement<HTMLElement>("canvasLabel");
const stage = getElement<HTMLDivElement>("stage");
const shadowColorText = getElement<HTMLSpanElement>("shadowColorText");

const controls = {
  width: getElement<HTMLInputElement>("widthInput"),
  height: getElement<HTMLInputElement>("heightInput"),
  iconHeight: getElement<HTMLInputElement>("iconHeightInput"),
  gravity: getElement<HTMLInputElement>("gravityInput"),
  friction: getElement<HTMLInputElement>("frictionInput"),
  restitution: getElement<HTMLInputElement>("restitutionInput"),
  duration: getElement<HTMLInputElement>("durationInput"),
  fps: getElement<HTMLInputElement>("fpsInput"),
  background: getElement<HTMLInputElement>("backgroundInput"),
  shadow: getElement<HTMLInputElement>("shadowInput"),
  shadowX: getElement<HTMLInputElement>("shadowXInput"),
  shadowY: getElement<HTMLInputElement>("shadowYInput"),
  shadowColor: getElement<HTMLInputElement>("shadowColorInput"),
  shadowOpacity: getElement<HTMLInputElement>("shadowOpacityInput"),
};

const buttons = {
  start: getElement<HTMLButtonElement>("startButton"),
  reset: getElement<HTMLButtonElement>("resetButton"),
  snapshot: getElement<HTMLButtonElement>("snapshotButton"),
  video: getElement<HTMLButtonElement>("videoButton"),
  clearIcons: getElement<HTMLButtonElement>("clearIconsButton"),
  clearBackground: getElement<HTMLButtonElement>("clearBackgroundButton"),
  clearOverlay: getElement<HTMLButtonElement>("clearOverlayButton"),
};

let settings = { ...DEFAULT_SETTINGS };
let assets: IconAsset[] = [];
let backgroundAsset: BackgroundAsset | null = null;
let overlayAsset: OverlayAsset | null = null;
let iconBodies: IconBody[] = [];
let engine = Matter.Engine.create({
  enableSleeping: true,
});
let runner: Matter.Runner | null = null;
let sideWallsAdded = false;
let floorAdded = false;
let animationFrame = 0;
let isRecording = false;
let hasGeneratedPreview = false;
let ffmpeg: FFmpeg | null = null;
let ffmpegLoaded = false;

syncControls();
drawAssetList();
drawBackgroundPreview();
drawOverlayPreview();
setupScene();
updateButtonStates();
renderLoop();

fileInput.addEventListener("change", async () => {
  const files = Array.from(fileInput.files ?? []);
  if (!files.length) return;

  const existingSignatures = new Set(assets.map((asset) => asset.signature));
  const uniqueFiles = files.filter((file) => {
    const signature = getFileSignature(file);
    if (existingSignatures.has(signature)) return false;
    existingSignatures.add(signature);
    return true;
  });

  if (!uniqueFiles.length) {
    fileInput.value = "";
    setStatus("这些图标已经上传过，未重复添加。");
    return;
  }

  const loadedAssets = await Promise.all(uniqueFiles.map(loadIconAsset));
  assets = [...assets, ...loadedAssets];
  hasGeneratedPreview = false;
  drawAssetList();
  updateShadowControls();
  updateButtonStates();
  fileInput.value = "";

  const duplicateCount = files.length - uniqueFiles.length;
  setStatus(duplicateCount > 0 ? `新增 ${loadedAssets.length} 个图标，已跳过 ${duplicateCount} 个重复图标。` : `新增 ${loadedAssets.length} 个图标。`);
});

backgroundFileInput.addEventListener("change", async () => {
  const file = backgroundFileInput.files?.[0];
  if (!file) return;

  cleanupBackground();
  const loaded = await loadImageFromFile(file);
  backgroundAsset = {
    name: file.name,
    ...loaded,
  };
  drawBackgroundPreview();
  render();
  setStatus(`已设置背景图：${file.name}`);
});

controls.background.addEventListener("input", () => {
  if (backgroundAsset) {
    cleanupBackground();
    backgroundAsset = null;
    backgroundFileInput.value = "";
  }
  readControls();
  drawBackgroundPreview();
  setupScene();
  updateButtonStates();
  setStatus(`已设置背景色：${settings.background}`);
});

overlayFileInput.addEventListener("change", async () => {
  const file = overlayFileInput.files?.[0];
  if (!file) return;

  cleanupOverlay();
  const loaded = await loadImageFromFile(file);
  overlayAsset = {
    name: file.name,
    ...loaded,
  };
  drawOverlayPreview();
  render();
  setStatus(`已设置前景图：${file.name}`);
});

Object.values(controls).forEach((control) => {
  if (control === controls.background) return;
  control.addEventListener("input", () => {
    readControls();
    setupScene();
    updateShadowControls();
    updateButtonStates();
  });
});

buttons.start.addEventListener("click", () => {
  if (!assets.length) {
    setStatus("请先上传至少一个图标。");
    return;
  }

  startSimulation();
});

buttons.reset.addEventListener("click", () => {
  stopRunner();
  hasGeneratedPreview = false;
  setupScene();
  updateButtonStates();
  setStatus("已重置画面。");
});

buttons.clearIcons.addEventListener("click", () => {
  stopRunner();
  cleanupAssets();
  assets = [];
  hasGeneratedPreview = false;
  fileInput.value = "";
  drawAssetList();
  setupScene();
  updateButtonStates();
  setStatus("已清空全部图标。");
});

buttons.clearBackground.addEventListener("click", () => {
  cleanupBackground();
  backgroundAsset = null;
  backgroundFileInput.value = "";
  drawBackgroundPreview();
  render();
  setStatus("已清除背景图，恢复纯色背景。");
});

buttons.clearOverlay.addEventListener("click", () => {
  cleanupOverlay();
  overlayAsset = null;
  overlayFileInput.value = "";
  drawOverlayPreview();
  render();
  setStatus("已清除前景图。");
});

buttons.snapshot.addEventListener("click", () => {
  downloadCanvasPng();
});

buttons.video.addEventListener("click", async () => {
  if (!assets.length) {
    setStatus("请先上传至少一个图标。");
    return;
  }

  await exportVideo();
});

window.addEventListener("resize", () => {
  fitPreviewCanvas();
  render();
});

new ResizeObserver(() => {
  fitPreviewCanvas();
}).observe(stage);

function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing element #${id}`);
  }
  return element as T;
}

function syncControls() {
  controls.width.value = String(settings.width);
  controls.height.value = String(settings.height);
  controls.iconHeight.value = String(settings.iconHeight);
  controls.gravity.value = String(settings.gravity);
  controls.friction.value = String(settings.friction);
  controls.restitution.value = String(settings.restitution);
  controls.duration.value = String(settings.duration);
  controls.fps.value = String(settings.fps);
  controls.background.value = settings.background;
  controls.shadow.checked = settings.shadow;
  controls.shadowX.value = String(settings.shadowX);
  controls.shadowY.value = String(settings.shadowY);
  controls.shadowColor.value = settings.shadowColor;
  controls.shadowOpacity.value = String(settings.shadowOpacity);
  updateShadowColorText();
  updateShadowControls();
}

function readControls() {
  settings = {
    width: clampEvenNumber(controls.width.valueAsNumber, 320, 3840, DEFAULT_SETTINGS.width),
    height: clampEvenNumber(controls.height.valueAsNumber, 320, 3840, DEFAULT_SETTINGS.height),
    iconHeight: clampNumber(controls.iconHeight.valueAsNumber, 32, 420, DEFAULT_SETTINGS.iconHeight),
    gravity: clampNumber(controls.gravity.valueAsNumber, 0.2, 2.4, DEFAULT_SETTINGS.gravity),
    friction: clampNumber(controls.friction.valueAsNumber, 0, 1, DEFAULT_SETTINGS.friction),
    restitution: clampNumber(controls.restitution.valueAsNumber, 0, 0.8, DEFAULT_SETTINGS.restitution),
    duration: clampNumber(controls.duration.valueAsNumber, 2, 30, DEFAULT_SETTINGS.duration),
    fps: clampNumber(controls.fps.valueAsNumber, 12, 60, DEFAULT_SETTINGS.fps),
    background: controls.background.value,
    shadow: controls.shadow.checked,
    shadowX: clampNumber(controls.shadowX.valueAsNumber, -200, 200, DEFAULT_SETTINGS.shadowX),
    shadowY: clampNumber(controls.shadowY.valueAsNumber, -200, 200, DEFAULT_SETTINGS.shadowY),
    shadowColor: controls.shadowColor.value,
    shadowOpacity: clampNumber(controls.shadowOpacity.valueAsNumber, 0, 100, DEFAULT_SETTINGS.shadowOpacity),
  };
  updateShadowColorText();
}

function updateShadowControls() {
  const disabled = !settings.shadow;
  controls.shadowX.disabled = disabled;
  controls.shadowY.disabled = disabled;
  controls.shadowColor.disabled = disabled;
  controls.shadowOpacity.disabled = disabled;
}

function updateShadowColorText() {
  shadowColorText.textContent = settings.shadowColor.toUpperCase();
}

function clampNumber(value: number, min: number, max: number, fallback: number) {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function clampEvenNumber(value: number, min: number, max: number, fallback: number) {
  return Math.round(clampNumber(value, min, max, fallback) / 2) * 2;
}

function setupScene() {
  stopRunner();
  Matter.Composite.clear(engine.world, false, true);
  Matter.Engine.clear(engine);
  engine.gravity.y = settings.gravity;
  canvas.width = settings.width;
  canvas.height = settings.height;
  canvasLabel.textContent = `${settings.width} x ${settings.height}`;
  fitPreviewCanvas();

  iconBodies = [];
  sideWallsAdded = false;
  floorAdded = false;
  addSideWalls();
  render();
}

function fitPreviewCanvas() {
  const availableWidth = stage.clientWidth;
  const availableHeight = stage.clientHeight;
  if (!availableWidth || !availableHeight) return;

  const scale = Math.min(availableWidth / settings.width, availableHeight / settings.height);
  canvas.style.width = `${Math.floor(settings.width * scale)}px`;
  canvas.style.height = `${Math.floor(settings.height * scale)}px`;
}

function addSideWalls() {
  if (sideWallsAdded) return;

  const wallSize = Math.max(settings.width, settings.height) * 2;
  const wallOptions: Matter.IChamferableBodyDefinition = {
    isStatic: true,
    friction: 1,
    restitution: 0,
  };

  Matter.Composite.add(engine.world, [
    Matter.Bodies.rectangle(-wallSize / 2, settings.height / 2, wallSize, settings.height + wallSize, wallOptions),
    Matter.Bodies.rectangle(settings.width + wallSize / 2, settings.height / 2, wallSize, settings.height + wallSize, wallOptions),
  ]);

  sideWallsAdded = true;
}

function addFloor() {
  if (floorAdded) return;

  const wallSize = Math.max(settings.width, settings.height) * 2;
  const wallOptions: Matter.IChamferableBodyDefinition = {
    isStatic: true,
    friction: 1,
    restitution: 0,
  };

  Matter.Composite.add(
    engine.world,
    Matter.Bodies.rectangle(settings.width / 2, settings.height + wallSize / 2, settings.width + wallSize, wallSize, wallOptions),
  );

  floorAdded = true;
}

function startSimulation() {
  setupScene();
  spawnIcons();
  hasGeneratedPreview = true;
  updateButtonStates();
  runner = Matter.Runner.create({
    delta: 1000 / 60,
    isFixed: true,
  });
  Matter.Runner.run(runner, engine);
  setStatus("正在从画布外向上抛出，随后自由落体堆叠。");
}

function stopRunner() {
  if (runner) {
    Matter.Runner.stop(runner);
    runner = null;
  }
}

function spawnIcons() {
  const shuffledAssets = shuffleAssets(assets);
  const count = shuffledAssets.length;
  const averageWidth = getAverageIconWidth();
  const columns = Math.max(1, Math.floor(settings.width / (averageWidth * 0.85)));
  const startY = settings.height + settings.iconHeight * 2;
  const launchSpeed = -Math.max(22, Math.min(64, settings.height / 55 + settings.iconHeight / 4.5));

  for (let index = 0; index < count; index += 1) {
    const asset = shuffledAssets[index];
    const dimensions = getIconDimensions(asset);
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = ((column + 0.5) / columns) * settings.width + random(-averageWidth * 0.18, averageWidth * 0.18);
    const y = startY + row * settings.iconHeight * 0.72 + random(-settings.iconHeight * 0.2, settings.iconHeight * 0.2);
    const body = Matter.Bodies.rectangle(x, y, dimensions.width, dimensions.height, {
      friction: settings.friction,
      frictionAir: 0.006,
      restitution: settings.restitution,
      density: 0.002,
      chamfer: { radius: Math.max(4, Math.min(dimensions.width, dimensions.height) * 0.08) },
      angle: random(-0.55, 0.55),
      sleepThreshold: 40,
    });

    Matter.Body.setVelocity(body, {
      x: random(-2.8, 2.8),
      y: launchSpeed + random(-3.5, 1.8) - row * 0.6,
    });
    Matter.Body.setAngularVelocity(body, random(-0.04, 0.04));
    Matter.Composite.add(engine.world, body);
    iconBodies.push({ body, asset, ...dimensions });
  }
}

function shuffleAssets(source: IconAsset[]) {
  const shuffled = [...source];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function updateLaunchPhase() {
  if (floorAdded || !iconBodies.length) return;

  const allIconsAreFalling = iconBodies.every(({ body }) => body.velocity.y >= -0.08);
  const atLeastOneIconEnteredCanvas = iconBodies.some(({ body, height }) => body.position.y < settings.height - height * 0.5);

  if (allIconsAreFalling && atLeastOneIconEnteredCanvas) {
    addFloor();
  }
}

function getAverageIconWidth() {
  if (!assets.length) return settings.iconHeight;
  const totalWidth = assets.reduce((sum, asset) => sum + getIconDimensions(asset).width, 0);
  return totalWidth / assets.length;
}

function getIconDimensions(asset: IconAsset) {
  const ratio = asset.image.naturalWidth / asset.image.naturalHeight;
  return {
    width: settings.iconHeight * ratio,
    height: settings.iconHeight,
  };
}

function renderLoop() {
  if (!isRecording) {
    updateLaunchPhase();
    render();
  }
  animationFrame = requestAnimationFrame(renderLoop);
}

function render() {
  drawBackground();

  for (const iconBody of iconBodies) {
    drawIcon(iconBody);
  }

  drawOverlay();
}

function drawBackground() {
  ctx.fillStyle = settings.background;
  ctx.fillRect(0, 0, settings.width, settings.height);

  if (backgroundAsset) {
    drawCoverImage(backgroundAsset.image);
  }

  drawSubtleFloor();
}

function drawCoverImage(image: HTMLImageElement) {
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const canvasRatio = settings.width / settings.height;
  const width = imageRatio > canvasRatio ? settings.height * imageRatio : settings.width;
  const height = imageRatio > canvasRatio ? settings.height : settings.width / imageRatio;
  const x = (settings.width - width) / 2;
  const y = (settings.height - height) / 2;
  ctx.drawImage(image, x, y, width, height);
}

function drawOverlay() {
  if (overlayAsset) {
    drawCoverImage(overlayAsset.image);
  }
}

function drawSubtleFloor() {
  const gradient = ctx.createLinearGradient(0, settings.height * 0.55, 0, settings.height);
  gradient.addColorStop(0, "rgba(255,255,255,0)");
  gradient.addColorStop(1, "rgba(0,0,0,0.08)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, settings.width, settings.height);
}

function drawIcon(iconBody: IconBody) {
  const { body, asset, width, height } = iconBody;
  const { x, y } = body.position;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(body.angle);

  if (settings.shadow) {
    ctx.shadowColor = hexToRgba(settings.shadowColor, settings.shadowOpacity / 100);
    ctx.shadowBlur = Math.max(10, height * 0.16);
    ctx.shadowOffsetX = settings.shadowX;
    ctx.shadowOffsetY = settings.shadowY;
  }

  ctx.drawImage(asset.image, -width / 2, -height / 2, width, height);
  ctx.restore();
}

async function loadIconAsset(file: File): Promise<IconAsset> {
  const loaded = await loadImageFromFile(file);
  return {
    id: crypto.randomUUID(),
    name: file.name,
    signature: getFileSignature(file),
    ...loaded,
  };
}

function getFileSignature(file: File) {
  return `${file.name}::${file.size}::${file.lastModified}`;
}

async function loadImageFromFile(file: File): Promise<{ image: HTMLImageElement; url: string }> {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.decoding = "async";
  image.src = url;

  await image.decode().catch(
    () =>
      new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error(`无法加载图片：${file.name}`));
      }),
  );

  return { image, url };
}

function drawAssetList() {
  assetCount.textContent = `已上传(${assets.length})`;
  buttons.clearIcons.disabled = assets.length === 0;

  if (!assets.length) {
    assetList.innerHTML = "";
    assetList.closest(".assetPanel")?.classList.add("isHidden");
    return;
  }

  assetList.closest(".assetPanel")?.classList.remove("isHidden");
  assetList.innerHTML = "";
  for (const asset of assets) {
    const item = document.createElement("div");
    item.className = "asset";
    item.title = asset.name;
    item.innerHTML = `
      <img alt="" src="${asset.url}" />
      <span>${asset.name}</span>
      <button type="button" class="removeAssetButton" aria-label="移除 ${asset.name}" data-asset-id="${asset.id}">−</button>
    `;
    assetList.append(item);
  }

  assetList.querySelectorAll<HTMLButtonElement>(".removeAssetButton").forEach((button) => {
    button.addEventListener("click", () => {
      const assetId = button.dataset.assetId;
      if (assetId) removeAsset(assetId);
    });
  });
}

function drawBackgroundPreview() {
  if (!backgroundAsset) {
    const isDefaultBackground = settings.background.toLowerCase() === DEFAULT_SETTINGS.background.toLowerCase();
    backgroundPreview.innerHTML = isDefaultBackground
      ? ""
      : `
        <span class="colorSwatch" style="background:${settings.background}"></span>
        <span>${settings.background.toUpperCase()}</span>
        <button id="clearBackgroundButton" type="button">移除</button>
      `;
  } else {
    backgroundPreview.innerHTML = `
      <img alt="" src="${backgroundAsset.url}" />
      <span>${backgroundAsset.name}</span>
      <button id="clearBackgroundButton" type="button">移除</button>
    `;
  }

  const clearBackgroundButton = document.getElementById("clearBackgroundButton") as HTMLButtonElement | null;
  if (!clearBackgroundButton) {
    return;
  }

  buttons.clearBackground = clearBackgroundButton;
  buttons.clearBackground.addEventListener("click", () => {
    cleanupBackground();
    backgroundAsset = null;
    backgroundFileInput.value = "";
    settings.background = DEFAULT_SETTINGS.background;
    controls.background.value = settings.background;
    drawBackgroundPreview();
    render();
    updateButtonStates();
    setStatus("已恢复默认背景色。");
  });
}

function drawOverlayPreview() {
  if (!overlayAsset) {
    overlayPreview.innerHTML = "";
  } else {
    overlayPreview.innerHTML = `
      <img alt="" src="${overlayAsset.url}" />
      <span>${overlayAsset.name}</span>
      <button id="clearOverlayButton" type="button">移除</button>
    `;
  }

  const clearOverlayButton = document.getElementById("clearOverlayButton") as HTMLButtonElement | null;
  if (!clearOverlayButton) {
    return;
  }

  buttons.clearOverlay = clearOverlayButton;
  buttons.clearOverlay.addEventListener("click", () => {
    cleanupOverlay();
    overlayAsset = null;
    overlayFileInput.value = "";
    drawOverlayPreview();
    render();
    updateButtonStates();
    setStatus("已清除前景图。");
  });
}

function removeAsset(assetId: string) {
  const target = assets.find((asset) => asset.id === assetId);
  if (!target) return;

  URL.revokeObjectURL(target.url);
  assets = assets.filter((asset) => asset.id !== assetId);
  hasGeneratedPreview = false;
  drawAssetList();
  setupScene();
  updateButtonStates();
  setStatus(`已移除图标：${target.name}`);
}

function cleanupAssets() {
  for (const asset of assets) {
    URL.revokeObjectURL(asset.url);
  }
}

function cleanupBackground() {
  if (backgroundAsset) {
    URL.revokeObjectURL(backgroundAsset.url);
  }
}

function cleanupOverlay() {
  if (overlayAsset) {
    URL.revokeObjectURL(overlayAsset.url);
  }
}

function downloadCanvasPng() {
  render();
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `icon-fall-${settings.width}x${settings.height}.png`;
  link.click();
  setStatus("PNG 已导出。");
}

async function exportVideo() {
  if (isRecording) return;

  isRecording = true;
  toggleExportState(true);
  setStatus("正在准备离线导出。");
  await nextFrame();

  try {
    const mp4Blob = await exportNativeFrameVideo().catch(async (error) => {
      console.warn(error);
      setStatus("本地 ffmpeg 不可用，改用浏览器合成。");
      await nextFrame();
      return exportOfflineFrameVideo();
    });
    const url = URL.createObjectURL(mp4Blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `icon-fall-${settings.width}x${settings.height}-${settings.duration}s.mp4`;
    link.click();
    URL.revokeObjectURL(url);
    setStatus("视频已导出为 MP4。");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "视频导出失败。");
  } finally {
    isRecording = false;
    toggleExportState(false);
  }
}

async function exportNativeFrameVideo() {
  setupScene();
  spawnIcons();

  setStatus("正在连接本地 ffmpeg。");
  await nextFrame();

  const startResponse = await fetch("/api/export/start", { method: "POST" });
  const contentType = startResponse.headers.get("content-type") ?? "";
  if (!startResponse.ok || !contentType.includes("application/json")) {
    throw new Error("Local ffmpeg export API is unavailable.");
  }

  const { id } = (await startResponse.json()) as { id?: string };
  if (!id) {
    throw new Error("Local ffmpeg export did not return an export id.");
  }

  const totalFrames = settings.duration * settings.fps;
  const frameDuration = 1000 / settings.fps;
  const progressStep = Math.max(1, Math.round(totalFrames / 100));
  let finished = false;

  try {
    for (let frame = 0; frame < totalFrames; frame += 1) {
      Matter.Engine.update(engine, frameDuration);
      updateLaunchPhase();
      render();

      const frameBlob = await canvasToBlob("image/jpeg", 0.92);
      const frameResponse = await fetch(`/api/export/${id}/frame?index=${frame}`, {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: frameBlob,
      });

      if (!frameResponse.ok) {
        throw new Error("本地 ffmpeg 帧写入失败。");
      }

      if (frame % progressStep === 0) {
        setStatus(`正在发送视频帧：${Math.round((frame / totalFrames) * 100)}%`);
        await nextFrame();
      }
    }

    setStatus("本地 ffmpeg 正在合成 MP4。");
    await nextFrame();

    const finishResponse = await fetch(`/api/export/${id}/finish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fps: settings.fps }),
    });

    if (!finishResponse.ok) {
      throw new Error(await finishResponse.text());
    }

    finished = true;
    return await finishResponse.blob();
  } finally {
    if (!finished) {
      await fetch(`/api/export/${id}/cancel`, { method: "POST" }).catch(() => undefined);
    }
  }
}

async function exportOfflineFrameVideo() {
  setupScene();
  spawnIcons();

  setStatus(ffmpegLoaded ? "正在准备逐帧生成。" : "正在加载 MP4 合成器，首次导出会稍慢。");
  await nextFrame();
  const encoder = await getFfmpeg();
  const exportId = Date.now();
  const frameNames: string[] = [];
  const outputName = `icon-fall-${exportId}.mp4`;
  const totalFrames = settings.duration * settings.fps;
  const frameDuration = 1000 / settings.fps;
  const progressStep = Math.max(1, Math.round(totalFrames / 100));

  try {
    setStatus("正在逐帧生成视频画面。");
    await nextFrame();

    for (let frame = 0; frame < totalFrames; frame += 1) {
      Matter.Engine.update(engine, frameDuration);
      updateLaunchPhase();
      render();

      const frameName = `frame-${exportId}-${String(frame).padStart(6, "0")}.jpg`;
      const frameBlob = await canvasToBlob("image/jpeg", 0.92);
      await encoder.writeFile(frameName, new Uint8Array(await frameBlob.arrayBuffer()));
      frameNames.push(frameName);

      if (frame % progressStep === 0) {
        setStatus(`正在逐帧生成：${Math.round((frame / totalFrames) * 100)}%`);
        await nextFrame();
      }
    }

    setStatus("正在合成 MP4。");
    await nextFrame();
    await encoder.exec([
      "-framerate",
      String(settings.fps),
      "-i",
      `frame-${exportId}-%06d.jpg`,
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "18",
      "-pix_fmt",
      "yuv420p",
      "-r",
      String(settings.fps),
      "-movflags",
      "+faststart",
      outputName,
    ]);

    const data = await encoder.readFile(outputName);
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
    const buffer = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(buffer).set(bytes);
    return new Blob([buffer], { type: "video/mp4" });
  } finally {
    for (const frameName of frameNames) {
      await encoder.deleteFile(frameName).catch(() => undefined);
    }
    await encoder.deleteFile(outputName).catch(() => undefined);
  }
}

function canvasToBlob(type: string, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("无法生成视频帧。"));
        }
      },
      type,
      quality,
    );
  });
}

async function getFfmpeg() {
  if (!ffmpeg) {
    ffmpeg = new FFmpeg();
  }

  if (!ffmpegLoaded) {
    await ffmpeg.load({
      coreURL: ffmpegCoreUrl,
      wasmURL: ffmpegCoreWasmUrl,
    });
    ffmpegLoaded = true;
  }

  return ffmpeg;
}

function toggleExportState(recording: boolean) {
  isRecording = recording;
  updateButtonStates();
  recordBadge.textContent = recording ? "导出中" : "待机";
  recordBadge.classList.toggle("active", recording);
}

function updateButtonStates() {
  const hasIcons = assets.length > 0;
  buttons.start.disabled = isRecording || !hasIcons;
  buttons.reset.disabled = isRecording || !hasIcons;
  buttons.snapshot.disabled = isRecording || !hasGeneratedPreview;
  buttons.video.disabled = isRecording || !hasGeneratedPreview;
  buttons.clearIcons.disabled = isRecording || !hasIcons;
  if (buttons.clearBackground.isConnected) {
    buttons.clearBackground.disabled = isRecording;
  }
  if (buttons.clearOverlay.isConnected) {
    buttons.clearOverlay.disabled = isRecording;
  }
}

function setStatus(message: string) {
  statusNode.textContent = message;
}

function random(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function hexToRgba(hex: string, alpha: number) {
  const normalized = hex.replace("#", "");
  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function nextFrame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

async function waitUntil(targetTime: number) {
  const delay = targetTime - performance.now();
  if (delay > 4) {
    await new Promise<void>((resolve) => window.setTimeout(resolve, delay));
  }
  await nextFrame();
}

window.addEventListener("beforeunload", () => {
  cleanupAssets();
  cleanupBackground();
  cleanupOverlay();
  cancelAnimationFrame(animationFrame);
});
