export default class RenderService {
    constructor() {
        this.callbacks = new Map();
        this.isRunning = false;
        this.lastTime = 0;
    }

    add(name, callback) {
        this.callbacks.set(name, callback);
    }

    remove(name) {
        this.callbacks.delete(name);
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastTime = performance.now();
        requestAnimationFrame(this.loop.bind(this));
    }

    stop() {
        this.isRunning = false;
    }

    loop(currentTime) {
        if (!this.isRunning) return;

        const dt = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        for (const callback of this.callbacks.values()) {
            callback(dt);
        }

        requestAnimationFrame(this.loop.bind(this));
    }
}
