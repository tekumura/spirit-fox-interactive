class App {
    constructor() {
        this.sceneManager = new SceneManager();
        this.environment = null;
        this.fox = null;
        this.controls = new Controls();
        this.uiManager = new UIManager();
    }

    init() {
        this.sceneManager.init();
        this.environment = new Environment(this.sceneManager.scene);
        this.environment.create();
        
        this.fox = new Fox(this.sceneManager.scene);
        this.fox.create();
        
        if (this.sceneManager.outlinePass) {
            this.sceneManager.outlinePass.selectedObjects = [this.fox.foxGroup];
        }
        
        this.controls.init(document.getElementById('canvas-container'));
        this.uiManager.init();
        this.uiManager.hideLoader();
        
        window.addEventListener('resize', () => this.onWindowResize());
    }

    onWindowResize() {
        this.sceneManager.onWindowResize();
        CONFIG.isMobile = window.innerWidth < 768;
        this.uiManager.updateTexts();
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const time = Date.now() * 0.001;
        
        this.environment.update(time);
        
        const rotationVelocity = this.controls.update();
        this.fox.update(
            time,
            this.controls.mouseX,
            this.controls.mouseY,
            CONFIG.isMobile,
            this.controls.isDragging,
            rotationVelocity
        );

        this.sceneManager.render();
    }
}

function initApp() {
    const app = new App();
    app.init();
    app.animate();
}

if (window.THREE_LOADED) {
    initApp();
} else {
    window.initApp = initApp;
}
