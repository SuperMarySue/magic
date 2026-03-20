class Entity extends Phaser.GameObjects.Container {
    constructor(scene, x, y) {
        super(scene, x, y);
        scene.add.existing(this);
        
        this.vx = 0;
        this.vy = 0;
        this.active = true;
        this.visible = true;
        this.size = 20;
    }
    
    distanceTo(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    distanceToPoint(x, y) {
        const dx = this.x - x;
        const dy = this.y - y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    directionTo(other) {
        const dx = other.x - this.x;
        const dy = other.y - this.y;
        const dist = this.distanceTo(other);
        if (dist === 0) return { x: 0, y: 0 };
        return { x: dx / dist, y: dy / dist };
    }
    
    collidesWith(other) {
        const dist = this.distanceTo(other);
        return dist < (this.size + other.size) / 2;
    }
    
    isOnScreen() {
        return this.x > -this.size && 
               this.x < CONFIG.SCREEN_WIDTH + this.size &&
               this.y > -this.size && 
               this.y < CONFIG.SCREEN_HEIGHT + this.size;
    }
    
    update(dt) {
        
    }
}
