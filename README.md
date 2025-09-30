# 2026年车险保费规划 · 可视化分析

全新项目结构基于 [Vite](https://vitejs.dev/)，将原有单文件应用拆分为模块化的 CSS 与 JavaScript，方便后续扩展为组件化或前端框架工程。

## 使用说明

### 安装依赖

```bash
npm install
```

### 本地开发

```bash
npm run dev
```

Vite 会启动本地开发服务器（默认端口 `5173`），支持热更新。

### 生产构建

```bash
npm run build
```

构建产物输出在 `dist/` 目录，可通过 `npm run preview` 进行本地预览。

### 代码格式化

```bash
npm run format
```

使用 Prettier 统一格式化 `src/` 目录下的 JS/CSS 以及根目录的 `index.html`。

## 项目结构

```
├─ index.html           # 页面骨架，加载模块化脚本
├─ src/
│  ├─ app.js            # 业务逻辑与可视化控制
│  ├─ main.js           # 入口文件，导入样式与脚本
│  └─ styles/
│     └─ main.css       # 全局样式及组件样式
├─ package.json         # 项目依赖与脚本
├─ package-lock.json
└─ README.md
```

## 后续建议

- 将 `src/app.js` 按数据层、图表层、表单逻辑拆分成多个模块，逐步演进为 Vue/React 组件。
- 引入单元测试（Vitest + Testing Library）覆盖关键数据处理逻辑。
- 根据需要开启代码分割或按需加载，降低构建后的单个 JS 包体积。
