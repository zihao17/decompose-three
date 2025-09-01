import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Tween, Group } from "@tweenjs/tween.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

import "./App.css";

/**
 * 主应用组件 - Three.js 3D 场景展示 iPhone 14 Pro 模型
 */
function App() {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const animationIdRef = useRef(null);
  const modelRef = useRef(null);
  const meshListRef = useRef([]);
  const tweenGroupRef = useRef(new Group()); // TWEEN 动画组实例

  // 拆分控制状态
  const [decomposeValue, setDecomposeValue] = useState(0);
  const [isDecomposed, setIsDecomposed] = useState(false);

  /**
   * 获取模型的所有 Mesh 列表
   * @param {THREE.Object3D} model - 3D 模型对象
   */
  const getMeshList = (model) => {
    const meshList = [];
    model.traverse((child) => {
      if (child.isMesh && child.material) {
        meshList.push({
          mesh: child,
          name: child.name || `mesh_${meshList.length}`,
          originalPosition: child.position.clone(),
        });
      }
    });
    meshListRef.current = meshList;
  };

  /**
   * 模型拆分方法
   * @param {number} decompose - 拆分距离大小
   */
  const setModelMeshDecompose = (decompose) => {
    const meshList = meshListRef.current;

    // 如果没有找到任何 Mesh，尝试重新获取
    if (meshList.length === 0 && modelRef.current) {
      getMeshList(modelRef.current);
      return;
    }

    // 如果没有找到任何 Mesh，直接返回
    if (meshList.length === 0) {
      return false;
    }

    // 简化的位置移动动画函数
    const modelDecomposeMove = (mesh, targetPosition) => {
      const currentPos = {
        x: mesh.position.x,
        y: mesh.position.y,
        z: mesh.position.z,
      };

      const tween = new Tween(currentPos)
        .to(targetPosition, 800)
        .onUpdate(() => {
          mesh.position.set(currentPos.x, currentPos.y, currentPos.z);
        });

      tweenGroupRef.current.add(tween);
      tween.start();
    };

    meshList.forEach((item, i) => {
      const { mesh, originalPosition } = item;

      // 只处理 Mesh 类型的对象
      if (mesh.type === "Mesh") {
        let targetPosition;

        if (decompose === 0) {
          // 还原到原始位置
          targetPosition = {
            x: originalPosition.x,
            y: originalPosition.y,
            z: originalPosition.z,
          };
        } else {
          // 增强的拆分算法 - 更明显的个性化移动距离
          const length = meshList.length;
          const angleStep = (2 * Math.PI) / length;
          const angle = i * angleStep;

          // 计算mesh原始位置到中心的距离（考虑X轴和Z轴，Y轴保持不变）
          const originalDistance = Math.sqrt(
            originalPosition.x * originalPosition.x +
              originalPosition.z * originalPosition.z
          );

          // 增强的移动距离计算，X和Z轴变化更大，Y轴保持不变
          const baseRadius = decompose * 0.08; // 大幅增加基础缩放因子，提升拆分效果

          // 根据mesh索引和原始距离创建更大的差异化
          const indexFactor = 1 + (i % 4) * 0.8; // 增加索引差异到0.8倍
          const distanceFactor = Math.max(
            0.2,
            Math.min(4.0, originalDistance * 3 + 1.0)
          ); // 进一步扩大距离因子范围
          const personalizedRadius = baseRadius * indexFactor * distanceFactor;

          // 计算拆分方向：X轴和Z轴方向，Y轴保持不变
          let directionX, directionZ;
          if (originalDistance > 0.05) {
            // 使用原始位置的X和Z轴方向
            directionX = originalPosition.x / originalDistance;
            directionZ = originalPosition.z / originalDistance;
          } else {
            // 原始位置太接近中心，使用索引决定方向
            const angle = (i / meshList.length) * Math.PI * 2;
            directionX = Math.cos(angle);
            directionZ = Math.sin(angle);
          }

          const x = originalPosition.x + personalizedRadius * directionX;
          const y = originalPosition.y; // Y轴保持原始位置不变，避免上下移动
          const z = originalPosition.z + personalizedRadius * directionZ; // Z轴可以移动

          targetPosition = { x, y, z };
        }

        // 执行拆解动画
        modelDecomposeMove(mesh, targetPosition);
      }
    });

    setIsDecomposed(decompose > 0);
  };

  /**
   * 处理拆分滑块变化
   * @param {Event} event - 滑块事件
   */
  const handleDecomposeChange = (event) => {
    const value = parseFloat(event.target.value);
    setDecomposeValue(value);

    // 如果没有mesh列表，先尝试获取
    if (meshListRef.current.length === 0 && modelRef.current) {
      getMeshList(modelRef.current);
      setTimeout(() => {
        setModelMeshDecompose(value);
      }, 100);
    } else {
      setModelMeshDecompose(value);
    }
  };

  /**
   * 重置模型到原始状态
   */
  const resetModel = () => {
    setDecomposeValue(0);
    setModelMeshDecompose(0);
  };

  useEffect(() => {
    if (!containerRef.current) return;

    // 创建场景
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2a2a2a);
    sceneRef.current = scene;

    // 创建相机
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 5);

    // 创建渲染器
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    rendererRef.current = renderer;
    containerRef.current.appendChild(renderer.domElement);

    // 添加轨道控制器
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = true;
    controls.enablePan = true;

    // 添加基础环境光（增加强度）
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    // 添加主方向光（增加强度）
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 4096;
    directionalLight.shadow.mapSize.height = 4096;
    directionalLight.shadow.camera.near = 0.1;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    scene.add(directionalLight);

    // 添加补光 - 从另一个角度照亮模型
    const fillLight = new THREE.DirectionalLight(0x87ceeb, 1.0);
    fillLight.position.set(-5, 5, 10);
    scene.add(fillLight);

    // 添加背光 - 增强轮廓
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.3);
    rimLight.position.set(0, 0, -10);
    scene.add(rimLight);

    // 添加点光源 - 局部高光
    const pointLight1 = new THREE.PointLight(0xffffff, 1.2, 20);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xff6b6b, 0.8, 15);
    pointLight2.position.set(-5, -5, 3);
    scene.add(pointLight2);

    // 添加聚光灯 - 聚焦照明
    const spotLight = new THREE.SpotLight(0xffffff, 1.0, 30, Math.PI / 6, 0.1);
    spotLight.position.set(0, 15, 0);
    spotLight.target.position.set(0, 0, 0);
    spotLight.castShadow = true;
    spotLight.shadow.mapSize.width = 2048;
    spotLight.shadow.mapSize.height = 2048;
    scene.add(spotLight);
    scene.add(spotLight.target);

    // 加载环境贴图（HDR）
    const rgbeLoader = new RGBELoader();
    rgbeLoader.load(
      "/venice_sunset_1k.hdr",
      (texture) => {
        // 设置环境贴图映射方式
        texture.mapping = THREE.EquirectangularReflectionMapping;

        // 设置场景环境光照（IBL - Image Based Lighting）
        scene.environment = texture;

        // 可选：设置场景背景（如果想要HDR背景）
        // scene.background = texture;

        console.log("HDR environment map loaded successfully");
      },
      (progress) => {
        console.log(
          "HDR loading progress:",
          (progress.loaded / progress.total) * 100 + "%"
        );
      },
      (error) => {
        console.error("Error loading HDR environment map:", error);
      }
    );

    // 加载 iPhone 17 Pro 模型
    const loader = new GLTFLoader();
    loader.load(
      "/iphone_17_pro.glb",
      (gltf) => {
        const model = gltf.scene;

        // 调整模型大小和位置
        model.scale.setScalar(3);
        model.position.set(0, 0, 0);

        // 计算模型包围盒，用于自动调整相机位置
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);

        // 根据模型大小调整相机位置
        camera.position.set(maxDim * 1.5, maxDim * 0.8, maxDim * 1.5);
        camera.lookAt(0, 0, 0);

        scene.add(model);
        modelRef.current = model;

        // 获取模型的所有 Mesh 列表
        getMeshList(model);
      },
      undefined,
      (error) => {
        console.error("模型加载失败:", error);
        alert("模型加载失败，请检查文件路径和网络连接");
      }
    );

    // 渲染循环
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);

      // 更新控制器
      controls.update();

      // 更新 TWEEN 动画组
      tweenGroupRef.current.update();

      // 渲染场景
      renderer.render(scene, camera);
    };
    animate();

    // 处理窗口大小变化
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // 清理函数
    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      controls.dispose();
    };
  }, []);

  return (
    <div className="app">
      {/* Three.js 场景容器 */}
      <div
        ref={containerRef}
        id="three-container"
        style={{ width: "100vw", height: "100vh", overflow: "hidden" }}
      />

      {/* 控制说明 */}
      <div className="controls-info">
        <p>🖱️ 鼠标左键：旋转视角</p>
        <p>🖱️ 鼠标右键：平移视角</p>
        <p>🖱️ 滚轮：缩放</p>
      </div>

      {/* 模型拆分控制面板 */}
      <div className="decompose-controls">
        <h3>🔧 模型拆分控制</h3>
        <div className="control-group">
          <label htmlFor="decompose-slider">拆分程度:</label>
          <input
            id="decompose-slider"
            type="range"
            min="0"
            max="500"
            step="1"
            value={decomposeValue}
            onChange={handleDecomposeChange}
            className="decompose-slider"
          />
          <span className="value-display">{decomposeValue.toFixed(1)}</span>
        </div>
        <div className="control-buttons">
          <button
            onClick={resetModel}
            className="reset-btn"
            disabled={!isDecomposed}
          >
            🔄 重置模型
          </button>
        </div>
        <div className="status-info">
          <p>状态: {isDecomposed ? "已拆分" : "完整模型"}</p>
          <p>Mesh 数量: {meshListRef.current.length}</p>
          <p>当前拆分值: {decomposeValue}</p>
        </div>
      </div>
    </div>
  );
}

export default App;
