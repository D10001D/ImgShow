# ImgShow

图片模拟动态展示工具。用户上传一组图片后，工具会用物理引擎模拟图片的重力掉落或中心聚合运动，并支持导出静态 PNG 和 MP4 视频。

## 功能模块

- 图片上传：支持批量上传 PNG、JPEG、WebP、SVG 图片，自动去重并显示上传列表。
- 物理动画：使用 Matter.js 生成重力掉落、中心聚合、摩擦、弹性和碰撞效果。
- 画布设置：可调整画布宽度、高度和图标高度。
- 背景设置：支持纯色背景，也支持上传背景图；背景图以 cover 方式铺满画布。
- 前景设置：支持上传前景图，前景图覆盖在掉落图片之上。
- 投影设置：支持开关投影，调整 X/Y 偏移、颜色和透明度。
- 动画参数：可调整动画效果、入场/重力、散开、摩擦、弹性、视频时长和 FPS。
- 预览生成：点击“开始生成”后开始模拟并实时渲染到 canvas。
- PNG 导出：把当前 canvas 画面导出为 PNG。
- 视频导出：逐帧渲染动画并导出 MP4。

## 项目结构

```text
.
├── index.html              # Vite 入口 HTML
├── package.json            # npm 脚本和依赖
├── package-lock.json       # 锁定依赖版本
├── server.mjs              # 本地开发服务器和视频导出 API
├── src/
│   ├── main.ts             # 应用主逻辑、UI、物理模拟、渲染和导出
│   ├── styles.css          # 全部界面样式
│   ├── vite-env.d.ts       # Vite 类型声明
│   └── assets/             # 面板中使用的 SVG 图标
└── tsconfig.json           # TypeScript 配置
```

## 环境和依赖

建议开发环境：

- Node.js：建议使用 20.x 或更高版本；当前开发机使用 `v22.11.0`。
- npm：当前开发机使用 `10.9.0`。
- Git：用于拉取、提交和推送代码。
- 现代浏览器：建议使用 Chrome、Edge 或 Safari 的较新版本。
- ffmpeg：可选，但建议安装。安装后视频导出会优先使用本机 ffmpeg，速度和稳定性更好。

运行依赖：

- `matter-js`：物理引擎，负责重力、碰撞、摩擦、弹性和刚体模拟。
- `@ffmpeg/ffmpeg`：浏览器端 WebAssembly MP4 合成器，作为本机 ffmpeg 不可用时的回退方案。
- `@ffmpeg/core`：`@ffmpeg/ffmpeg` 使用的核心文件。
- `@ffmpeg/util`：ffmpeg WebAssembly 文件读写辅助工具。

开发依赖：

- `vite`：本地开发、模块加载和生产构建。
- `typescript`：类型检查和编译。
- `@types/matter-js`：Matter.js 的 TypeScript 类型声明。

依赖版本由 `package-lock.json` 锁定。换电脑开发时不要手动复制 `node_modules/`，在项目根目录运行 `npm install` 即可恢复同一套依赖。

可选环境变量：

```bash
FFMPEG_PATH=/absolute/path/to/ffmpeg npm run dev
```

当系统 `PATH` 中没有 ffmpeg，或者想指定某个 ffmpeg 可执行文件时，可以使用 `FFMPEG_PATH`。

## 本地开发

```bash
git clone git@github.com:D10001D/ImgShow.git
cd ImgShow
npm install
npm run dev
```

开发服务器默认地址：

```text
http://localhost:5173/
```

构建检查：

```bash
npm run build
```

## 关键实现

- UI 直接在 `src/main.ts` 中通过 `app.innerHTML` 生成。
- 所有 DOM 引用集中在 `getElement()` 和 `controls` / `buttons` 对象附近。
- 默认参数在 `DEFAULT_SETTINGS` 中维护。
- 表单读取逻辑在 `readControls()`，界面同步逻辑在 `syncControls()`。
- Matter.js 场景初始化在 `setupScene()`，图片生成在 `spawnIcons()`。
- 中心聚合图片生成在 `spawnGatherBodies()`，聚合帧推进在 `applyGatherForces()`。
- 画布渲染入口是 `render()`，渲染循环是 `renderLoop()`。
- 背景、图标、前景分别由 `drawBackground()`、`drawIcon()`、`drawOverlay()` 绘制。
- 按钮可用状态集中由 `updateButtonStates()` 控制。

## 中心聚合效果

中心聚合模式用于模拟图片从画面四周外侧冲向中心，碰撞后立即向外散开的运动：

- 入场起点：图片从画布四周以外生成，不再预先受到画布边界阻挡。
- 入场参数：动画面板中的“入场”参数直接控制向中心聚拢的速度。
- 中心碰撞：当图片进入中心碰撞区并发生碰撞，或整体距离已经足够接近中心时，立即触发散开。
- 散开运动：散开时沿中心反方向释放速度，并叠加少量切向速度和旋转，避免碰撞后停留在中心。
- 导出一致性：预览和 MP4 导出都使用同一套聚合逐帧更新逻辑，确保导出结果和预览运动一致。

## 视频导出机制

视频导出优先使用本地 `server.mjs` 提供的 API：

- `POST /api/export/start`：创建一次导出任务。
- `POST /api/export/:id/frame?index=...`：接收前端逐帧上传的 JPEG。
- `POST /api/export/:id/finish`：调用本机 ffmpeg 合成 MP4。
- `POST /api/export/:id/cancel`：清理失败或取消的导出任务。

如果本地 ffmpeg 不可用，前端会回退到 `@ffmpeg/ffmpeg` 的 WebAssembly 导出方式。

`server.mjs` 会优先查找这些 ffmpeg 路径：

- `FFMPEG_PATH` 环境变量
- `/Applications/theme-workshop.app/Contents/depends/darwin/ffmpeg`
- 部分本机应用内置的 ffmpeg
- 系统 `PATH` 中的 `ffmpeg`

## 开发注意点

- `node_modules/` 和 `dist/` 已在 `.gitignore` 中排除，不需要提交。
- 修改样式主要看 `src/styles.css`。
- 修改功能、按钮状态、导出逻辑主要看 `src/main.ts`。
- 修改本地视频导出服务主要看 `server.mjs`。
- 提交前建议运行 `npm run build`。
