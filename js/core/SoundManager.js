export default class SoundManager {
    constructor() {
        this.sounds = {};
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }

    async loadSounds() {
        const soundFiles = [
            'chicken', 'cow', 'sheep', 'theme', 'click_003', 'popup_chest'
        ];

        for (const name of soundFiles) {
            try {
                const response = await fetch(`assets/sounds/${name}.mp3`);
                const buffer = await response.arrayBuffer();
                const audioBuffer = await this.ctx.decodeAudioData(buffer);
                this.sounds[name] = audioBuffer;
            } catch (e) {
                console.warn(`Failed to load sound: ${name}`, e);
            }
        }
    }

    playSound(name, loop = false, volume = 1.0) {
        if (!this.sounds[name]) return;

        // Resume context if suspended (browser automute policy)
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        const source = this.ctx.createBufferSource();
        source.buffer = this.sounds[name];
        source.loop = loop;

        const gainNode = this.ctx.createGain();
        gainNode.gain.value = volume;

        source.connect(gainNode);
        gainNode.connect(this.ctx.destination);
        source.start(0);

        return source; // Return for stopping later (e.g., theme)
    }
}
