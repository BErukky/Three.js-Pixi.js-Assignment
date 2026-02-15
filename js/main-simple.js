// Garden Makeover Playable - Simplified Version
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

console.log('Starting Garden Makeover...');

let scene, camera, renderer, pixiApp;
let selectedItem = null;
let gltfLoader;
let soilPlots = [];
let hasPlaced = false;
let isNightMode = false;
let sun, ambient;

// Simple item definitions
const ITEMS = {
  sheep: { name: 'Sheep', image: 'assets/images/sheep.png', color: 0xF5F5DC, sound: 'assets/sounds/sheep.mp3' },
  cow: { name: 'Cow', image: 'assets/images/cow.png', color: 0x8B4513, sound: 'assets/sounds/cow.mp3' },
  tomato: { name: 'Tomato', image: 'assets/images/tomato.png', color: 0xFF6347 },
  corn: { name: 'Corn', image: 'assets/images/corn.png', color: 0xFFD700 },
  strawberry: { name: 'Strawberry', image: 'assets/images/strawberry.png', color: 0xFF1493 }
};

window.addEventListener('load', function() {
  initThree();
  loadModels();
  initPixi();
  setupInteraction();
  animate();
});

function initThree() {
  scene = new THREE.Scene();
  
  camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 25, 25);
  camera.lookAt(0, 0, 0);
  
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderer.domElement);
  } catch (error) {
    console.error('WebGL initialization failed:', error);
    showFallbackMessage();
    return;
  }
  
  sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(10, 20, 10);
  sun.castShadow = true;
  scene.add(sun);
  
  ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);
  
  gltfLoader = new GLTFLoader();
  
  window.addEventListener('resize', onWindowResize);
  
  // Prevent zoom on mobile
  document.addEventListener('touchmove', function(e) {
    if (e.scale !== 1) { e.preventDefault(); }
  }, { passive: false });
}

function showFallbackMessage() {
  document.body.innerHTML = '<div style="color:white;text-align:center;padding:50px;font-size:24px;">WebGL not supported on this device. Please try on a different device.</div>';
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function loadModels() {
  gltfLoader.load('assets/gltf/ground.glb', function(gltf) {
    const ground = gltf.scene;
    ground.traverse(function(child) {
      if (child.isMesh) {
        child.receiveShadow = true;
      }
    });
    scene.add(ground);
    console.log('Ground loaded');
    createSoilPlots();
  });
  
  gltfLoader.load('assets/gltf/objects.glb', function(gltf) {
    const objects = gltf.scene;
    objects.traverse(function(child) {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    scene.add(objects);
    console.log('Objects loaded');
  });
}

function createSoilPlots() {
  const plotSize = 3;
  const plotSpacing = 4;
  const startX = -10;
  const startZ = -6;
  
  for (let i = 0; i < 4; i++) {
    const plotGeometry = new THREE.BoxGeometry(plotSize, 0.5, plotSize);
    const plotMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x8B4513,
      emissive: 0x2d1810
    });
    
    const plot = new THREE.Mesh(plotGeometry, plotMaterial);
    plot.position.set(startX, 0.25, startZ + (i * plotSpacing));
    plot.castShadow = true;
    plot.receiveShadow = true;
    plot.userData = { plotIndex: i, isEmpty: true };
    
    scene.add(plot);
    soilPlots.push(plot);
    
    console.log(`Created plot ${i} at position:`, plot.position);
  }
}

function initPixi() {
  pixiApp = new PIXI.Application({
    view: document.getElementById('pixi-canvas'),
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundAlpha: 0,
    resizeTo: window
  });
  
  createUI();
}

function createUI() {
  const isMobile = window.innerWidth < 768;
  const btnSize = isMobile ? 70 : 100;
  const gap = isMobile ? 10 : 15;
  const bottomMargin = isMobile ? 15 : 30;
  
  // Day/Night Toggle Button
  createDayNightButton();
  
  if (isMobile) {
    // Mobile Layout: Single row with all items
    const allItems = ['sheep', 'cow', 'tomato', 'corn', 'strawberry'];
    const totalWidth = allItems.length * btnSize + (allItems.length - 1) * gap;
    const startX = (window.innerWidth - totalWidth) / 2;
    
    allItems.forEach((item, i) => {
      const btn = createItemButton(item, btnSize);
      btn.x = startX + i * (btnSize + gap);
      btn.y = window.innerHeight - bottomMargin - btnSize;
      pixiApp.stage.addChild(btn);
    });
    
    // Mobile Instruction
    const instruction = new PIXI.Text('Tap item, then tap plot', {
      fontFamily: 'Arial',
      fontSize: 16,
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
      fontWeight: 'bold'
    });
    instruction.anchor.set(0.5);
    instruction.x = window.innerWidth / 2;
    instruction.y = 25;
    pixiApp.stage.addChild(instruction);
  } else {
    // Desktop Layout: Two sections
    const animalLabel = new PIXI.Text('Animals', {
      fontFamily: 'Arial',
      fontSize: 20,
      fill: '#ffffff',
      fontWeight: 'bold',
      stroke: '#000000',
      strokeThickness: 3
    });
    animalLabel.anchor.set(0.5);
    animalLabel.x = window.innerWidth / 4;
    animalLabel.y = window.innerHeight - bottomMargin - btnSize - 30;
    pixiApp.stage.addChild(animalLabel);
    
    const sheepBtn = createItemButton('sheep', btnSize);
    sheepBtn.x = window.innerWidth / 4 - btnSize - gap;
    sheepBtn.y = window.innerHeight - bottomMargin - btnSize;
    pixiApp.stage.addChild(sheepBtn);
    
    const cowBtn = createItemButton('cow', btnSize);
    cowBtn.x = window.innerWidth / 4 + gap;
    cowBtn.y = window.innerHeight - bottomMargin - btnSize;
    pixiApp.stage.addChild(cowBtn);
    
    const cropLabel = new PIXI.Text('Crops', {
      fontFamily: 'Arial',
      fontSize: 20,
      fill: '#ffffff',
      fontWeight: 'bold',
      stroke: '#000000',
      strokeThickness: 3
    });
    cropLabel.anchor.set(0.5);
    cropLabel.x = 3 * window.innerWidth / 4;
    cropLabel.y = window.innerHeight - bottomMargin - btnSize - 30;
    pixiApp.stage.addChild(cropLabel);
    
    const crops = ['tomato', 'corn', 'strawberry'];
    crops.forEach((crop, i) => {
      const btn = createItemButton(crop, btnSize);
      btn.x = 3 * window.innerWidth / 4 - btnSize * 1.5 - gap + i * (btnSize + gap);
      btn.y = window.innerHeight - bottomMargin - btnSize;
      pixiApp.stage.addChild(btn);
    });
    
    const instruction = new PIXI.Text('Click on an item, then click on a plot to place it!', {
      fontFamily: 'Arial',
      fontSize: 22,
      fill: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
      fontWeight: 'bold'
    });
    instruction.anchor.set(0.5);
    instruction.x = window.innerWidth / 2;
    instruction.y = 40;
    pixiApp.stage.addChild(instruction);
  }
}

function createItemButton(itemId, size) {
  const container = new PIXI.Container();
  const item = ITEMS[itemId];
  
  // Background
  const bg = new PIXI.Graphics();
  bg.beginFill(0xFFFFFF, 0.9);
  bg.drawRoundedRect(0, 0, size, size, 15);
  bg.endFill();
  
  // Border
  bg.lineStyle(3, 0x4CAF50, 1);
  bg.drawRoundedRect(0, 0, size, size, 15);
  container.addChild(bg);
  
  // Icon
  const icon = PIXI.Sprite.from(item.image);
  icon.width = size * 0.7;
  icon.height = size * 0.7;
  icon.x = size * 0.15;
  icon.y = size * 0.15;
  container.addChild(icon);
  
  // Make interactive
  container.eventMode = 'static';
  container.cursor = 'pointer';
  container.on('pointerdown', function() {
    playSound('assets/sounds/click_003.mp3');
    selectItem(itemId);
    highlightButton(container);
  });
  
  return container;
}

function highlightButton(btn) {
  const isMobile = window.innerWidth < 768;
  const btnSize = isMobile ? 70 : 100;
  
  // Reset all buttons
  pixiApp.stage.children.forEach(child => {
    if (child.children && child.children[0] && child.children[0].clear) {
      const bg = child.children[0];
      bg.clear();
      bg.beginFill(0xFFFFFF, 0.9);
      bg.drawRoundedRect(0, 0, btnSize, btnSize, 15);
      bg.endFill();
      bg.lineStyle(3, 0x4CAF50, 1);
      bg.drawRoundedRect(0, 0, btnSize, btnSize, 15);
    }
  });
  
  // Highlight selected
  const bg = btn.children[0];
  bg.clear();
  bg.beginFill(0xFFD700, 1);
  bg.drawRoundedRect(0, 0, btnSize, btnSize, 15);
  bg.endFill();
  bg.lineStyle(5, 0xFF6347, 1);
  bg.drawRoundedRect(0, 0, btnSize, btnSize, 15);
}

function selectItem(itemId) {
  selectedItem = itemId;
  showMessage('Now click on a plot to place ' + ITEMS[itemId].name + '!');
}

function showMessage(text) {
  // Remove old messages
  pixiApp.stage.children.forEach(child => {
    if (child.userData && child.userData.isMessage) {
      pixiApp.stage.removeChild(child);
    }
  });
  
  const isMobile = window.innerWidth < 768;
  const msg = new PIXI.Text(text, {
    fontFamily: 'Arial',
    fontSize: isMobile ? 16 : 24,
    fill: '#FFD700',
    stroke: '#000000',
    strokeThickness: isMobile ? 3 : 5,
    fontWeight: 'bold',
    wordWrap: true,
    wordWrapWidth: window.innerWidth - 40
  });
  msg.anchor.set(0.5);
  msg.x = window.innerWidth / 2;
  msg.y = isMobile ? 60 : 100;
  msg.userData = { isMessage: true };
  pixiApp.stage.addChild(msg);
  
  setTimeout(function() {
    pixiApp.stage.removeChild(msg);
  }, 2500);
}

function playSound(url) {
  const audio = new Audio(url);
  audio.volume = 0.3;
  audio.play().catch(function(e) {
    console.log('Audio play failed:', e);
  });
}

function setupInteraction() {
  renderer.domElement.addEventListener('click', function(e) {
    if (!selectedItem || hasPlaced) return;
    
    const rect = renderer.domElement.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera({ x: x, y: y }, camera);
    
    const intersects = raycaster.intersectObjects(soilPlots, false);
    
    if (intersects.length > 0) {
      const plot = intersects[0].object;
      if (plot.userData.isEmpty) {
        placeItemOnPlot(plot);
      } else {
        showMessage('This plot is already occupied!');
      }
    }
  });
}

function placeItemOnPlot(plot) {
  const item = ITEMS[selectedItem];
  
  // Create 3D object
  const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
  const material = new THREE.MeshStandardMaterial({ 
    color: item.color,
    emissive: item.color,
    emissiveIntensity: 0.2
  });
  const mesh = new THREE.Mesh(geometry, material);
  
  mesh.position.set(plot.position.x, 1.5, plot.position.z);
  mesh.castShadow = true;
  mesh.scale.set(0, 0, 0);
  
  scene.add(mesh);
  
  // Animate pop-in
  gsap.to(mesh.scale, {
    x: 1,
    y: 1,
    z: 1,
    duration: 0.6,
    ease: 'back.out(1.7)'
  });
  
  // Mark plot as occupied
  plot.userData.isEmpty = false;
  plot.material.color.setHex(0x654321);
  
  // Play sound
  playSound(item.sound || 'assets/sounds/popup_chest.mp3');
  
  // Mark as placed
  hasPlaced = true;
  selectedItem = null;
  
  // Show success
  setTimeout(showSuccessScreen, 800);
}

function showSuccessScreen() {
  const isMobile = window.innerWidth < 768;
  
  // Overlay
  const overlay = new PIXI.Graphics();
  overlay.beginFill(0x000000, 0.8);
  overlay.drawRect(0, 0, window.innerWidth, window.innerHeight);
  overlay.endFill();
  pixiApp.stage.addChild(overlay);
  
  // "Good Job!" text
  const successText = new PIXI.Text('Good Job!', {
    fontFamily: 'Arial',
    fontSize: isMobile ? 50 : 70,
    fontWeight: 'bold',
    fill: ['#FFD700', '#FFA500'],
    stroke: '#8B4513',
    strokeThickness: isMobile ? 5 : 8
  });
  successText.anchor.set(0.5);
  successText.x = window.innerWidth / 2;
  successText.y = window.innerHeight / 2 - (isMobile ? 80 : 100);
  pixiApp.stage.addChild(successText);
  
  // Animate text
  gsap.from(successText.scale, { x: 0, y: 0, duration: 0.7, ease: 'back.out(1.7)' });
  
  // CTA Button
  const btnWidth = isMobile ? Math.min(280, window.innerWidth - 40) : 320;
  const btnHeight = isMobile ? 70 : 90;
  const ctaBtn = new PIXI.Graphics();
  ctaBtn.beginFill(0x4CAF50);
  ctaBtn.drawRoundedRect(0, 0, btnWidth, btnHeight, 20);
  ctaBtn.endFill();
  
  // Button shadow
  ctaBtn.lineStyle(5, 0x2E7D32, 1);
  ctaBtn.drawRoundedRect(0, 0, btnWidth, btnHeight, 20);
  
  const ctaText = new PIXI.Text('INSTALL NOW', {
    fontFamily: 'Arial',
    fontSize: isMobile ? 24 : 32,
    fill: 0xffffff,
    fontWeight: 'bold'
  });
  ctaText.anchor.set(0.5);
  ctaText.x = btnWidth / 2;
  ctaText.y = btnHeight / 2;
  ctaBtn.addChild(ctaText);
  
  ctaBtn.x = window.innerWidth / 2 - btnWidth / 2;
  ctaBtn.y = window.innerHeight / 2 + 20;
  ctaBtn.eventMode = 'static';
  ctaBtn.cursor = 'pointer';
  ctaBtn.on('pointerdown', function() {
    playSound('assets/sounds/click_003.mp3');
    window.open('https://play.google.com', '_blank');
  });
  pixiApp.stage.addChild(ctaBtn);
  
  // Animate button
  gsap.from(ctaBtn, { alpha: 0, y: ctaBtn.y + 50, duration: 0.6, delay: 0.4 });
  
  // Play celebration sound
  playSound('assets/sounds/theme.mp3');
}

function createDayNightButton() {
  const isMobile = window.innerWidth < 768;
  const btnSize = isMobile ? 60 : 80;
  const container = new PIXI.Container();
  
  // Background
  const bg = new PIXI.Graphics();
  bg.beginFill(0x2196F3, 0.9);
  bg.drawRoundedRect(0, 0, btnSize, btnSize, 15);
  bg.endFill();
  bg.lineStyle(3, 0xFFFFFF, 1);
  bg.drawRoundedRect(0, 0, btnSize, btnSize, 15);
  container.addChild(bg);
  
  // Icon (Sun/Moon)
  const icon = new PIXI.Graphics();
  icon.beginFill(0xFFD700);
  icon.drawCircle(btnSize / 2, btnSize / 2, isMobile ? 15 : 20);
  icon.endFill();
  container.addChild(icon);
  container.userData = { icon: icon, bg: bg, btnSize: btnSize };
  
  // Position
  container.x = window.innerWidth - btnSize - (isMobile ? 10 : 20);
  container.y = isMobile ? 10 : 20;
  
  // Make interactive
  container.eventMode = 'static';
  container.cursor = 'pointer';
  container.on('pointerdown', function() {
    toggleDayNight(container);
  });
  
  pixiApp.stage.addChild(container);
}

function toggleDayNight(btnContainer) {
  isNightMode = !isNightMode;
  playSound('assets/sounds/click_003.mp3');
  
  const icon = btnContainer.userData.icon;
  const bg = btnContainer.userData.bg;
  const btnSize = btnContainer.userData.btnSize;
  const isMobile = window.innerWidth < 768;
  const iconSize = isMobile ? 15 : 20;
  
  if (isNightMode) {
    // Night mode
    gsap.to(sun, { intensity: 0.3, duration: 1 });
    gsap.to(ambient, { intensity: 0.2, duration: 1 });
    gsap.to(sun.color, { r: 0.5, g: 0.5, b: 0.8, duration: 1 });
    
    // Update button to moon
    icon.clear();
    icon.beginFill(0xE0E0E0);
    icon.drawCircle(btnSize / 2, btnSize / 2, iconSize - 2);
    icon.endFill();
    icon.beginFill(0x1A237E);
    icon.drawCircle(btnSize / 2 + 8, btnSize / 2 - 5, iconSize - 5);
    icon.endFill();
    
    bg.clear();
    bg.beginFill(0x1A237E, 0.9);
    bg.drawRoundedRect(0, 0, btnSize, btnSize, 15);
    bg.endFill();
    bg.lineStyle(3, 0xFFFFFF, 1);
    bg.drawRoundedRect(0, 0, btnSize, btnSize, 15);
    
    showMessage('Night mode activated!');
  } else {
    // Day mode
    gsap.to(sun, { intensity: 1.2, duration: 1 });
    gsap.to(ambient, { intensity: 0.7, duration: 1 });
    gsap.to(sun.color, { r: 1, g: 1, b: 1, duration: 1 });
    
    // Update button to sun
    icon.clear();
    icon.beginFill(0xFFD700);
    icon.drawCircle(btnSize / 2, btnSize / 2, iconSize);
    icon.endFill();
    
    bg.clear();
    bg.beginFill(0x2196F3, 0.9);
    bg.drawRoundedRect(0, 0, btnSize, btnSize, 15);
    bg.endFill();
    bg.lineStyle(3, 0xFFFFFF, 1);
    bg.drawRoundedRect(0, 0, btnSize, btnSize, 15);
    
    showMessage('Day mode activated!');
  }
}

function animate() {
  requestAnimationFrame(animate);
  if (renderer) {
    renderer.render(scene, camera);
  }
}
