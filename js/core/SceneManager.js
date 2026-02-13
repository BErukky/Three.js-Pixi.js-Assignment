export default class SceneManager {
    constructor() {
        const THREE = window.THREE;
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('three-canvas'),
            antialias: true,
            alpha: false
        });
        
        // Fixed Camera Setup (User Requirement)
        // Adjusting for "Top of mountain looking down" feel
        this.camera.position.set(0, 20, 10);
        this.camera.lookAt(0, 0, 0);

        this.setupLights();
    }

    init() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        
        // Handle resize
        window.addEventListener('resize', this.onResize.bind(this));
    }

    setupLights() {
        const THREE = window.THREE;
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(5, 10, 5);
        dirLight.castShadow = true;
        this.scene.add(dirLight);
    }

    update(dt) {
        // Render the scene
        this.renderer.render(this.scene, this.camera);
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}
