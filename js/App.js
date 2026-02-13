import GardenScene from './three/GardenScene.js';
import UIManager from './ui/UIManager.js';

export class App {
  constructor() {
    console.log('App constructor called');
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.gardenScene = null;
    this.uiManager = null;
    this.placementCount = 0;
  }

  async start() {
    console.log('App.start() called');
    await this.initThree();
    await this.initUI();
    this.setupInteraction();
    this.animate();
  }

  async initThree() {
    console.log('initThree() called');
    const THREE = window.THREE;
    console.log('THREE:', THREE);
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB);

    // Camera - Fixed top-down angle
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 15, 12);
    this.camera.lookAt(0, 0, 0);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    document.body.appendChild(this.renderer.domElement);

    // Lights
    const sun = new THREE.DirectionalLight(0xffffff, 0.8);
    sun.position.set(10, 20, 10);
    sun.castShadow = true;
    sun.shadow.camera.left = -20;
    sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 20;
    sun.shadow.camera.bottom = -20;
    this.scene.add(sun);

    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambient);

    // Garden Scene
    this.gardenScene = new GardenScene(this.scene);
    await this.gardenScene.init();

    // Handle window resize
    window.addEventListener('resize', () => this.onResize());
  }

  async initUI() {
    this.uiManager = new UIManager();
    await this.uiManager.init();

    // Connect UI to Garden
    this.uiManager.onItemSelect = (itemId, category) => {
      this.gardenScene.selectItem(itemId, category);
    };

    // Day/Night toggle
    this.uiManager.addDayNightToggle((isNight) => {
      this.gardenScene.toggleDayNight(isNight);
    });

    // Track placements
    this.gardenScene.onItemPlaced = (count) => {
      this.placementCount = count;
      if (this.placementCount >= 3) {
        setTimeout(() => this.uiManager.showWinScreen(), 500);
      }
    };
  }

  setupInteraction() {
    const canvas = this.renderer.domElement;
    
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      
      this.gardenScene.onTap({ x, y }, this.camera);
    });
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }
}
