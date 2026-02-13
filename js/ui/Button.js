export default class Button extends window.PIXI.Container {
    constructor(label, width, height, color, onClick, imagePath = null) {
        super();
        
        const PIXI = window.PIXI;
        this.eventMode = 'static';
        this.buttonMode = true;

        this.background = new PIXI.Graphics();
        this.label = new PIXI.Text(label, {
            fontFamily: 'Arial',
            fontSize: 14, // Smaller font if image present
            fill: 0xffffff,
            align: 'center',
            fontWeight: 'bold'
        });

        this.widthVal = width;
        this.heightVal = height;
        this.color = color;
        this.onClick = onClick;
        this.imagePath = imagePath;
        this.sprite = null;

        if (this.imagePath) {
            this.loadIcon();
        }

        this.draw();
        this.setupEvents();
    }

    loadIcon() {
        const PIXI = window.PIXI;
        this.sprite = PIXI.Sprite.from(this.imagePath);
        this.sprite.anchor.set(0.5);
        this.sprite.width = 40;
        this.sprite.height = 40;
        this.sprite.x = this.widthVal / 2;
        this.sprite.y = this.heightVal / 2 - 10;
        this.addChild(this.sprite);
        
        // Move label down
        this.label.y = this.heightVal - 15;
    }

    draw(pressed = false) {
        this.background.clear();
        const color = pressed ? 0xbaa425 : this.color;
        
        this.background.beginFill(color);
        this.background.drawRoundedRect(0, 0, this.widthVal, this.heightVal, 15);
        this.background.endFill();

        if (!pressed) {
            this.background.beginFill(0x000000, 0.2);
            this.background.drawRoundedRect(0, 5, this.widthVal, this.heightVal, 15);
            this.background.endFill();
        }

        this.addChildAt(this.background, 0);
        
        this.label.anchor.set(0.5);
        this.label.x = this.widthVal / 2;
        if (!this.imagePath) {
             this.label.y = this.heightVal / 2 - (pressed ? -2 : 2);
             this.label.style.fontSize = 24;
        }
        this.addChild(this.label);
        
        if (this.sprite) {
            this.sprite.y = (this.heightVal / 2 - 10) - (pressed ? -2 : 0);
        }
    }

    setupEvents() {
        this.on('pointerdown', () => this.draw(true));
        this.on('pointerup', () => {
            this.draw(false);
            if (this.onClick) this.onClick();
        });
        this.on('pointerupoutside', () => this.draw(false));
        
        // Hover effects
        this.on('pointerover', () => {
            this.scale.set(1.05);
        });
        this.on('pointerout', () => {
            this.scale.set(1.0);
            this.draw(false);
        });
    }
}
