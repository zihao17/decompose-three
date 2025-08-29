# Decompose Three.js Project

一个基于 React + Three.js 的 3D 分解展示项目，使用 Vite 构建工具和 pnpm 包管理器。

## 技术栈

- **React 19.1.1** - 前端框架
- **Three.js 0.179.1** - 3D 图形库
- **@tweenjs/tween.js 25.0.0** - 动画补间库
- **Vite 7.1.2** - 构建工具
- **pnpm** - 包管理器

## 快速开始

### 安装依赖
```bash
pnpm install
```

### 启动开发服务器
```bash
pnpm run dev
```

### 构建生产版本
```bash
pnpm run build
```

### 预览生产版本
```bash
pnpm run preview
```

## 项目结构

```
decompose-three/
├── public/
│   ├── iphone_14_pro.glb    # 3D 模型文件
│   └── vite.svg
├── src/
│   ├── App.jsx              # 主应用组件
│   ├── App.css              # 应用样式
│   ├── index.css            # 全局样式
│   └── main.jsx             # 应用入口
├── package.json
├── vite.config.js
└── README.md
```

## 功能特性

- 🎯 全屏 3D 场景容器
- 🎨 现代化 UI 设计
- 📱 响应式布局
- ⚡ 快速热更新
- 🔧 ESLint 代码规范

## 开发说明

项目已配置好 Three.js 开发环境，可以直接在 `src/App.jsx` 中开始 3D 场景开发。

## License

MIT