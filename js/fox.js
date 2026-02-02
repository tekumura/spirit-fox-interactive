class Fox {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.foxGroup = null;
        this.foxHead = null;
        this.foxTail = null;
        this.targetHeadRotationX = 0;
        this.targetHeadRotationY = 0;
        this.eyeL = null;
        this.eyeR = null;
        this.earL = null;
        this.earR = null;
        
        this.clickAnimationTime = 0;
        this.isClickAnimating = false;
        this.originalPosition = new THREE.Vector3();
        
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
    }

    create() {
        this.foxGroup = new THREE.Group();
        
        const foxMaterial = new THREE.MeshPhysicalMaterial({
            color: 0xff5500,
            emissive: 0xff2200,
            emissiveIntensity: 0.7,
            roughness: 0.3,
            metalness: 0.1,
            reflectivity: 0.5,
            flatShading: true
        });
        
        const lighterFoxMaterial = foxMaterial.clone();
        lighterFoxMaterial.color.set(0xffaa55);

        const bodyGeo = new THREE.IcosahedronGeometry(1.5, 1);
        bodyGeo.scale(1, 1.2, 1.5);
        const body = new THREE.Mesh(bodyGeo, foxMaterial);
        body.position.y = 1.6;
        body.castShadow = true;
        body.name = 'foxBody';
        this.foxGroup.add(body);

        this.foxHead = new THREE.Group();
        this.foxHead.position.set(0, 2.5, 1.5);
        const headGeo = new THREE.IcosahedronGeometry(1, 1);
        headGeo.scale(0.9, 0.9, 1.1);
        const headMesh = new THREE.Mesh(headGeo, foxMaterial);
        headMesh.castShadow = true;
        headMesh.name = 'foxHead';
        this.foxHead.add(headMesh);

        const earGeo = new THREE.ConeGeometry(0.55, 2.0, 4);
        this.earL = new THREE.Mesh(earGeo, foxMaterial);
        this.earL.position.set(-0.6, 1.0, -0.3);
        this.earL.rotation.set(-0.3, 0, 0.4);
        this.foxHead.add(this.earL);
        
        this.earR = this.earL.clone();
        this.earR.position.set(0.6, 1.0, -0.3);
        this.earR.rotation.set(-0.3, 0, -0.4);
        this.foxHead.add(this.earR);

        const eyeGeo = new THREE.BoxGeometry(0.3, 0.05, 0.1);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.eyeL = new THREE.Mesh(eyeGeo, eyeMat);
        this.eyeL.position.set(-0.3, 0.1, 0.9);
        this.foxHead.add(this.eyeL);
        
        this.eyeR = this.eyeL.clone();
        this.eyeR.position.x = 0.3;
        this.foxHead.add(this.eyeR);

        this.foxGroup.add(this.foxHead);

        this.foxTail = new THREE.Group();
        this.foxTail.position.set(0, 1.2, -1.5);
        
        const tailSegments = CONFIG.isMobile ? 7 : 9;
        const sphereDetail = CONFIG.isMobile ? 7 : 9;
        for(let i = 0; i < tailSegments; i++) {
            const progress = i / tailSegments;
            const size = 0.85 + progress * 0.45; 
            const mat = i > tailSegments - 3 ? lighterFoxMaterial : foxMaterial;
            const segmentGeo = new THREE.SphereGeometry(size, sphereDetail, sphereDetail);
            const segment = new THREE.Mesh(segmentGeo, mat);
            const curve = Math.sin(progress * Math.PI) * 0.9;
            segment.position.set(
                Math.sin(progress * 0.6) * 0.4,
                i * 0.22 + curve,
                -i * 0.65
            );
            segment.castShadow = true;
            this.foxTail.add(segment);
        }
        this.foxGroup.add(this.foxTail);
        
        this.scene.add(this.foxGroup);
        this.originalPosition.copy(this.foxGroup.position);
    }

    update(time, mouseX, mouseY, isMobile, isDragging, rotationVelocity) {
        const breathScale = 1 + Math.sin(time * 1.5) * 0.02;
        this.foxGroup.scale.set(breathScale, breathScale, breathScale);
        
        this.foxTail.rotation.y = Math.sin(time * 1.2) * 0.3;
        this.foxTail.rotation.x = Math.cos(time * 0.8) * 0.15;
        
        const earWiggle = Math.sin(time * 2) * 0.1;
        if (this.earL) {
            this.earL.rotation.z = 0.4 + earWiggle;
            this.earR.rotation.z = -0.4 - earWiggle;
        }
        
        const blinkInterval = 3 + Math.random() * 2;
        if (Math.floor(time) % Math.floor(blinkInterval) === 0 && Math.random() > 0.95) {
            if (this.eyeL && this.eyeR) {
                this.eyeL.scale.y = 0.1;
                this.eyeR.scale.y = 0.1;
                setTimeout(() => {
                    if (this.eyeL && this.eyeR) {
                        this.eyeL.scale.y = 1;
                        this.eyeR.scale.y = 1;
                    }
                }, 150);
            }
        }
        
        if (this.isClickAnimating) {
            this.clickAnimationTime += 0.05;
            const jumpHeight = Math.sin(this.clickAnimationTime * Math.PI) * 0.5;
            const rotation = Math.sin(this.clickAnimationTime * Math.PI * 2) * 0.3;
            
            this.foxGroup.position.y = this.originalPosition.y + jumpHeight;
            this.foxGroup.rotation.y += rotation * 0.1;
            
            if (this.clickAnimationTime >= 1) {
                this.isClickAnimating = false;
                this.clickAnimationTime = 0;
                this.foxGroup.position.copy(this.originalPosition);
            }
        } else {
            this.foxGroup.position.lerp(this.originalPosition, 0.1);
        }
        
        this.foxGroup.rotation.y += rotationVelocity;

        if (!isDragging) {
            this.targetHeadRotationY = mouseX * 0.8;
            this.targetHeadRotationX = -mouseY * 0.25;
        } else {
            this.targetHeadRotationY = 0;
            this.targetHeadRotationX = 0;
        }
        this.foxHead.rotation.y += (this.targetHeadRotationY - this.foxHead.rotation.y) * 0.08;
        this.foxHead.rotation.x += (this.targetHeadRotationX - this.foxHead.rotation.x) * 0.08;
    }
    
    handleClick(event, camera) {
        const clientX = event.clientX !== undefined ? event.clientX : event.pageX;
        const clientY = event.clientY !== undefined ? event.clientY : event.pageY;
        
        this.mouse.x = (clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(clientY / window.innerHeight) * 2 + 1;
        
        this.raycaster.setFromCamera(this.mouse, camera);
        const intersects = this.raycaster.intersectObjects(this.foxGroup.children, true);
        
        if (intersects.length > 0) {
            this.triggerClickAnimation();
            return true;
        }
        return false;
    }
    
    triggerClickAnimation() {
        if (!this.isClickAnimating) {
            this.clickAnimationTime = 0;
            this.isClickAnimating = true;
        }
    }
    
    createClickParticles() {
        const particleCount = 30;
        const particles = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            positions[i3] = this.foxGroup.position.x;
            positions[i3 + 1] = this.foxGroup.position.y + 1.5;
            positions[i3 + 2] = this.foxGroup.position.z;
            
            velocities.push({
                x: (Math.random() - 0.5) * 0.2,
                y: Math.random() * 0.3,
                z: (Math.random() - 0.5) * 0.2,
                life: 1.0
            });
        }
        
        particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            color: 0xffaa55,
            size: 0.15,
            transparent: true,
            opacity: 1,
            blending: THREE.AdditiveBlending
        });
        
        const points = new THREE.Points(particles, material);
        this.scene.add(points);
        
        let frame = 0;
        const animateParticles = () => {
            frame++;
            const positions = points.geometry.attributes.position.array;
            
            for (let i = 0; i < particleCount; i++) {
                const i3 = i * 3;
                const vel = velocities[i];
                
                positions[i3] += vel.x;
                positions[i3 + 1] += vel.y;
                positions[i3 + 2] += vel.z;
                
                vel.y -= 0.01;
                vel.life -= 0.02;
                
                if (vel.life <= 0) {
                    positions[i3 + 1] = -1000;
                }
            }
            
            points.geometry.attributes.position.needsUpdate = true;
            material.opacity = Math.max(0, 1 - frame / 30);
            
            if (frame < 30) {
                requestAnimationFrame(animateParticles);
            } else {
                this.scene.remove(points);
                points.geometry.dispose();
                material.dispose();
            }
        };
        
        animateParticles();
    }
}
