// Garden Makeover Playable - Keep existing scene, add UI
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

console.log('Starting Garden Makeover...');

let scene, camera, renderer, pixiApp;
let selectedItem = null;
let placementCount = 0;
let gltfLoader;
let currentCategory = null;
let categoryButtons = [];
let itemButtons = [];

// Item definitions
const ITEMS = {
  crops: [
    { id: 'tomato', name: 'Tomato', image: 'assets/images/tomato.png', color: 0xFF6347 },
    { id: 'corn', name: 'Corn', image: 'assets/images/corn.png', color: 0xFFD700 },
    { id: 'strawberry', name: 'Strawberry', image: 'assets/images/strawberry.png', color: 0xFF1493 }
  ],
  animals: [
    { id: 'chicken', name: 'Chicken', image: 'assets/images/strawberry.png', color: 0xFFFFFF },
    { id: 'sheep', name: 'Sheep', image: 'assets/images/sheep.png', color: 0xF5F5DC },
    { id: 'cow', name: 'Cow', image: 'assets/images/cow.png', color: 0x8B4513 }
  ],
  decorations: [
    { id: 'bench', name: 'Bench', image: 'assets/images/plus.png', color: 0x8B4513 },
    { id: 'chair', name: 'Chair', image: 'assets/images/plus.png', color: 0xA0522D },
    { id: 'wheelbarrow', name: 'Wheelbarrow', image: 'assets/images/plus.png', color: 0x696969 }
  ]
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
  scene.background = new THREE.Color(0x6B9B6E);
  
  camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 25, 25);
  camera.lookAt(0, 0, 0);
  
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    document.body.appendChild(renderer.domElement);
  } catch (error) {
    console.error('WebGL initialization failed:', error);
    return;
  }
  
  var sun = new THREE.DirectionalLight(0xffffff, 1.2);
  sun.position.set(10, 20, 10);
  sun.castShadow = true;
  scene.add(sun);
  
  var ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);
  
  gltfLoader = new GLTFLoader();
  
  window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function loadModels() {
  // Load existing ground model
  gltfLoader.load('assets/gltf/ground.glb', function(gltf) {
    var ground = gltf.scene;
    ground.traverse(function(child) {
      if (child.isMesh) {
        child.receiveShadow = true;
      }
    });
    scene.add(ground);
    console.log('Ground loaded');
  });
  
  // Load existing objects model (trees, barn, etc.)
  gltfLoader.load('assets/gltf/objects.glb', function(gltf) {
    var objects = gltf.scene;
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

function initPixi() {
  pixiApp = new PIXI.Application({
    view: document.getElementById('pixi-canvas'),
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundAlpha: 0,
    resizeTo: window
  });
  
  addSoundToggle();
  showTutorial();
  setTimeout(showCategoryButtons, 1500);
}

function addSoundToggle() {
  var soundBtn = new PIXI.Graphics();
  soundBtn.beginFill(0xFFFFFF, 0.3);
  soundBtn.drawRoundedRect(0, 0, 60, 60, 10);
  soundBtn.endFill();
  
  var icon = PIXI.Sprite.from('assets/images/skip_day.png');
  icon.width = 40;
  icon.height = 40;
  icon.x = 10;
  icon.y = 10;
  soundBtn.addChild(icon);
  
  soundBtn.x = window.innerWidth - 80;
  soundBtn.y = 20;
  soundBtn.eventMode = 'static';
  soundBtn.cursor = 'pointer';
  soundBtn.on('pointerdown', function() {
    console.log('Sound toggle');
  });
  
  pixiApp.stage.addChild(soundBtn);
}

function showTutorial() {
  var msg = new PIXI.Text('Tap a category to start', {
    fontFamily: 'Arial',
    fontSize: 28,
    fill: '#ffffff',
    stroke: '#000000',
    strokeThickness: 5,
    fontWeight: 'bold'
  });
  msg.anchor.set(0.5);
  msg.x = window.innerWidth / 2;
  msg.y = 60;
  pixiApp.stage.addChild(msg);
  
  setTimeout(function() {
    pixiApp.stage.removeChild(msg);
  }, 3000);
}

function showCategoryButtons() {
  clearButtons();
  currentCategory = null;
  
  const categories = [
    { id: 'crops', name: 'Crops', color: 0x8BC34A },
    { id: 'animals', name: 'Animals', color: 0xFF9800 },
    { id: 'decorations', name: 'Decorations', color: 0x9C27B0 }
  ];
  
  const btnSize = 140;
  const gap = 20;
  const totalWidth = categories.length * btnSize + (categories.length - 1) * gap;
  const startX = (window.innerWidth - totalWidth) / 2;
  const startY = window.innerHeight - 160;
  
  categories.forEach(function(cat, i) {
    const btn = createCategoryButton(cat.name, cat.color, btnSize);
    btn.x = startX + i * (btnSize + gap);
    btn.y = startY;
    btn.eventMode = 'static';
    btn.cursor = 'pointer';
    btn.on('pointerdown', function() {
      playSound('assets/sounds/click_003.mp3');
      selectCategory(cat.id);
    });
    pixiApp.stage.addChild(btn);
    categoryButtons.push(btn);
  });
}

function createCategoryButton(text, bgColor, size) {
  const container = new PIXI.Container();
  
  const bg = new PIXI.Graphics();
  bg.beginFill(bgColor);
  bg.drawRoundedRect(0, 0, size, size * 0.7, 20);
  bg.endFill();
  
  bg.beginFill(0xFFFFFF, 0.2);
  bg.drawRoundedRect(5, 5, size - 10, size * 0.7 - 10, 15);
  bg.endFill();
  container.addChild(bg);
  
  const label = new PIXI.Text(text, {
    fontFamily: 'Arial',
    fontSize: 22,
    fill: 0xffffff,
    fontWeight: 'bold'
  });
  label.anchor.set(0.5);
  label.x = size / 2;
  label.y = size * 0.35;
  container.addChild(label);
  
  return container;
}

function selectCategory(categoryId) {
  currentCategory = categoryId;
  showItemButtons(categoryId);
}

function showItemButtons(categoryId) {
  clearButtons();
  
  const items = ITEMS[categoryId];
  const btnSize = 120;
  const gap = 20;
  const totalWidth = (items.length + 1) * btnSize + items.length * gap;
  const startX = (window.innerWidth - totalWidth) / 2;
  const startY = window.innerHeight - 140;
  
  items.forEach(function(item, i) {
    const btn = createItemButton(item, btnSize);
    btn.x = startX + i * (btnSize + gap);
    btn.y = startY;
    btn.eventMode = 'static';
    btn.cursor = 'pointer';
    btn.on('pointerdown', function() {
      playSound('assets/sounds/click_003.mp3');
      selectItem(item, categoryId);
    });
    pixiApp.stage.addChild(btn);
    itemButtons.push(btn);
  });
  
  // Back button
  const backBtn = createBackButton(btnSize);
  backBtn.x = startX + items.length * (btnSize + gap);
  backBtn.y = startY;
  backBtn.eventMode = 'static';
  backBtn.cursor = 'pointer';
  backBtn.on('pointerdown', function() {
    playSound('assets/sounds/click_003.mp3');
    showCategoryButtons();
  });
  pixiApp.stage.addChild(backBtn);
  itemButtons.push(backBtn);
}

function createItemButton(item, size) {
  const container = new PIXI.Container();
  
  const bg = new PIXI.Graphics();
  bg.beginFill(0x8BC34A);
  bg.drawRoundedRect(0, 0, size, size, 20);
  bg.endFill();
  
  bg.beginFill(0xFFFFFF, 0.3);
  bg.drawRoundedRect(5, 5, size - 10, size - 10, 15);
  bg.endFill();
  container.addChild(bg);
  
  const icon = PIXI.Sprite.from(item.image);
  icon.width = size * 0.6;
  icon.height = size * 0.6;
  icon.x = size * 0.2;
  icon.y = size * 0.15;
  container.addChild(icon);
  
  const grassBg = new PIXI.Graphics();
  grassBg.beginFill(0x7CB342);
  grassBg.drawRoundedRect(10, size - 30, size - 20, 25, 10);
  grassBg.endFill();
  container.addChild(grassBg);
  
  return container;
}

function createBackButton(size) {
  const container = new PIXI.Container();
  
  const bg = new PIXI.Graphics();
  bg.beginFill(0xFF5722);
  bg.drawRoundedRect(0, 0, size, size, 20);
  bg.endFill();
  container.addChild(bg);
  
  const label = new PIXI.Text('BACK', {
    fontFamily: 'Arial',
    fontSize: 24,
    fill: 0xffffff,
    fontWeight: 'bold'
  });
  label.anchor.set(0.5);
  label.x = size / 2;
  label.y = size / 2;
  container.addChild(label);
  
  return container;
}

function selectItem(item, zone) {
  selectedItem = { ...item, zone: zone };
  showMessage('Tap the ground to place ' + item.name);
}

function clearButtons() {
  categoryButtons.forEach(btn => pixiApp.stage.removeChild(btn));
  itemButtons.forEach(btn => pixiApp.stage.removeChild(btn));
  categoryButtons = [];
  itemButtons = [];
}

function showMessage(text) {
  var msg = new PIXI.Text(text, {
    fontFamily: 'Arial',
    fontSize: 24,
    fill: '#ffffff',
    stroke: '#000000',
    strokeThickness: 4
  });
  msg.anchor.set(0.5);
  msg.x = window.innerWidth / 2;
  msg.y = 50;
  pixiApp.stage.addChild(msg);
  
  setTimeout(function() {
    pixiApp.stage.removeChild(msg);
  }, 2000);
}

function playSound(url) {
  var audio = new Audio(url);
  audio.volume = 0.3;
  audio.play().catch(function(e) {
    console.log('Audio play failed:', e);
  });
}

function setupInteraction() {
  renderer.domElement.addEventListener('click', function(e) {
    if (!selectedItem) return;
    
    var rect = renderer.domElement.getBoundingClientRect();
    var x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    var y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    
    var raycaster = new THREE.Raycaster();
    raycaster.setFromCamera({ x: x, y: y }, camera);
    
    var intersects = raycaster.intersectObjects(scene.children, true);
    
    if (intersects.length > 0) {
      var hit = intersects[0];
      if (hit.point.y < 2) {
        placeItem(hit.point);
      }
    }
  });
}

function placeItem(position) {
  var geometry = new THREE.BoxGeometry(1, 1, 1);
  var material = new THREE.MeshStandardMaterial({ color: selectedItem.color });
  var mesh = new THREE.Mesh(geometry, material);
  
  mesh.position.copy(position);
  mesh.position.y = 0.5;
  mesh.castShadow = true;
  mesh.scale.set(0, 0, 0);
  
  scene.add(mesh);
  
  gsap.to(mesh.scale, {
    x: 1,
    y: 1,
    z: 1,
    duration: 0.5,
    ease: 'back.out(1.7)'
  });
  
  playSound('assets/sounds/popup_chest.mp3');
  
  selectedItem = null;
  placementCount++;
  
  if (placementCount >= 3) {
    setTimeout(showWinScreen, 1000);
  }
}

function showWinScreen() {
  var overlay = new PIXI.Graphics();
  overlay.beginFill(0x000000, 0.7);
  overlay.drawRect(0, 0, window.innerWidth, window.innerHeight);
  overlay.endFill();
  pixiApp.stage.addChild(overlay);
  
  var text = new PIXI.Text('Great job!', {
    fontFamily: 'Arial',
    fontSize: 60,
    fontWeight: 'bold',
    fill: ['#FFD700', '#FFA500'],
    stroke: '#8B4513',
    strokeThickness: 6
  });
  text.anchor.set(0.5);
  text.x = window.innerWidth / 2;
  text.y = window.innerHeight / 2 - 80;
  pixiApp.stage.addChild(text);
  
  gsap.from(text.scale, { x: 0, y: 0, duration: 0.6, ease: 'back.out(1.7)' });
  
  var ctaBtn = new PIXI.Graphics();
  ctaBtn.beginFill(0x4CAF50);
  ctaBtn.drawRoundedRect(0, 0, 300, 80, 15);
  ctaBtn.endFill();
  
  var ctaText = new PIXI.Text('DOWNLOAD NOW', {
    fontFamily: 'Arial',
    fontSize: 28,
    fill: 0xffffff,
    fontWeight: 'bold'
  });
  ctaText.anchor.set(0.5);
  ctaText.x = 150;
  ctaText.y = 40;
  ctaBtn.addChild(ctaText);
  
  ctaBtn.x = window.innerWidth / 2 - 150;
  ctaBtn.y = window.innerHeight / 2 + 20;
  ctaBtn.eventMode = 'static';
  ctaBtn.cursor = 'pointer';
  ctaBtn.on('pointerdown', function() {
    playSound('assets/sounds/click_003.mp3');
    window.open('https://play.google.com', '_blank');
  });
  pixiApp.stage.addChild(ctaBtn);
  
  gsap.from(ctaBtn, { alpha: 0, y: ctaBtn.y + 50, duration: 0.5, delay: 0.3 });
  
  playSound('assets/sounds/theme.mp3');
}

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
