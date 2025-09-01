# 3D 模型拆分最小实例

这是一个基于 Three.js 和 React 的 3D 模型拆分演示项目的最小实现版本。

## 功能特性

- ✨ 加载 3D 模型（iPhone 17 Pro）
- 🔧 实时拆分模型组件
- 🎮 鼠标交互控制（旋转、缩放、平移）
- 📱 响应式设计
- ⚡ 轻量化实现，移除了复杂的光照和 HDR 环境

## 技术栈

- **React 19** - 用户界面框架
- **Three.js** - 3D 图形库
- **Tween.js** - 动画库
- **Vite** - 构建工具

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 使用说明

1. **鼠标控制**：
   - 左键拖拽：旋转视角
   - 右键拖拽：平移视角
   - 滚轮：缩放

2. **拆分控制**：
   - 使用右侧面板的滑块调整拆分程度（0-500）
   - 点击"重置模型"按钮恢复原始状态

## 项目结构

```
src/
├── App.jsx          # 主应用组件
├── App.css          # 样式文件
├── main.jsx         # 应用入口
└── index.css        # 全局样式

public/
└── iphone_17_pro.glb # 3D 模型文件
```

## 核心实现

- **模型加载**：使用 GLTFLoader 加载 .glb 格式的 3D 模型
- **拆分算法**：简单的随机分散算法，沿 XYZ 轴方向移动各个 Mesh
- **动画系统**：基于 Tween.js 实现平滑的位置过渡动画
- **场景渲染**：基础的环境光 + 方向光照明方案

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
