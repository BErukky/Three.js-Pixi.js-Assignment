import ObjectFactory from './ObjectFactory.js';

export default class GardenScene {
    constructor(scene) {
        this.scene = scene;
        this.factory = new ObjectFactory();
        
        // State
        this.zones = [];
        this.items = [];
    }

    async init() {
        // Wait for assets
        await this.factory.loadAssets();

        this.createGround();
        this.createEnvironment();
        this.createZones();
    }

    createGround() {
        const THREE = window.THREE;
        const ground = this.factory.getGround();
        if (ground) {
            this.scene.add(ground);
        } else {
            const geometry = new THREE.PlaneGeometry(20, 20);
            const material = new THREE.MeshStandardMaterial({ color: 0x7cfc00 });
            const primGround = new THREE.Mesh(geometry, material);
            primGround.rotation.x = -Math.PI / 2;
            primGround.receiveShadow = true;
            this.scene.add(primGround);
        }
    }

    createEnvironment() {
        // Barn
        const barn = this.factory.createBarn();
        barn.position.set(0, 0, -8);
        this.scene.add(barn);

        // Shed (Top Right)
        const shed = this.factory.createShed();
        shed.position.set(7, 0, -8);
        this.scene.add(shed);

        // Trees (Decor around edges)
        const positions = [
            [-9, 0, -9], [-7, 0, -9], [9, 0, -5], [-9, 0, 5],
            [9, 0, 8], [-9, 0, 0]
        ];

        positions.forEach(pos => {
            const tree = this.factory.createTree();
            tree.position.set(...pos);
            this.scene.add(tree);
        });
    }

    createZones() {
        const THREE = window.THREE;
        const plotGeo = new THREE.BoxGeometry(1.8, 0.1, 1.8);
        const plotMat = new THREE.MeshStandardMaterial({ color: 0x5d4037 });
        
        const cropZone = {
            id: 'crops',
            bounds: { x: -5, z: 0, width: 6, depth: 6 },
            plots: []
        };

        const cropPositions = [
            [-6, 0.05, -2], [-3, 0.05, -2],
            [-6, 0.05, 1], [-3, 0.05, 1]
        ];

        cropPositions.forEach(pos => {
            const plot = new THREE.Mesh(plotGeo, plotMat);
            plot.position.set(...pos);
            plot.userData = { type: 'plot', occupied: false };
            this.scene.add(plot);
            cropZone.plots.push(plot);
        });
        this.zones.push(cropZone);

        const penGeo = new THREE.PlaneGeometry(5, 5);
        const penMat = new THREE.MeshStandardMaterial({ color: 0xc2b280 });
        const pen = new THREE.Mesh(penGeo, penMat);
        pen.rotation.x = -Math.PI / 2;
        pen.position.set(5, 0.02, 0);
        this.scene.add(pen);

        this.zones.push({
            id: 'animals',
            bounds: { x: 5, z: 0, width: 5, depth: 5 },
            center: new THREE.Vector3(5, 0, 0)
        });

        this.zones.push({
            id: 'decorations',
            bounds: { x: 0, z: 4, width: 8, depth: 4 }
        });
    }

    update(dt) {
        // Animation logic if necessary
    }

    onTap(normalizedCoords, camera) {
        const THREE = window.THREE;
        if (!this.selectedItem) return;

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(normalizedCoords, camera);
        
        let intersectable = [];
        this.scene.traverse(child => {
            if (child.isMesh) intersectable.push(child);
        });

        const intersects = raycaster.intersectObjects(intersectable, true);

        if (intersects.length > 0) {
            const hit = intersects[0];
            if (hit && hit.point.y < 2) {
                this.tryPlaceItem(hit.point);
            }
        }
    }

    tryPlaceItem(position) {
        const { id, category } = this.selectedItem;
        const validZone = this.getZoneForCategory(category);

        if (this.isPositionInZone(position, validZone)) {
            this.placeObject(id, category, position);
        } else {
            console.log("Invalid zone!");
            // Optional: Feedback (shake UI or red flash)
        }
    }

    getZoneForCategory(category) {
        // Map category strings to zone IDs defined in createZones
        if (category === 'crops') return this.zones.find(z => z.id === 'crops');
        if (category === 'animals') return this.zones.find(z => z.id === 'animals');
        if (category === 'decorations') return this.zones.find(z => z.id === 'decorations');
        return null;
    }

    isPositionInZone(pos, zone) {
        if (!zone) return false;
        // const { x, z, width, depth } = zone.bounds;
        // Simple AABB check
        const minX = zone.bounds.x - zone.bounds.width / 2;
        const maxX = zone.bounds.x + zone.bounds.width / 2;
        const minZ = zone.bounds.z - zone.bounds.depth / 2;
        const maxZ = zone.bounds.z + zone.bounds.depth / 2;

        return pos.x >= minX && pos.x <= maxX && pos.z >= minZ && pos.z <= maxZ;
    }

    placeObject(itemId, category, position) {
        let object;
        // Factory calls
        if (category === 'crops') object = this.factory.createCrop(itemId);
        else if (category === 'animals') object = this.factory.createAnimal(itemId);
        else if (category === 'decorations') object = this.factory.createDecoration(itemId);

        if (object) {
            object.position.copy(position);
            
            // Animation: Scale in
            object.scale.set(0, 0, 0);
            this.scene.add(object);
            gsap.to(object.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'back.out(1.5)' });

            this.items.push({ id: itemId, category });
            
            // Reset selection
            this.selectedItem = null;
            
            // Notify App
            if (this.onItemPlaced) {
                this.onItemPlaced(this.items.length);
            }
        }
    }

    selectItem(itemId, category) {
        this.selectedItem = { id: itemId, category: category };
        console.log(`Selected: ${category} - ${itemId}`);
    }

    toggleDayNight(isNight) {
        const THREE = window.THREE;
        const ambient = this.scene.children.find(c => c.type === 'AmbientLight');
        const sun = this.scene.children.find(c => c.type === 'DirectionalLight');

        if (isNight) {
             gsap.to(ambient, { intensity: 0.2, color: 0x4444ff, duration: 1 });
             gsap.to(sun, { intensity: 0.0, duration: 1 });
             this.scene.background = new THREE.Color(0x111122);
        } else {
             gsap.to(ambient, { intensity: 0.6, color: 0xffffff, duration: 1 });
             gsap.to(sun, { intensity: 0.8, duration: 1 });
             this.scene.background = new THREE.Color(0x87CEEB);
        }
    }
}
