export default class InputService {
    constructor(camera, domElement) {
        const THREE = window.THREE;
        this.camera = camera;
        this.domElement = domElement;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.tapCallback = null;

        this.initListeners();
    }

    initListeners() {
        const onTap = (event) => {
            // Prevent default behavior to avoid scrolling or zooming double-taps
            // event.preventDefault(); // Optional: might block some browser defaults we want

            let clientX, clientY;
            if (event.changedTouches) {
                clientX = event.changedTouches[0].clientX;
                clientY = event.changedTouches[0].clientY;
            } else {
                clientX = event.clientX;
                clientY = event.clientY;
            }

            // Calculate mouse position in normalized device coordinates (-1 to +1)
            const rect = this.domElement.getBoundingClientRect();
            
            // Handle Touch
            if (event.changedTouches && event.changedTouches.length > 0) {
                 clientX = event.changedTouches[0].clientX;
                 clientY = event.changedTouches[0].clientY;
            }

            this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

            if (this.tapCallback) {
                this.raycaster.setFromCamera(this.mouse, this.camera);
                this.tapCallback(this.mouse); // Passing normalized coords directly
            }
        };

        this.domElement.addEventListener('click', onTap);
        this.domElement.addEventListener('touchstart', onTap, {passive: false}); // Use touchstart for immediate response, prevents ghost edits
    }

    onTap(callback) {
        this.tapCallback = callback;
    }
}
