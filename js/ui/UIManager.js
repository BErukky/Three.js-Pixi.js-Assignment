import Button from './Button.js';
import TutorialOverlay from './TutorialOverlay.js';

export default class UIManager {
    constructor() {
        const PIXI = window.PIXI;
        this.app = null;
        this.container = document.getElementById('pixi-canvas');
        this.mainContainer = new PIXI.Container();
        this.overlayContainer = new PIXI.Container();
        
        this.categories = ['crops', 'animals', 'decorations'];
        
        // Data for sub-menus with image paths
        this.items = {
            crops: [
                { id: 'tomato', label: 'Tomato', image: 'assets/images/tomato.png' },
                { id: 'corn', label: 'Corn', image: 'assets/images/corn.png' },
                { id: 'carrot', label: 'Grape', image: 'assets/images/grape.png' }
            ],
            animals: [
                { id: 'chicken', label: 'Chicken', image: 'assets/images/strawberry.png' },
                { id: 'sheep', label: 'Sheep', image: 'assets/images/sheep.png' },
                { id: 'cow', label: 'Cow', image: 'assets/images/cow.png' }
            ],
            decorations: [
                { id: 'bench', label: 'Bench', image: 'assets/images/plus.png' },
                { id: 'chair', label: 'Chair', image: 'assets/images/plus.png' }, 
                { id: 'wheelbarrow', label: 'Cart', image: 'assets/images/plus.png' } 
            ]
        };

        this.onItemSelect = null; 
    }

    async init() {
        const PIXI = window.PIXI;
        this.app = new PIXI.Application({
            view: this.container,
            width: window.innerWidth,
            height: window.innerHeight,
            backgroundAlpha: 0,
            resizeTo: window
        });
        
        this.app.stage.addChild(this.mainContainer);
        this.app.stage.addChild(this.overlayContainer);
        
        this.showPlusButton();
        this.showTutorial();
    }

    update(dt) { }

    showPlusButton() {
        const plusBtn = new Button(
            '+',
            80,
            80,
            0x4CAF50,
            () => this.showCategories(),
            'assets/images/plus.png'
        );
        plusBtn.x = window.innerWidth / 2 - 40;
        plusBtn.y = window.innerHeight - 120;
        this.mainContainer.addChild(plusBtn);
        this.plusButton = plusBtn;
    }

    showCategories() {
        this.clearUI();
        
        // Hide plus button temporarily
        if (this.plusButton) this.plusButton.visible = false;
        
        const startY = window.innerHeight - 100;
        const width = 180;
        const gap = 20;
        const indexOffset = (window.innerWidth - (3 * width + 2 * gap)) / 2;

        this.categories.forEach((cat, index) => {
            const btn = new Button(
                cat.charAt(0).toUpperCase() + cat.slice(1), 
                width, 
                60, 
                0x4CAF50, 
                () => this.showItems(cat)
            );
            btn.x = indexOffset + index * (width + gap);
            btn.y = startY;
            
            btn.alpha = 0;
            btn.y += 50;
            gsap.to(btn, { alpha: 1, y: startY, duration: 0.3, delay: index * 0.1 });
            
            this.mainContainer.addChild(btn);
        });
    }

    showItems(category) {
        this.clearUI();
        
        const items = this.items[category];
        const width = 140;
        const gap = 15;
        const totalItems = items.length + 1; // + Back
        const startX = (window.innerWidth - (totalItems * width + (totalItems - 1) * gap)) / 2;
        const startY = window.innerHeight - 100;

        items.forEach((item, index) => {
            // Check if image exists in list, else fallback to text
            // For now passing image path if valid
            const btn = new Button(
                item.label, 
                width, 
                60, 
                0x2196F3, 
                () => this.selectItem(item.id, category),
                item.image
            );
            btn.x = startX + index * (width + gap);
            btn.y = startY;
            this.mainContainer.addChild(btn);
        });

        const backBtn = new Button("Back", width, 60, 0xFF5722, () => this.showCategories());
        backBtn.x = startX + items.length * (width + gap);
        backBtn.y = startY;
        this.mainContainer.addChild(backBtn);
    }

    selectItem(itemId, category) {
        if (this.onItemSelect) {
            this.onItemSelect(itemId, category);
        }
    }

    showTutorial() {
        const tutorial = new TutorialOverlay(window.innerWidth, window.innerHeight, () => {
             // Tutorial complete - plus button is already visible
        });
        this.overlayContainer.addChild(tutorial);
    }

    showWinScreen() {
        const PIXI = window.PIXI;
        const style = new PIXI.TextStyle({
            fontFamily: 'Arial',
            fontSize: 48,
            fontWeight: 'bold',
            fill: ['#ffffff', '#00ff99'], // gradient
            stroke: '#4a1850',
            strokeThickness: 5,
            dropShadow: true,
            dropShadowBlur: 4,
            dropShadowAngle: Math.PI / 6,
            dropShadowDistance: 6,
        });

        const text = new PIXI.Text('Great Job!', style);
        text.anchor.set(0.5);
        text.x = window.innerWidth / 2;
        text.y = window.innerHeight / 2 - 50;
        
        this.overlayContainer.addChild(text);
        
        gsap.from(text.scale, { x: 0, y: 0, duration: 0.5, ease: 'back.out(1.7)' });

        const ctaBtn = new Button("Download Now", 250, 80, 0xFFD700, () => {
             console.log("CTA Clicked");
             window.open('https://google.com', '_blank');
        });
        ctaBtn.x = window.innerWidth / 2 - 125;
        ctaBtn.y = window.innerHeight / 2 + 50;
        this.overlayContainer.addChild(ctaBtn);
        
        gsap.from(ctaBtn, { alpha: 0, y: ctaBtn.y + 50, duration: 0.5, delay: 0.5 });
    }
    
    addDayNightToggle(onToggle) {
        const toggle = new Button("Day/Night", 120, 40, 0x333333, () => {
             this.isNight = !this.isNight;
             if (onToggle) onToggle(this.isNight);
        });
        toggle.x = window.innerWidth - 130;
        toggle.y = 20;
        this.mainContainer.addChild(toggle);
    }

    clearUI() {
        this.mainContainer.removeChildren();
        // Re-add plus button
        if (this.plusButton) {
            this.mainContainer.addChild(this.plusButton);
            this.plusButton.visible = true;
        }
    }
}
