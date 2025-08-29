import './App.css'

/**
 * 主应用组件 - 为 Three.js 3D 场景预留容器
 */
function App() {
  return (
    <div className="app">
      {/* Three.js 场景容器 */}
      <div id="three-container" style={{ width: '100vw', height: '100vh' }}>
        <h1>Three.js 3D Scene</h1>
        <p>准备开始 3D 开发...</p>
      </div>
    </div>
  )
}

export default App
