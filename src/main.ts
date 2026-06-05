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
  scatter: number;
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

type AspectPreset = {
  id: string;
  label: string;
  width: number;
  height: number;
  canvasWidth: number;
  canvasHeight: number;
};

type Language = "zh" | "en";
type EffectMode = "gravity" | "gather";

const CANVAS_MIN_SIZE = 1;
const CANVAS_MAX_SIZE = 3840;

const DEFAULT_SETTINGS: Settings = {
  width: 1500,
  height: 2000,
  iconHeight: 128,
  gravity: 1,
  scatter: 0.55,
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

const ASPECT_PRESETS: AspectPreset[] = [
  { id: "1:1", label: "1:1", width: 1, height: 1, canvasWidth: 1024, canvasHeight: 1024 },
  { id: "1:2", label: "1:2", width: 1, height: 2, canvasWidth: 1200, canvasHeight: 2400 },
  { id: "2:1", label: "2:1", width: 2, height: 1, canvasWidth: 2400, canvasHeight: 1200 },
  { id: "2:3", label: "2:3", width: 2, height: 3, canvasWidth: 1200, canvasHeight: 1800 },
  { id: "3:2", label: "3:2", width: 3, height: 2, canvasWidth: 1800, canvasHeight: 1200 },
  { id: "3:4", label: "3:4", width: 3, height: 4, canvasWidth: 1500, canvasHeight: 2000 },
  { id: "4:3", label: "4:3", width: 4, height: 3, canvasWidth: 2000, canvasHeight: 1500 },
  { id: "9:16", label: "9:16", width: 9, height: 16, canvasWidth: 1440, canvasHeight: 2560 },
  { id: "16:9", label: "16:9", width: 16, height: 9, canvasWidth: 2560, canvasHeight: 1440 },
];

const EFFECT_MODES: EffectMode[] = ["gravity", "gather"];

const TRANSLATIONS = {
  zh: {
    tagline: "模拟重力动态展示工具",
    uploadImages: "上传图片",
    uploadImageTitle: "上传图标图片",
    uploadedCount: "已上传({count})",
    emptyAssets: "还没有上传图标",
    clear: "清空",
    canvas: "画布",
    size: "尺寸",
    lockAspect: "锁定比例",
    background: "背景",
    fillColor: "填充颜色",
    uploadBackground: "上传背景图",
    foreground: "前景",
    uploadForeground: "上传前景图",
    iconHeightTitle: "元素尺寸(高度)，宽度自动",
    durationTitle: "动画时长",
    fpsTitle: "帧率",
    shadow: "投影",
    enableShadow: "启用投影",
    animation: "动画",
    animationEffect: "动画效果",
    gravityEffect: "重力效果",
    gatherEffect: "中心聚合",
    gravity: "重力",
    gatherEntry: "入场",
    scatter: "散开",
    friction: "摩擦",
    restitution: "弹性",
    start: "开始生成",
    reset: "重置",
    preview: "预览",
    exportPng: "导出图片",
    exportVideo: "导出视频",
    remove: "移除",
    language: "语言",
    statusInitial: "上传图标后开始生成。",
    duplicateOnly: "这些图标已经上传过，未重复添加。",
    addedIcons: "新增 {count} 个图标。",
    addedIconsWithDuplicates: "新增 {count} 个图标，已跳过 {duplicates} 个重复图标。",
    backgroundImageSet: "已设置背景图：{name}",
    backgroundColorSet: "已设置背景色：{color}",
    overlaySet: "已设置前景图：{name}",
    uploadRequired: "请先上传至少一个图标。",
    resetDone: "已重置画面。",
    clearIconsDone: "已清空全部图标。",
    clearBackgroundDone: "已清除背景图，恢复纯色背景。",
    clearOverlayDone: "已清除前景图。",
    aspectChanged: "已切换画布比例：{ratio}",
    effectChanged: "已切换动画效果：{effect}",
    simulationStarted: "正在从画布外向上抛出，随后自由落体堆叠。",
    gatherStarted: "正在从四周聚合到画布中心。",
    imageLoadError: "无法加载图片：{name}",
    defaultBackgroundRestored: "已恢复默认背景色。",
    removedIcon: "已移除图标：{name}",
    pngExported: "PNG 已导出。",
    preparingExport: "正在准备离线导出。",
    localFfmpegFallback: "本地 ffmpeg 不可用，改用浏览器合成。",
    videoExported: "视频已导出为 MP4。",
    videoExportFailed: "视频导出失败。",
    connectingFfmpeg: "正在连接本地 ffmpeg。",
    frameWriteFailed: "本地 ffmpeg 帧写入失败。",
    sendingFrames: "正在发送视频帧：{percent}%",
    nativeComposing: "本地 ffmpeg 正在合成 MP4。",
    preparingFrames: "正在准备逐帧生成。",
    loadingEncoder: "正在加载 MP4 合成器，首次导出会稍慢。",
    generatingFrames: "正在逐帧生成视频画面。",
    generatingProgress: "正在逐帧生成：{percent}%",
    composingMp4: "正在合成 MP4。",
    frameGenerationFailed: "无法生成视频帧。",
  },
  en: {
    tagline: "Gravity motion showcase tool",
    uploadImages: "Upload Images",
    uploadImageTitle: "Upload icon images",
    uploadedCount: "Uploaded ({count})",
    emptyAssets: "No icons uploaded",
    clear: "Clear",
    canvas: "Canvas",
    size: "Size",
    lockAspect: "Lock aspect ratio",
    background: "Background",
    fillColor: "Fill color",
    uploadBackground: "Upload background",
    foreground: "Foreground",
    uploadForeground: "Upload foreground",
    iconHeightTitle: "Element size (height), width auto",
    durationTitle: "Animation duration",
    fpsTitle: "Frame rate",
    shadow: "Shadow",
    enableShadow: "Enable shadow",
    animation: "Animation",
    animationEffect: "Animation effect",
    gravityEffect: "Gravity",
    gatherEffect: "Center Gather",
    gravity: "Gravity",
    gatherEntry: "Entry",
    scatter: "Scatter",
    friction: "Friction",
    restitution: "Bounce",
    start: "Generate",
    reset: "Reset",
    preview: "Preview",
    exportPng: "Export Image",
    exportVideo: "Export Video",
    remove: "Remove",
    language: "Language",
    statusInitial: "Upload icons to start generating.",
    duplicateOnly: "These icons are already uploaded.",
    addedIcons: "Added {count} icons.",
    addedIconsWithDuplicates: "Added {count} icons, skipped {duplicates} duplicates.",
    backgroundImageSet: "Background image set: {name}",
    backgroundColorSet: "Background color set: {color}",
    overlaySet: "Foreground image set: {name}",
    uploadRequired: "Upload at least one icon first.",
    resetDone: "Canvas reset.",
    clearIconsDone: "All icons cleared.",
    clearBackgroundDone: "Background image cleared and color restored.",
    clearOverlayDone: "Foreground image cleared.",
    aspectChanged: "Canvas ratio changed: {ratio}",
    effectChanged: "Animation effect changed: {effect}",
    simulationStarted: "Launching icons upward, then falling and stacking.",
    gatherStarted: "Gathering icons into the center.",
    imageLoadError: "Unable to load image: {name}",
    defaultBackgroundRestored: "Default background restored.",
    removedIcon: "Removed icon: {name}",
    pngExported: "PNG exported.",
    preparingExport: "Preparing offline export.",
    localFfmpegFallback: "Local ffmpeg unavailable, using browser export.",
    videoExported: "Video exported as MP4.",
    videoExportFailed: "Video export failed.",
    connectingFfmpeg: "Connecting to local ffmpeg.",
    frameWriteFailed: "Failed to write frame to local ffmpeg.",
    sendingFrames: "Sending video frames: {percent}%",
    nativeComposing: "Local ffmpeg is composing MP4.",
    preparingFrames: "Preparing frame generation.",
    loadingEncoder: "Loading MP4 encoder. First export may take longer.",
    generatingFrames: "Generating video frames.",
    generatingProgress: "Generating frames: {percent}%",
    composingMp4: "Composing MP4.",
    frameGenerationFailed: "Unable to generate video frame.",
  },
} as const;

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
          <p data-i18n="tagline">模拟重力动态展示工具</p>
        </div>
      </div>

      <section class="panelSection iconSection">
        <div class="sectionTitleRow">
          <h2 data-i18n="uploadImages">上传图片</h2>
          <label class="iconAddButton" title="上传图标图片" aria-label="上传图标图片" data-i18n-title="uploadImageTitle" data-i18n-aria-label="uploadImageTitle">
            <span>+</span>
            <input id="fileInput" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" multiple title="上传图标图片" aria-label="上传图标图片" data-i18n-title="uploadImageTitle" data-i18n-aria-label="uploadImageTitle" />
          </label>
        </div>
        <div class="assetPanel">
          <div class="assetTools">
            <div id="assetCount" class="assetCount">已上传(0)</div>
            <button id="clearIconsButton" type="button" data-i18n="clear">清空</button>
          </div>
          <div id="assetList" class="assetList"><span>还没有上传图标</span></div>
        </div>
      </section>

      <section class="panelSection canvasSection">
        <div class="sectionTitleRow">
          <h2 data-i18n="canvas">画布</h2>
          <div class="sizePresetControl">
            <button id="aspectRatioButton" class="sizePresetButton" type="button" aria-haspopup="menu" aria-expanded="false">尺寸</button>
            <div id="aspectPresetMenu" class="sizePresetMenu" role="menu" hidden>
              ${ASPECT_PRESETS.map((preset) => `<button type="button" role="menuitem" data-aspect-preset="${preset.id}">${preset.label}</button>`).join("")}
            </div>
          </div>
        </div>
        <div class="canvasDimensionRow">
          <label class="compactInput"><span>w</span><input id="widthInput" type="number" min="1" max="3840" step="10" /></label>
          <button id="aspectLockButton" class="aspectLockButton" type="button" title="锁定比例" aria-label="锁定比例" aria-pressed="false" data-i18n-title="lockAspect" data-i18n-aria-label="lockAspect">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 13a5 5 0 0 0 7.07 0l2-2a5 5 0 0 0-7.07-7.07l-1.14 1.14" />
              <path d="M14 11a5 5 0 0 0-7.07 0l-2 2a5 5 0 0 0 7.07 7.07l1.14-1.14" />
            </svg>
          </button>
          <label class="compactInput"><span>h</span><input id="heightInput" type="number" min="1" max="3840" step="10" /></label>
        </div>
      </section>

      <section class="panelSection">
        <div class="sectionTitleRow">
          <h2 data-i18n="background">背景</h2>
          <div class="miniActionGroup">
            <label class="miniIconButton" title="填充颜色" aria-label="填充颜色" data-i18n-title="fillColor" data-i18n-aria-label="fillColor">
              <img alt="" src="${fillColorIconUrl}" />
              <input id="backgroundInput" type="color" title="填充颜色" aria-label="填充颜色" data-i18n-title="fillColor" data-i18n-aria-label="fillColor" />
            </label>
            <label class="miniIconButton" title="上传背景图" aria-label="上传背景图" data-i18n-title="uploadBackground" data-i18n-aria-label="uploadBackground">
              <img alt="" src="${uploadImageIconUrl}" />
              <input id="backgroundFileInput" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" title="上传背景图" aria-label="上传背景图" data-i18n-title="uploadBackground" data-i18n-aria-label="uploadBackground" />
            </label>
          </div>
        </div>
        <div id="backgroundPreview" class="layerPreview">
          <button id="clearBackgroundButton" type="button">移除</button>
        </div>
      </section>

      <section class="panelSection">
        <div class="sectionTitleRow">
          <h2 data-i18n="foreground">前景</h2>
          <label class="miniIconButton" title="上传前景图" aria-label="上传前景图" data-i18n-title="uploadForeground" data-i18n-aria-label="uploadForeground">
            <img alt="" src="${uploadImageIconUrl}" />
            <input id="overlayFileInput" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" title="上传前景图" aria-label="上传前景图" data-i18n-title="uploadForeground" data-i18n-aria-label="uploadForeground" />
          </label>
        </div>
        <div id="overlayPreview" class="layerPreview">
          <button id="clearOverlayButton" type="button">移除</button>
        </div>
      </section>

      <section class="panelSection">
        <div class="sectionTitleRow">
          <h2 data-i18n="shadow">投影</h2>
          <label class="checkIcon" title="启用投影" data-i18n-title="enableShadow"><input id="shadowInput" type="checkbox" /><span></span></label>
        </div>
        <div class="shadowGrid">
          <label class="compactInput"><span>X</span><input id="shadowXInput" type="number" min="-200" max="200" step="1" /></label>
          <label class="compactInput"><span>Y</span><input id="shadowYInput" type="number" min="-200" max="200" step="1" /></label>
          <label class="compactInput colorInput"><input id="shadowColorInput" type="color" /><span id="shadowColorText">#000000</span></label>
          <label class="compactInput opacityInput"><input id="shadowOpacityInput" type="number" min="0" max="100" step="1" /><span>%</span></label>
        </div>
      </section>

      <section class="panelSection">
        <h2 data-i18n="animation">动画</h2>
        <div class="animationMetrics">
          <label class="compactInput" title="元素尺寸(高度)，宽度自动" aria-label="元素尺寸(高度)，宽度自动" data-i18n-title="iconHeightTitle" data-i18n-aria-label="iconHeightTitle"><img class="inputIcon" alt="" src="${iconSizeIconUrl}" title="元素尺寸(高度)，宽度自动" data-i18n-title="iconHeightTitle" /><input id="iconHeightInput" type="number" min="32" max="420" step="4" title="元素尺寸(高度)，宽度自动" aria-label="元素尺寸(高度)，宽度自动" data-i18n-title="iconHeightTitle" data-i18n-aria-label="iconHeightTitle" /></label>
          <label class="compactInput" title="动画时长" aria-label="动画时长" data-i18n-title="durationTitle" data-i18n-aria-label="durationTitle"><img class="inputIcon" alt="" src="${videoDurationIconUrl}" title="动画时长" data-i18n-title="durationTitle" /><input id="durationInput" type="number" min="2" max="30" step="1" title="动画时长" aria-label="动画时长" data-i18n-title="durationTitle" data-i18n-aria-label="durationTitle" /></label>
          <label class="compactInput" title="帧率" aria-label="帧率" data-i18n-title="fpsTitle" data-i18n-aria-label="fpsTitle"><img class="inputIcon" alt="" src="${videoFpsIconUrl}" title="帧率" data-i18n-title="fpsTitle" /><input id="fpsInput" type="number" min="12" max="60" step="1" title="帧率" aria-label="帧率" data-i18n-title="fpsTitle" data-i18n-aria-label="fpsTitle" /></label>
        </div>
        <div class="sizePresetControl effectSelectControl">
          <button id="effectButton" class="sizePresetButton" type="button" aria-haspopup="menu" aria-expanded="false">重力效果</button>
          <div id="effectMenu" class="sizePresetMenu effectMenu" role="menu" hidden>
            ${EFFECT_MODES.map((mode) => `<button type="button" role="menuitem" data-effect-mode="${mode}" data-effect-label="${mode}">${mode}</button>`).join("")}
          </div>
        </div>
        <div id="gravityRangePanel" class="rangePanel">
          <label><span id="gravityRangeLabel" data-i18n="gravity">重力</span><input id="gravityInput" type="range" min="0.2" max="2.4" step="0.05" /></label>
          <label id="scatterRangeLabel" class="gatherRangeOnly"><span data-i18n="scatter">散开</span><input id="scatterInput" type="range" min="0" max="1" step="0.01" /></label>
          <label><span data-i18n="friction">摩擦</span><input id="frictionInput" type="range" min="0" max="1" step="0.01" /></label>
          <label><span data-i18n="restitution">弹性</span><input id="restitutionInput" type="range" min="0" max="0.8" step="0.01" /></label>
        </div>
      </section>

      <section class="panelSection actions">
        <button id="startButton" class="primary" type="button" data-i18n="start">开始生成</button>
        <button id="resetButton" type="button" data-i18n="reset">重置</button>
      </section>

      <p id="status" class="status">上传图标后开始生成。</p>
    </aside>

    <section class="stageWrap">
      <div class="stageHeader">
        <div>
          <strong data-i18n="preview">预览</strong>
          <span id="canvasLabel">1500 x 2000</span>
        </div>
        <div class="previewActions">
          <button id="snapshotButton" type="button" data-i18n="exportPng">导出图片</button>
          <button id="videoButton" type="button" data-i18n="exportVideo">导出视频</button>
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
const canvasLabel = getElement<HTMLElement>("canvasLabel");
const stage = getElement<HTMLDivElement>("stage");
const shadowColorText = getElement<HTMLSpanElement>("shadowColorText");
const aspectPresetMenu = getElement<HTMLDivElement>("aspectPresetMenu");
const effectMenu = getElement<HTMLDivElement>("effectMenu");
const gravityRangePanel = getElement<HTMLDivElement>("gravityRangePanel");
const gravityRangeLabel = getElement<HTMLSpanElement>("gravityRangeLabel");
const scatterRangeLabel = getElement<HTMLLabelElement>("scatterRangeLabel");

const controls = {
  width: getElement<HTMLInputElement>("widthInput"),
  height: getElement<HTMLInputElement>("heightInput"),
  iconHeight: getElement<HTMLInputElement>("iconHeightInput"),
  gravity: getElement<HTMLInputElement>("gravityInput"),
  scatter: getElement<HTMLInputElement>("scatterInput"),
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
  aspectRatio: getElement<HTMLButtonElement>("aspectRatioButton"),
  effect: getElement<HTMLButtonElement>("effectButton"),
  aspectLock: getElement<HTMLButtonElement>("aspectLockButton"),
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
let exportProgressPercent: number | null = null;
let isAspectRatioLocked = true;
let lockedAspectRatio = DEFAULT_SETTINGS.width / DEFAULT_SETTINGS.height;
let selectedAspectPresetId = "3:4";
let selectedEffectMode: EffectMode = "gravity";
let gatherStartTime = 0;
let gatherElapsedMs = 0;
let gatherBurstApplied = false;
let currentLanguage: Language = getSystemLanguage();

syncControls();
applyLanguage();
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
    setStatus(t("duplicateOnly"));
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
  setStatus(
    duplicateCount > 0
      ? t("addedIconsWithDuplicates", { count: loadedAssets.length, duplicates: duplicateCount })
      : t("addedIcons", { count: loadedAssets.length }),
  );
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
  setStatus(t("backgroundImageSet", { name: file.name }));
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
  setStatus(t("backgroundColorSet", { color: settings.background }));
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
  setStatus(t("overlaySet", { name: file.name }));
});

buttons.aspectRatio.addEventListener("click", () => {
  setAspectMenuOpen(aspectPresetMenu.hidden);
});

buttons.effect.addEventListener("click", () => {
  setEffectMenuOpen(effectMenu.hidden);
});

aspectPresetMenu.querySelectorAll<HTMLButtonElement>("[data-aspect-preset]").forEach((button) => {
  button.addEventListener("click", () => {
    const presetId = button.dataset.aspectPreset;
    if (!presetId) return;
    setAspectMenuOpen(false);
    applyAspectPreset(presetId);
  });
});

effectMenu.querySelectorAll<HTMLButtonElement>("[data-effect-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    const mode = button.dataset.effectMode as EffectMode | undefined;
    if (!mode) return;
    setEffectMenuOpen(false);
    applyEffectMode(mode);
  });
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Node)) return;
  if (!buttons.aspectRatio.parentElement?.contains(target)) {
    setAspectMenuOpen(false);
  }
  if (!buttons.effect.parentElement?.contains(target)) {
    setEffectMenuOpen(false);
  }
});

controls.width.addEventListener("input", () => {
  updateCanvasDimensions("width");
});

controls.height.addEventListener("input", () => {
  updateCanvasDimensions("height");
});

Object.values(controls).forEach((control) => {
  if (control === controls.background || control === controls.width || control === controls.height) return;
  control.addEventListener("input", () => {
    readControls();
    setupScene();
    updateShadowControls();
    updateButtonStates();
  });
});

buttons.start.addEventListener("click", () => {
  if (!assets.length) {
    setStatus(t("uploadRequired"));
    return;
  }

  startSimulation();
});

buttons.aspectLock.addEventListener("click", () => {
  isAspectRatioLocked = !isAspectRatioLocked;
  lockedAspectRatio = settings.width / settings.height;
  updateAspectControls();
});

buttons.reset.addEventListener("click", () => {
  stopRunner();
  hasGeneratedPreview = false;
  setupScene();
  updateButtonStates();
  setStatus(t("resetDone"));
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
  setStatus(t("clearIconsDone"));
});

buttons.clearBackground.addEventListener("click", () => {
  cleanupBackground();
  backgroundAsset = null;
  backgroundFileInput.value = "";
  drawBackgroundPreview();
  render();
  setStatus(t("clearBackgroundDone"));
});

buttons.clearOverlay.addEventListener("click", () => {
  cleanupOverlay();
  overlayAsset = null;
  overlayFileInput.value = "";
  drawOverlayPreview();
  render();
  setStatus(t("clearOverlayDone"));
});

buttons.snapshot.addEventListener("click", () => {
  downloadCanvasPng();
});

buttons.video.addEventListener("click", async () => {
  if (!assets.length) {
    setStatus(t("uploadRequired"));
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

function t(key: keyof (typeof TRANSLATIONS)["zh"], values: Record<string, string | number> = {}) {
  let message: string = TRANSLATIONS[currentLanguage][key];
  for (const [name, value] of Object.entries(values)) {
    message = message.replace(`{${name}}`, String(value));
  }
  return message;
}

function getSystemLanguage(): Language {
  return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
}

function applyLanguage() {
  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n as keyof (typeof TRANSLATIONS)["zh"] | undefined;
    if (key) element.textContent = t(key);
  });

  document.querySelectorAll<HTMLElement>("[data-i18n-title]").forEach((element) => {
    const key = element.dataset.i18nTitle as keyof (typeof TRANSLATIONS)["zh"] | undefined;
    if (key) element.title = t(key);
  });

  document.querySelectorAll<HTMLElement>("[data-i18n-aria-label]").forEach((element) => {
    const key = element.dataset.i18nAriaLabel as keyof (typeof TRANSLATIONS)["zh"] | undefined;
    if (key) element.setAttribute("aria-label", t(key));
  });

  buttons.aspectRatio.textContent = t("size");
  updateEffectControls();
  setStatus(t("statusInitial"));
}

function syncControls() {
  controls.width.value = String(settings.width);
  controls.height.value = String(settings.height);
  updateAspectControls(selectedAspectPresetId);
  controls.iconHeight.value = String(settings.iconHeight);
  controls.gravity.value = String(settings.gravity);
  controls.scatter.value = String(settings.scatter);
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
    width: clampInteger(controls.width.valueAsNumber, CANVAS_MIN_SIZE, CANVAS_MAX_SIZE, DEFAULT_SETTINGS.width),
    height: clampInteger(controls.height.valueAsNumber, CANVAS_MIN_SIZE, CANVAS_MAX_SIZE, DEFAULT_SETTINGS.height),
    iconHeight: clampNumber(controls.iconHeight.valueAsNumber, 32, 420, DEFAULT_SETTINGS.iconHeight),
    gravity: clampNumber(controls.gravity.valueAsNumber, 0.2, 2.4, DEFAULT_SETTINGS.gravity),
    scatter: clampNumber(controls.scatter.valueAsNumber, 0, 1, DEFAULT_SETTINGS.scatter),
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

function applyAspectPreset(value: string) {
  const preset = ASPECT_PRESETS.find((item) => item.id === value);
  if (!preset) {
    selectedAspectPresetId = "custom";
    updateAspectControls();
    return;
  }

  settings = {
    ...settings,
    width: preset.canvasWidth,
    height: preset.canvasHeight,
  };
  selectedAspectPresetId = value;
  controls.width.value = String(settings.width);
  controls.height.value = String(settings.height);
  lockedAspectRatio = settings.width / settings.height;
  setupScene();
  updateButtonStates();
  updateAspectControls(value);
  setStatus(t("aspectChanged", { ratio: preset.label }));
}

function updateCanvasDimensions(changedDimension: "width" | "height") {
  const changedControl = changedDimension === "width" ? controls.width : controls.height;
  if (changedControl.value === "") {
    selectedAspectPresetId = "custom";
    updateAspectControls();
    return;
  }

  if (isAspectRatioLocked) {
    const dimensions = getLockedCanvasDimensions(changedDimension);
    controls.width.value = String(dimensions.width);
    controls.height.value = String(dimensions.height);
  }

  readControls();
  selectedAspectPresetId = "custom";
  if (!isAspectRatioLocked) {
    lockedAspectRatio = settings.width / settings.height;
  }
  setupScene();
  updateButtonStates();
  updateAspectControls(selectedAspectPresetId);
}

function updateAspectControls(selectedPresetId = selectedAspectPresetId) {
  selectedAspectPresetId = selectedPresetId;
  buttons.aspectRatio.textContent = t("size");
  buttons.aspectLock.classList.toggle("isLocked", isAspectRatioLocked);
  buttons.aspectLock.setAttribute("aria-pressed", String(isAspectRatioLocked));
}

function setAspectMenuOpen(open: boolean) {
  aspectPresetMenu.hidden = !open;
  buttons.aspectRatio.setAttribute("aria-expanded", String(open));
}

function applyEffectMode(mode: EffectMode) {
  if (selectedEffectMode === mode) return;

  selectedEffectMode = mode;
  stopRunner();
  hasGeneratedPreview = false;
  setupScene();
  updateButtonStates();
  updateEffectControls();
  setStatus(t("effectChanged", { effect: getEffectLabel(mode) }));
}

function updateEffectControls() {
  buttons.effect.textContent = getEffectLabel(selectedEffectMode);
  gravityRangePanel.classList.remove("isHidden");
  gravityRangeLabel.textContent = selectedEffectMode === "gravity" ? t("gravity") : t("gatherEntry");
  scatterRangeLabel.classList.toggle("isHidden", selectedEffectMode !== "gather");

  effectMenu.querySelectorAll<HTMLButtonElement>("[data-effect-mode]").forEach((button) => {
    const mode = button.dataset.effectMode as EffectMode | undefined;
    if (!mode) return;
    button.textContent = getEffectLabel(mode);
  });
}

function setEffectMenuOpen(open: boolean) {
  effectMenu.hidden = !open;
  buttons.effect.setAttribute("aria-expanded", String(open));
}

function getEffectLabel(mode: EffectMode) {
  return mode === "gravity" ? t("gravityEffect") : t("gatherEffect");
}

function getLockedCanvasDimensions(changedDimension: "width" | "height") {
  let width = clampNumber(controls.width.valueAsNumber, CANVAS_MIN_SIZE, CANVAS_MAX_SIZE, settings.width);
  let height = clampNumber(controls.height.valueAsNumber, CANVAS_MIN_SIZE, CANVAS_MAX_SIZE, settings.height);

  if (changedDimension === "width") {
    height = width / lockedAspectRatio;
    if (height > CANVAS_MAX_SIZE) {
      height = CANVAS_MAX_SIZE;
      width = height * lockedAspectRatio;
    }
    if (height < CANVAS_MIN_SIZE) {
      height = CANVAS_MIN_SIZE;
      width = height * lockedAspectRatio;
    }
  } else {
    width = height * lockedAspectRatio;
    if (width > CANVAS_MAX_SIZE) {
      width = CANVAS_MAX_SIZE;
      height = width / lockedAspectRatio;
    }
    if (width < CANVAS_MIN_SIZE) {
      width = CANVAS_MIN_SIZE;
      height = width / lockedAspectRatio;
    }
  }

  return normalizeCanvasDimensions(width, height);
}

function normalizeCanvasDimensions(width: number, height: number) {
  return {
    width: clampInteger(width, CANVAS_MIN_SIZE, CANVAS_MAX_SIZE, DEFAULT_SETTINGS.width),
    height: clampInteger(height, CANVAS_MIN_SIZE, CANVAS_MAX_SIZE, DEFAULT_SETTINGS.height),
  };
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

function clampInteger(value: number, min: number, max: number, fallback: number) {
  return Math.round(clampNumber(value, min, max, fallback));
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
  gatherElapsedMs = 0;
  gatherStartTime = 0;
  gatherBurstApplied = false;
  sideWallsAdded = false;
  floorAdded = false;
  if (selectedEffectMode === "gravity") {
    engine.gravity.y = settings.gravity;
    addSideWalls();
  } else {
    engine.gravity.y = 0;
  }
  render();
}

function fitPreviewCanvas() {
  const stageStyles = getComputedStyle(stage);
  const horizontalPadding = parseFloat(stageStyles.paddingLeft) + parseFloat(stageStyles.paddingRight);
  const verticalPadding = parseFloat(stageStyles.paddingTop) + parseFloat(stageStyles.paddingBottom);
  const availableWidth = stage.clientWidth - horizontalPadding;
  const availableHeight = stage.clientHeight - verticalPadding;
  if (!availableWidth || !availableHeight) return;

  const scale = Math.min(1, availableWidth / settings.width, availableHeight / settings.height);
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

function addCanvasBounds() {
  if (sideWallsAdded && floorAdded) return;

  const wallSize = Math.max(settings.width, settings.height) * 2;
  const wallOptions: Matter.IChamferableBodyDefinition = {
    isStatic: true,
    friction: Math.max(0.05, settings.friction),
    restitution: Math.max(0.35, settings.restitution),
  };

  Matter.Composite.add(engine.world, [
    Matter.Bodies.rectangle(-wallSize / 2, settings.height / 2, wallSize, settings.height + wallSize, wallOptions),
    Matter.Bodies.rectangle(settings.width + wallSize / 2, settings.height / 2, wallSize, settings.height + wallSize, wallOptions),
    Matter.Bodies.rectangle(settings.width / 2, -wallSize / 2, settings.width + wallSize, wallSize, wallOptions),
    Matter.Bodies.rectangle(settings.width / 2, settings.height + wallSize / 2, settings.width + wallSize, wallSize, wallOptions),
  ]);

  sideWallsAdded = true;
  floorAdded = true;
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
  hasGeneratedPreview = true;
  updateButtonStates();

  if (selectedEffectMode === "gravity") {
    spawnIcons();
    runner = Matter.Runner.create({
      delta: 1000 / 60,
      isFixed: true,
    });
    Matter.Runner.run(runner, engine);
    setStatus(t("simulationStarted"));
    return;
  }

  startGatherEffect();
}

function stopRunner() {
  if (runner) {
    Matter.Runner.stop(runner);
    runner = null;
  }
}

function startGatherEffect() {
  spawnGatherBodies();
  gatherElapsedMs = 0;
  gatherStartTime = performance.now();
  gatherBurstApplied = false;
  setStatus(t("gatherStarted"));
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

function spawnGatherBodies() {
  const shuffledAssets = shuffleAssets(assets);
  const center = { x: settings.width / 2, y: settings.height / 2 };
  const edgeOffset = settings.iconHeight * 2.6;
  const entrySpeed = 7 + settings.gravity * 11;

  for (let index = 0; index < shuffledAssets.length; index += 1) {
    const asset = shuffledAssets[index];
    const dimensions = getIconDimensions(asset);
    const side = index % 4;
    const randomX = deterministicRange(index, 23, 0.08, 0.92) * settings.width;
    const randomY = deterministicRange(index, 29, 0.08, 0.92) * settings.height;
    const x = side === 0 ? randomX : side === 1 ? settings.width + dimensions.width + edgeOffset : side === 2 ? randomX : -dimensions.width - edgeOffset;
    const y = side === 0 ? -dimensions.height - edgeOffset : side === 1 ? randomY : side === 2 ? settings.height + dimensions.height + edgeOffset : randomY;
    const body = Matter.Bodies.rectangle(x, y, dimensions.width, dimensions.height, {
      friction: Math.min(settings.friction, 0.12),
      frictionAir: 0.001,
      restitution: Math.max(0.68, settings.restitution),
      density: 0.0018,
      chamfer: { radius: Math.max(4, Math.min(dimensions.width, dimensions.height) * 0.08) },
      angle: deterministicRange(index, 37, -0.75, 0.75),
      sleepThreshold: 80,
    });

    const target = {
      x: center.x + deterministicRange(index, 59, -settings.iconHeight * 0.18, settings.iconHeight * 0.18),
      y: center.y + deterministicRange(index, 61, -settings.iconHeight * 0.18, settings.iconHeight * 0.18),
    };
    const direction = Matter.Vector.normalise({
      x: target.x - x,
      y: target.y - y,
    });
    Matter.Body.setVelocity(body, {
      x: direction.x * deterministicRange(index, 43, entrySpeed * 0.82, entrySpeed * 1.28),
      y: direction.y * deterministicRange(index, 47, entrySpeed * 0.82, entrySpeed * 1.28),
    });
    Matter.Body.setAngularVelocity(body, deterministicRange(index, 53, -0.08, 0.08));
    Matter.Composite.add(engine.world, body);
    iconBodies.push({ body, asset, ...dimensions });
  }
}

function applyGatherForces() {
  if (!iconBodies.length) return;

  const center = { x: settings.width / 2, y: settings.height / 2 };
  const totalMs = settings.duration * 1000;
  const maxEntryMs = totalMs * 0.55;
  const targetSpeed = 7 + settings.gravity * 11;
  const averageDistance =
    iconBodies.reduce((sum, { body }) => sum + Matter.Vector.magnitude(Matter.Vector.sub(center, body.position)), 0) / iconBodies.length;
  const collisionRadius = Math.max(settings.iconHeight * 1.25, Math.min(settings.width, settings.height) * 0.11);
  const centralBodies = iconBodies.filter(({ body }) => Matter.Vector.magnitude(Matter.Vector.sub(center, body.position)) <= collisionRadius).length;
  const enoughBodiesAtCenter = centralBodies >= Math.max(1, Math.ceil(iconBodies.length * 0.3));
  const shouldScatter =
    (enoughBodiesAtCenter && hasGatherCenterCollision(center, collisionRadius * 1.35)) ||
    averageDistance <= collisionRadius ||
    gatherElapsedMs >= maxEntryMs;

  if (shouldScatter && !gatherBurstApplied) {
    scatterGatherBodies(center);
    return;
  }

  if (!gatherBurstApplied) {
    for (const { body } of iconBodies) {
      const toCenter = Matter.Vector.sub(center, body.position);
      const distance = Math.max(1, Matter.Vector.magnitude(toCenter));
      const direction = Matter.Vector.div(toCenter, distance);
      const currentSpeed = Matter.Vector.magnitude(body.velocity);
      const speed = currentSpeed > 0.01 ? currentSpeed : targetSpeed;
      const desiredVelocity = Matter.Vector.mult(direction, clampNumber(speed, targetSpeed * 0.82, targetSpeed * 1.28, targetSpeed));
      const steeredVelocity = Matter.Vector.add(Matter.Vector.mult(body.velocity, 0.74), Matter.Vector.mult(desiredVelocity, 0.26));
      Matter.Body.setVelocity(body, steeredVelocity);
    }
  }
}

function hasGatherCenterCollision(center: Matter.Vector, radius: number) {
  const bodies = iconBodies.map(({ body }) => body);

  for (let index = 0; index < bodies.length; index += 1) {
    const collisions = Matter.Query.collides(bodies[index], bodies.slice(index + 1));
    for (const collision of collisions) {
      const midpoint = Matter.Vector.mult(Matter.Vector.add(collision.bodyA.position, collision.bodyB.position), 0.5);
      if (Matter.Vector.magnitude(Matter.Vector.sub(center, midpoint)) <= radius) {
        return true;
      }
    }
  }

  return bodies.length === 1 && Matter.Vector.magnitude(Matter.Vector.sub(center, bodies[0].position)) <= radius;
}

function scatterGatherBodies(center: Matter.Vector) {
  if (gatherBurstApplied) return;

  gatherBurstApplied = true;
  const burstStrength = 9 + settings.scatter * 24 + settings.restitution * 8;
  for (const { body } of iconBodies) {
    const fromCenter = Matter.Vector.sub(body.position, center);
    const fallback = { x: deterministicRange(body.id, 61, -1, 1), y: deterministicRange(body.id, 67, -1, 1) };
    const direction = Matter.Vector.normalise(Matter.Vector.magnitude(fromCenter) > 0.001 ? fromCenter : fallback);
    const tangent = { x: -direction.y, y: direction.x };
    const tangentStrength = deterministicRange(body.id, 73, -settings.scatter * 4, settings.scatter * 4);
    const outgoingSpeed = Math.max(burstStrength, Matter.Vector.magnitude(body.velocity) * 0.9 + settings.scatter * 10);
    Matter.Body.setVelocity(body, {
      x: direction.x * outgoingSpeed + tangent.x * tangentStrength,
      y: direction.y * outgoingSpeed + tangent.y * tangentStrength,
    });
    Matter.Body.setAngularVelocity(body, body.angularVelocity + deterministicRange(body.id, 71, -0.12 - settings.scatter * 0.22, 0.12 + settings.scatter * 0.22));
  }
}

function deterministicRange(index: number, salt: number, min: number, max: number) {
  const value = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  const normalized = value - Math.floor(value);
  return min + normalized * (max - min);
}

function renderLoop() {
  if (!isRecording) {
    if (selectedEffectMode === "gravity") {
      updateLaunchPhase();
    } else if (hasGeneratedPreview && gatherStartTime) {
      gatherElapsedMs = performance.now() - gatherStartTime;
      for (let step = 0; step < 2; step += 1) {
        applyGatherForces();
        Matter.Engine.update(engine, 1000 / 120);
      }
    }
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

  if (selectedEffectMode === "gravity") {
    drawSubtleFloor();
  }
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
        image.onerror = () => reject(new Error(t("imageLoadError", { name: file.name })));
      }),
  );

  return { image, url };
}

function drawAssetList() {
  assetCount.textContent = t("uploadedCount", { count: assets.length });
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
      <button type="button" class="removeAssetButton" aria-label="${t("remove")} ${asset.name}" data-asset-id="${asset.id}">−</button>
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
        <button id="clearBackgroundButton" type="button">${t("remove")}</button>
      `;
  } else {
    backgroundPreview.innerHTML = `
      <img alt="" src="${backgroundAsset.url}" />
      <span>${backgroundAsset.name}</span>
      <button id="clearBackgroundButton" type="button">${t("remove")}</button>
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
    setStatus(t("defaultBackgroundRestored"));
  });
}

function drawOverlayPreview() {
  if (!overlayAsset) {
    overlayPreview.innerHTML = "";
  } else {
    overlayPreview.innerHTML = `
      <img alt="" src="${overlayAsset.url}" />
      <span>${overlayAsset.name}</span>
      <button id="clearOverlayButton" type="button">${t("remove")}</button>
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
    setStatus(t("clearOverlayDone"));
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
  setStatus(t("removedIcon", { name: target.name }));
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
  setStatus(t("pngExported"));
}

function prepareExportAnimation() {
  setupScene();
  hasGeneratedPreview = true;

  if (selectedEffectMode === "gravity") {
    spawnIcons();
    return;
  }

  spawnGatherBodies();
  gatherElapsedMs = 0;
  gatherBurstApplied = false;
}

function updateExportFrame(frame: number, frameDuration: number) {
  if (selectedEffectMode === "gravity") {
    Matter.Engine.update(engine, frameDuration);
    updateLaunchPhase();
    return;
  }

  gatherElapsedMs = frame * frameDuration;
  const steps = Math.max(1, Math.ceil(frameDuration / (1000 / 120)));
  const stepDuration = frameDuration / steps;
  for (let step = 0; step < steps; step += 1) {
    gatherElapsedMs = frame * frameDuration + step * stepDuration;
    applyGatherForces();
    Matter.Engine.update(engine, stepDuration);
  }
}

async function exportVideo() {
  if (isRecording) return;

  isRecording = true;
  setExportProgress(0);
  toggleExportState(true);
  setStatus(t("preparingExport"));
  await nextFrame();

  try {
    const mp4Blob = await exportNativeFrameVideo().catch(async (error) => {
      console.warn(error);
      setStatus(t("localFfmpegFallback"));
      await nextFrame();
      return exportOfflineFrameVideo();
    });
    const url = URL.createObjectURL(mp4Blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `icon-fall-${settings.width}x${settings.height}-${settings.duration}s.mp4`;
    link.click();
    URL.revokeObjectURL(url);
    setStatus(t("videoExported"));
  } catch (error) {
    setStatus(error instanceof Error ? error.message : t("videoExportFailed"));
  } finally {
    isRecording = false;
    exportProgressPercent = null;
    toggleExportState(false);
  }
}

async function exportNativeFrameVideo() {
  prepareExportAnimation();

  setStatus(t("connectingFfmpeg"));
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
      updateExportFrame(frame, frameDuration);
      render();

      const frameBlob = await canvasToBlob("image/jpeg", 0.92);
      const frameResponse = await fetch(`/api/export/${id}/frame?index=${frame}`, {
        method: "POST",
        headers: { "Content-Type": "image/jpeg" },
        body: frameBlob,
      });

      if (!frameResponse.ok) {
        throw new Error(t("frameWriteFailed"));
      }

      if (frame % progressStep === 0) {
        setExportProgress(Math.round((frame / totalFrames) * 100));
        await nextFrame();
      }
    }

    setExportProgress(100);
    setStatus(t("nativeComposing"));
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
  prepareExportAnimation();

  setStatus(ffmpegLoaded ? t("preparingFrames") : t("loadingEncoder"));
  await nextFrame();
  const encoder = await getFfmpeg();
  const exportId = Date.now();
  const frameNames: string[] = [];
  const outputName = `icon-fall-${exportId}.mp4`;
  const totalFrames = settings.duration * settings.fps;
  const frameDuration = 1000 / settings.fps;
  const progressStep = Math.max(1, Math.round(totalFrames / 100));

  try {
    setStatus(t("generatingFrames"));
    await nextFrame();

    for (let frame = 0; frame < totalFrames; frame += 1) {
      updateExportFrame(frame, frameDuration);
      render();

      const frameName = `frame-${exportId}-${String(frame).padStart(6, "0")}.jpg`;
      const frameBlob = await canvasToBlob("image/jpeg", 0.92);
      await encoder.writeFile(frameName, new Uint8Array(await frameBlob.arrayBuffer()));
      frameNames.push(frameName);

      if (frame % progressStep === 0) {
        setExportProgress(Math.round((frame / totalFrames) * 100));
        await nextFrame();
      }
    }

    setExportProgress(100);
    setStatus(t("composingMp4"));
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
          reject(new Error(t("frameGenerationFailed")));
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
}

function setExportProgress(percent: number) {
  exportProgressPercent = Math.max(0, Math.min(100, percent));
  updateButtonStates();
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
  buttons.video.textContent = exportProgressPercent === null ? t("exportVideo") : `${t("exportVideo")} ${exportProgressPercent}%`;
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
