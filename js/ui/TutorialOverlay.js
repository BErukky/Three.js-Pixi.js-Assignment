export default class TutorialOverlay extends window.PIXI.Container {
    constructor(width, height, onComplete) {
        super();
        const PIXI = window.PIXI;
        this.widthVal = width;
        this.heightVal = height;
        this.onComplete = onComplete;
        
        this.init();
    }

    init() {
        const PIXI = window.PIXI;
        const bg = new PIXI.Graphics();
        bg.beginFill(0x000000, 0.7);
        bg.drawRect(0, 0, this.widthVal, this.heightVal);
        bg.endFill();
        this.eventMode = 'static'; 
        this.hitArea = new PIXI.Rectangle(0, 0, this.widthVal, this.heightVal);
        
        this.on('pointerdown', () => this.hide());
        this.addChild(bg);

        // Main Text
        const style = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 36,
            fontWeight: 'bold',
            fill: '#ffffff',
            stroke: '#4a1850',
            strokeThickness: 5,
            dropShadow: true,
            dropShadowColor: '#000000',
            dropShadowBlur: 4,
            dropShadowAngle: Math.PI / 6,
            dropShadowDistance: 6,
            align: 'center',
            wordWrap: true,
            wordWrapWidth: this.widthVal * 0.8
        });

        const text = new PIXI.Text('Welcome to Garden Makeover!\n\nTap a category to start.\nFill all 3 zones!', style);
        text.anchor.set(0.5);
        text.x = this.widthVal / 2;
        text.y = this.heightVal / 2 - 50;
        this.addChild(text);

        // CTA hint
        const tapText = new PIXI.Text('(Tap to Start)', {
            fontFamily: 'Arial',
            fontSize: 24,
            fill: 0xcccccc
        });
        tapText.anchor.set(0.5);
        tapText.x = this.widthVal / 2;
        tapText.y = this.heightVal / 2 + 100;
        this.addChild(tapText);

        // Pulse animation
        gsap.to(tapText, { alpha: 0.5, duration: 0.8, yoyo: true, repeat: -1 });
    }

    hide() {
        this.interactive = false; // Disable immediately
        gsap.to(this, { alpha: 0, duration: 0.5, onComplete: () => {
            if (this.parent) {
                this.parent.removeChild(this);
            }
            this.destroy({ children: true }); // Clean up
            if (this.onComplete) this.onComplete();
        }});
    }
}
