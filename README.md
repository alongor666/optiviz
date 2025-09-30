# OptiViz - 车险保费结构分析可视化平台

基于 [Vite](https://vitejs.dev/) + [ECharts](https://echarts.apache.org/) 构建的现代化车险保费数据分析平台，提供交互式可视化分析工具，支持多维度数据筛选、实时图表展示和数据导入导出功能。

## ✨ 核心功能

- 🎯 **多维度数据筛选**：支持按车型、能源类型、机构等维度灵活筛选
- 📊 **8种专业图表**：柱状图、矩阵图、占比分布、层级图、瀑布图等
- 📁 **数据管理**：支持JSON/CSV/Excel多格式导入导出
- 🎨 **现代化UI**：苹果发布会风格的暗色主题设计
- 📱 **响应式布局**：完美适配桌面端和移动端
- ⚡ **高性能优化**：代码分割、懒加载、缓存优化

## 🚀 技术特色

- **模块化架构**：清晰的代码组织结构，易于维护和扩展
- **性能优化**：Vite构建工具，支持热更新和快速构建
- **数据驱动**：响应式数据管理，实时图表更新
- **用户体验**：流畅的交互动画和直观的操作界面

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
│  ├─ app.js            # 主应用逻辑与事件绑定
│  ├─ main.js           # 入口文件，导入样式与脚本
│  ├─ charts/
│  │  └─ index.js       # 图表初始化与渲染逻辑
│  ├─ managers/
│  │  └─ dataManager.js # 数据管理、导入导出功能
│  ├─ store/
│  │  └─ dataStore.js   # 数据存储与状态管理
│  └─ styles/
│     └─ main.css       # 全局样式及组件样式
├─ vite.config.js       # Vite构建配置
├─ package.json         # 项目依赖与脚本
└─ README.md
```

## 🎨 界面预览

- **主控制台**：顶部筛选区域，支持多维度数据过滤
- **图表展示**：8个专业图表模块，实时响应数据变化
- **数据管理**：侧边栏数据管理面板，支持增删改查操作
- **导入导出**：支持多种格式的数据导入导出功能

## 📈 图表类型

1. **保费结构柱状图** - 展示各车型燃油与新能源保费对比
2. **新能源占比分布** - 按占比从高到低展示渗透情况
3. **规模与渗透矩阵** - 结合规模与渗透率的散点矩阵
4. **能源类型层级图** - 分层展示能源类型与车型贡献
5. **保费构成瀑布图** - 逐项拆解燃油与新能源贡献
6. **双轴对比图** - 保费规模与占比的双轴展示
7. **车型占比饼图** - 各车型总保费占比分布
8. **趋势分析图** - 数据变化趋势可视化

## 🔧 性能优化

- **代码分割**：将ECharts、XLSX、html2canvas等大型依赖独立打包
- **懒加载**：图表按需初始化，提升首屏加载速度
- **缓存策略**：合理的浏览器缓存配置
- **包体积优化**：通过Vite配置实现最佳的构建产物

## 🛠️ 开发规划

### 已完成功能
- ✅ 模块化架构重构
- ✅ 8种专业图表实现
- ✅ 多维度数据筛选
- ✅ 数据导入导出功能
- ✅ 响应式UI设计
- ✅ 代码分割优化

### 后续优化计划
- 🔄 **性能提升**：实现图表懒加载和虚拟滚动
- 🧪 **测试覆盖**：引入Vitest + Testing Library单元测试
- 📦 **组件化**：逐步演进为Vue/React组件架构
- 🌐 **国际化**：支持多语言界面
- 📊 **数据源**：支持API接口和实时数据更新
- 🔐 **权限管理**：用户角色和数据权限控制

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🤝 贡献指南

欢迎提交Issue和Pull Request来帮助改进项目！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 📧 Email: [your-email@example.com]
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/optiviz/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/your-username/optiviz/discussions)
