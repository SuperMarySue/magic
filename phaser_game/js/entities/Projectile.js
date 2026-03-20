class Projectile extends Entity {
    constructor(scene, x, y, dx, dy, spell) {
        super(scene, x, y);
        
        this.spell = spell;
        this.damage = spell.damage;
        this.color = spell.color;
        this.size = spell.size;
        
        this.dx = dx;
        this.dy = dy;
        
        const speed = spell.speed;
        this.vx = dx * speed;
        this.vy = dy * speed;
        
        this.lifetime = 3000;
        this.trailTimer = 0;
        
        this.graphics = scene.add.graphics();
        this.add(this.graphics);
        
        this._drawBody();
    }
    
    update(dt) {
        this.x += this.vx * dt / 16;
        this.y += this.vy * dt / 16;
        
        this.trailTimer += dt;
        if (this.trailTimer >= 20) {
            this.trailTimer = 0;
            this.scene.particleSystem.emit(this.x, this.y, this.color, 2, 1, 0.3);
        }
        
        this.lifetime -= dt;
        if (this.lifetime <= 0) {
            this.active = false;
        }
        
        if (!this.isOnScreen()) {
            this.active = false;
        }
        
        this._drawBody();
    }
    
    _drawBody() {
        this.graphics.clear();
        
        this.graphics.fillStyle(this.color, 0.3);
        this.graphics.fillCircle(0, 0, this.size * 1.5);
        this.graphics.fillStyle(this.color, 0.5);
        this.graphics.fillCircle(0, 0, this.size * 1.2);
        this.graphics.fillStyle(this.color, 1);
        this.graphics.fillCircle(0, 0, this.size);
        this.graphics.fillStyle(0xffffff, 1);
        this.graphics.fillCircle(0, 0, this.size / 2);
    }
}
