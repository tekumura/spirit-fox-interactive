class SceneManager {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.composer = null;
    }

    init() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x0d1224, 0.025);
        this.scene.background = new THREE.Color(0x0d1224);

        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 3, CONFIG.isMobile ? 16 : 12);
        this.camera.lookAt(0, 1, 0);

        const pixelRatio = Math.min(window.devicePixelRatio, CONFIG.isMobile ? 1.5 : 2);
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: !CONFIG.isMobile, 
            alpha: true,
            powerPreference: "high-performance"
        });
        this.renderer.setPixelRatio(pixelRatio);
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.toneMapping = THREE.ReinhardToneMapping;
        this.renderer.toneMappingExposure = 1.5;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = CONFIG.isMobile ? THREE.BasicShadowMap : THREE.PCFShadowMap;
        document.getElementById('canvas-container').appendChild(this.renderer.domElement);

        const renderScene = new RenderPass(this.scene, this.camera);
        const bloomResolution = CONFIG.isMobile ? 0.5 : 0.75;
        const bloomPass = new UnrealBloomPass(
            new THREE.Vector2(window.innerWidth * bloomResolution, window.innerHeight * bloomResolution),
            1.2, 0.6, 0.2
        );
        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(renderScene);

        this.outlinePass = new OutlinePass(new THREE.Vector2(window.innerWidth, window.innerHeight), this.scene, this.camera);
        this.outlinePass.edgeStrength = 4.0;
        this.outlinePass.edgeGlow = 1.0;
        this.outlinePass.edgeThickness = 2.0;
        this.outlinePass.pulsePeriod = 2.5;
        this.outlinePass.visibleEdgeColor.set('#ff5500');
        this.outlinePass.hiddenEdgeColor.set('#190a05');
        this.composer.addPass(this.outlinePass);

        this.composer.addPass(bloomPass);

        this.setupLights();
    }

    setupLights() {
        const ambientLight = new THREE.AmbientLight(0x405070, 0.5);
        this.scene.add(ambientLight);

        const moonLight = new THREE.DirectionalLight(0x8ba2ff, 1);
        moonLight.position.set(10, 20, 10);
        moonLight.castShadow = true;
        const shadowMapSize = CONFIG.isMobile ? 512 : 1024;
        moonLight.shadow.mapSize.width = shadowMapSize;
        moonLight.shadow.mapSize.height = shadowMapSize;
        moonLight.shadow.camera.near = 0.5;
        moonLight.shadow.camera.far = 50;
        moonLight.shadow.camera.left = -20;
        moonLight.shadow.camera.right = 20;
        moonLight.shadow.camera.top = 20;
        moonLight.shadow.camera.bottom = -20;
        this.scene.add(moonLight);

        const foxLight = new THREE.PointLight(0xff8c00, 3, 15);
        foxLight.position.set(0, 1.5, 0);
        this.scene.add(foxLight);
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.composer.setSize(window.innerWidth, window.innerHeight);
        if (this.outlinePass) {
            this.outlinePass.setSize(window.innerWidth, window.innerHeight);
        }
        const bloomResolution = CONFIG.isMobile ? 0.5 : 0.75;
        if (this.composer.passes[1] instanceof UnrealBloomPass) {
            this.composer.passes[1].setSize(
                window.innerWidth * bloomResolution,
                window.innerHeight * bloomResolution
            );
        }
    }

    render() {
        this.composer.render();
    }
}
