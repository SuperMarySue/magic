class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.graphics = scene.add.graphics();
    }
    
    emit(x, y, color, count = 10, speed = 3, lifetime = 0.5, size = 3) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speedVar = speed * (0.5 + Math.random());
            const vx = Math.cos(angle) * speedVar;
            const vy = Math.sin(angle) * speedVar;
            const lifetimeVar = lifetime * (0.7 + Math.random() * 0.6);
            
            this.particles.push({
                x, y, vx, vy,
                color,
                lifetime: lifetimeVar * 1000,
                maxLifetime: lifetimeVar * 1000,
                size: size * (0.5 + Math.random()),
                active: true
            });
        }
    }
    
    emitDirectional(x, y, dx, dy, color, count = 5, speed = 2, lifetime = 0.3, spread = 0.5) {
        for (let i = 0; i < count; i++) {
            const angleOffset = (Math.random() - 0.5) * spread * 2;
            const cosA = Math.cos(angleOffset);
            const sinA = Math.sin(angleOffset);
            const newDx = dx * cosA - dy * sinA;
            const newDy = dx * sinA + dy * cosA;
            const speedVar = speed * (0.7 + Math.random() * 0.6);
            
            this.particles.push({
                x, y,
                vx: newDx * speedVar,
                vy: newDy * speedVar,
                color,
                lifetime: lifetime * 1000,
                maxLifetime: lifetime * 1000,
                size: 3 * (0.5 + Math.random()),
                active: true
            });
        }
    }
    
    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt / 16;
            p.y += p.vy * dt / 16;
            p.lifetime -= dt;
            
            if (p.lifetime <= 0) {
                p.active = false;
                this.particles.splice(i, 1);
            }
        }
    }
    
    draw() {
        this.graphics.clear();
        
        for (const p of this.particles) {
            const alpha = p.lifetime / p.maxLifetime;
            const size = Math.max(1, p.size * alpha);
            
            this.graphics.fillStyle(p.color, alpha);
            this.graphics.fillCircle(p.x, p.y, size);
        }
    }
    
    clear() {
        this.particles = [];
        this.graphics.clear();
    }
}
