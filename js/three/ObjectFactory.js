export default class ObjectFactory {
    constructor() {
        this.loader = new window.GLTFLoader();
        this.assets = {
            ground: null,
            objects: null
        };
        this.models = {};
    }

    async loadAssets() {
        try {
            // Load Ground
            const groundGltf = await this.loadGLTF('assets/gltf/ground.glb');
            this.assets.ground = groundGltf.scene;

            // Load Objects Library
            const objectsGltf = await this.loadGLTF('assets/gltf/objects.glb');
            this.assets.objects = objectsGltf.scene;
            
            // Index objects by name for easy cloning
            console.group("Loaded Assets Debug");
            this.assets.objects.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                    // Store based on name (e.g., "Barn", "Tree", etc.)
                    const name = child.name.toLowerCase();
                    this.models[name] = child;
                    
                    // Also store parent name if mesh is generic
                    if (child.parent && child.parent.type === 'Group') {
                         this.models[child.parent.name.toLowerCase()] = child.parent; // Store group
                    }

                    console.log(`Found: ${child.name} (Parent: ${child.parent ? child.parent.name : 'none'})`); 
                }
            });
            console.groupEnd();
            
            console.log("Assets Loaded info:", Object.keys(this.models));
        } catch (error) {
            console.error('Error loading assets:', error);
        }
    }

    loadGLTF(url) {
        return new Promise((resolve, reject) => {
            this.loader.load(url, resolve, undefined, reject);
        });
    }

    getModel(name) {
        const lowerName = name.toLowerCase();
        let model = this.models[lowerName];
        
        // Fuzzy search
        if (!model) {
            const key = Object.keys(this.models).find(k => k.includes(lowerName));
            if (key) model = this.models[key];
        }

        if (model) {
            const clone = model.clone();
            clone.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            return clone;
        }
        return null;
    }

    getGround() {
        return this.assets.ground ? this.assets.ground.clone() : null;
    }

    // --- Environment (Primitives as Fallback) ---

    createBarn() {
        const THREE = window.THREE;
        const group = new THREE.Group();
        const matRed = new THREE.MeshStandardMaterial({ color: 0xCC0000 });
        const matRoof = new THREE.MeshStandardMaterial({ color: 0x5C4033 });

        const body = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 3), matRed);
        body.position.y = 1.5;
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);

        const roof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 2, 4), matRoof);
        roof.position.y = 3.5;
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1, 1, 0.6);
        roof.castShadow = true;
        group.add(roof);

        return group;
    }

    createShed() {
        const THREE = window.THREE;
        const group = new THREE.Group();
        const matWood = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
        const matRoof = new THREE.MeshStandardMaterial({ color: 0x5C4033 });

        const body = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), matWood);
        body.position.y = 1;
        body.castShadow = true;
        group.add(body);

        const roof = new THREE.Mesh(new THREE.ConeGeometry(2, 1, 4), matRoof);
        roof.position.y = 2.5;
        roof.rotation.y = Math.PI / 4;
        group.add(roof);

        return group;
    }

    createTree() {
        const THREE = window.THREE;
        const group = new THREE.Group();
        const matWood = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
        const matLeaf = new THREE.MeshStandardMaterial({ color: 0x228B22 });

        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.5, 8), matWood);
        trunk.position.y = 0.75;
        trunk.castShadow = true;
        group.add(trunk);

        const foliage = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 8), matLeaf);
        foliage.position.y = 2;
        foliage.castShadow = true;
        group.add(foliage);

        return group;
    }

    // --- Items (GLTF Assets) ---

    createCrop(type) {
        const THREE = window.THREE;
        let name;
        if (type === 'tomato') name = 'tomato_1';
        else if (type === 'corn') name = 'corn_2';
        else if (type === 'carrot') name = 'grape_1';
        
        const model = this.getModel(name || type);
        if (model) return model;
        
        const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), new THREE.MeshStandardMaterial({ color: 0xFF00FF }));
        sphere.position.y = 0.5;
        return sphere;
    }

    createAnimal(type) {
        const THREE = window.THREE;
        let name;
        if (type === 'chicken') name = 'chicken003';
        else if (type === 'cow') name = 'cow';
        else if (type === 'sheep') name = 'sheep';

        const model = this.getModel(name || type);
        if (model) return model;

        return new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xFFFFFF }));
    }

    createDecoration(type) {
        const THREE = window.THREE;
        let name;
        if (type === 'wheelbarrow') name = 'milk_can001';
        
        const model = this.getModel(name || type);
        if (model) return model;
        
        if (type === 'bench') {
             const group = new THREE.Group();
             const mat = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
             const seat = new THREE.Mesh(new THREE.BoxGeometry(2, 0.2, 0.8), mat);
             seat.position.y = 0.5;
             group.add(seat);
             return group;
        }
        
        return new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({ color: 0xAAAAAA }));
    }
}
