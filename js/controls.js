class Controls {
    constructor() {
        this.mouseX = 0;
        this.mouseY = 0;
        this.dragStartX = 0;
        this.isDragging = false;
        this.foxRotationVelocity = 0;
    }

    init(canvas) {
        canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        window.addEventListener('mouseup', () => this.onMouseUp());

        canvas.addEventListener('touchstart', (e) => this.onTouchStart(e), {passive: false});
        canvas.addEventListener('touchmove', (e) => this.onTouchMove(e), {passive: false});
        canvas.addEventListener('touchend', (e) => this.onTouchEnd(e));
    }

    onMouseDown(event) {
        this.isDragging = true;
        this.dragStartX = event.clientX;
    }

    onMouseMove(event) {
        this.mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

        if (this.isDragging) {
            const diff = event.clientX - this.dragStartX;
            this.foxRotationVelocity = diff * 0.01;
            this.dragStartX = event.clientX;
        }
    }

    onMouseUp() {
        this.isDragging = false;
        this.foxRotationVelocity = 0;
    }

    onTouchStart(e) {
        if (e.cancelable) e.preventDefault();
        this.isDragging = true;
        this.dragStartX = e.touches[0].clientX;
    }

    onTouchMove(e) {
        if (e.cancelable) e.preventDefault();
        if (!this.isDragging) return;
        const x = e.touches[0].clientX;
        const diff = x - this.dragStartX;
        
        this.foxRotationVelocity = diff * 0.01;
        this.dragStartX = x;
    }

    onTouchEnd() {
        this.isDragging = false;
        this.foxRotationVelocity = 0;
    }

    update() {
        if (!this.isDragging) {
            this.foxRotationVelocity = 0;
        }
        return this.foxRotationVelocity;
    }
}
