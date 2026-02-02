class Environment {
    constructor(scene) {
        this.scene = scene;
        this.particles = null;
    }

    create() {
        this.createGround();
        this.createParticles();
        this.createTrees();
    }

    createGround() {
        const segments = CONFIG.isMobile ? 16 : 24;
        const groundGeo = new THREE.PlaneGeometry(100, 100, segments, segments);
        const positionAttribute = groundGeo.attributes.position;
        for (let i = 0; i < positionAttribute.count; i++) {
            const x = positionAttribute.getX(i);
            const y = positionAttribute.getY(i);
            positionAttribute.setZ(i, Math.sin(x / 5) * Math.cos(y / 5) * 0.8);
        }
        groundGeo.computeVertexNormals();
        
        const groundMat = new THREE.MeshStandardMaterial({
            color: 0x0a101f,
            roughness: 0.8,
            metalness: 0.1
        });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.5;
        ground.receiveShadow = true;
        this.scene.add(ground);
    }

    createParticles() {
        const particlesGeo = new THREE.BufferGeometry();
        const particleCount = CONFIG.isMobile ? 150 : 250;
        const posArray = new Float32Array(particleCount * 3);
        const velArray = new Float32Array(particleCount);
        
        for(let i = 0; i < particleCount * 3; i += 3) {
            posArray[i] = (Math.random() - 0.5) * 50;
            posArray[i + 1] = (Math.random() - 0.5) * 50;
            posArray[i + 2] = (Math.random() - 0.5) * 50;
            velArray[i / 3] = 0.01 + Math.random() * 0.01;
        }
        particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        this.particleVelocities = velArray;
        
        const particlesMat = new THREE.PointsMaterial({
            size: 0.08,
            color: 0xffd700,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        this.particles = new THREE.Points(particlesGeo, particlesMat);
        this.scene.add(this.particles);
    }

    createTrees() {
        const treeMat = new THREE.MeshStandardMaterial({ 
            color: 0x050810, 
            roughness: 1,
            flatShading: true
        });
        const treeCount = CONFIG.isMobile ? 10 : 15;
        for (let i = 0; i < treeCount; i++) {
            const height = 4 + Math.random() * 8;
            const segments = CONFIG.isMobile ? 4 : 5;
            const treeGeo = new THREE.ConeGeometry(0.8 + Math.random() * 0.5, height, segments);
            const tree = new THREE.Mesh(treeGeo, treeMat);
            const angle = Math.random() * Math.PI * 2;
            const radius = 15 + Math.random() * 20;
            tree.position.set(Math.cos(angle) * radius, height / 2 - 1, Math.sin(angle) * radius);
            tree.castShadow = false;
            tree.receiveShadow = false;
            this.scene.add(tree);
        }
    }

    update(time) {
        this.particles.rotation.y = time * 0.03;
        const positions = this.particles.geometry.attributes.position.array;
        for(let i = 1; i < positions.length; i += 3) {
            const vel = this.particleVelocities[(i - 1) / 3];
            positions[i] += vel;
            if (positions[i] > 25) positions[i] = -5;
        }
        this.particles.geometry.attributes.position.needsUpdate = true;
    }
}
