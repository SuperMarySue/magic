/**
 * 游戏状态管理
 */
class GameStateManager {
    constructor() {
        this.states = {
            TITLE: 'title',
            PLAYING: 'playing',
            PAUSED: 'paused',
            GAME_OVER: 'game_over',
            VICTORY: 'victory',
            REGION_TRANSITION: 'region_transition'
        };
        
        this.currentState = this.states.TITLE;
        this.previousState = null;
        this.stateData = {};
    }
    
    changeState(newState, data = null) {
        this.previousState = this.currentState;
        this.currentState = newState;
        if (data) {
            this.stateData = data;
        }
    }
    
    getState() {
        return this.currentState;
    }
    
    isState(state) {
        return this.currentState === state;
    }
    
    returnToPrevious() {
        if (this.previousState) {
            [this.currentState, this.previousState] = [this.previousState, this.currentState];
        }
    }
}

/**
 * 区域管理器
 */
class RegionManager {
    constructor() {
        this.regions = GameConfig.regions;
        this.currentRegion = 'forest';
        this.regionsCleared = {
            forest: false,
            mountain: false,
            swamp: false
        };
        this.enemiesDefeated = 0;
        this.enemiesToClear = 20;
    }
    
    getCurrentRegion() {
        return this.regions[this.currentRegion];
    }
    
    getRegionProgress() {
        return Math.min(1, this.enemiesDefeated / this.enemiesToClear);
    }
    
    isRegionCleared() {
        return this.enemiesDefeated >= this.enemiesToClear;
    }
    
    defeatEnemy() {
        this.enemiesDefeated++;
    }
    
    clearCurrentRegion() {
        this.regionsCleared[this.currentRegion] = true;
    }
    
    canAdvance() {
        if (this.currentRegion === 'forest') return this.regionsCleared.forest;
        if (this.currentRegion === 'mountain') return this.regionsCleared.mountain;
        return false;
    }
    
    advanceRegion() {
        if (this.currentRegion === 'forest') {
            this.currentRegion = 'mountain';
        } else if (this.currentRegion === 'mountain') {
            this.currentRegion = 'swamp';
        }
        this.enemiesDefeated = 0;
        this.enemiesToClear = this.currentRegion === 'mountain' ? 25 : 30;
    }
    
    getRegionName() {
        return this.regions[this.currentRegion].name;
    }
}

/**
 * 波次管理器
 */
class WaveManager {
    constructor() {
        this.waveNumber = 0;
        this.waveTimer = 0;
        this.waveInterval = 15000;
        this.spawnTimer = 0;
        this.spawnInterval = 2000;
        this.enemiesInWave = 5;
        this.enemiesSpawned = 0;
        this.active = false;
    }
    
    start() {
        this.active = true;
        this.waveNumber = 1;
        this.setupWave();
    }
    
    setupWave() {
        this.enemiesInWave = 5 + this.waveNumber * 2;
        this.enemiesSpawned = 0;
        this.spawnInterval = Math.max(500, 2000 - this.waveNumber * 100);
    }
    
    update(delta, spawnCallback) {
        if (!this.active) return;
        
        this.spawnTimer += delta;
        
        if (this.spawnTimer >= this.spawnInterval) {
            if (this.enemiesSpawned < this.enemiesInWave) {
                spawnCallback();
                this.enemiesSpawned++;
                this.spawnTimer = 0;
            } else {
                this.waveTimer += delta;
                if (this.waveTimer >= this.waveInterval) {
                    this.waveNumber++;
                    this.setupWave();
                    this.waveTimer = 0;
                }
            }
        }
    }
    
    getWaveInfo() {
        return {
            wave: this.waveNumber,
            spawned: this.enemiesSpawned,
            total: this.enemiesInWave,
            nextWave: Math.max(0, this.waveInterval - this.waveTimer) / 1000
        };
    }
}

/**
 * 升级管理器
 */
class UpgradeManager {
    constructor() {
        this.upgrades = {
            health: { level: 0, maxLevel: 5, cost: 10, value: 20 },
            mana: { level: 0, maxLevel: 5, cost: 10, value: 20 },
            speed: { level: 0, maxLevel: 5, cost: 15, value: 0.5 },
            fireDamage: { level: 0, maxLevel: 5, cost: 20, value: 5 },
            iceSlow: { level: 0, maxLevel: 3, cost: 25, value: 0.1 },
            arcaneHoming: { level: 0, maxLevel: 3, cost: 30, value: 0.05 }
        };
    }
    
    canUpgrade(upgradeType, essence) {
        if (!this.upgrades[upgradeType]) return false;
        const upgrade = this.upgrades[upgradeType];
        return upgrade.level < upgrade.maxLevel && essence >= upgrade.cost;
    }
    
    purchaseUpgrade(upgradeType) {
        if (!this.upgrades[upgradeType]) return 0;
        const upgrade = this.upgrades[upgradeType];
        const cost = upgrade.cost;
        upgrade.level++;
        upgrade.cost = Math.floor(cost * 1.5);
        return cost;
    }
    
    getUpgradeValue(upgradeType) {
        if (!this.upgrades[upgradeType]) return 0;
        const upgrade = this.upgrades[upgradeType];
        return upgrade.level * upgrade.value;
    }
    
    applyUpgrades(mage) {
        // 生命值
        const healthBonus = this.getUpgradeValue('health');
        mage.maxHealth = 100 + healthBonus;
        mage.health = Math.min(mage.health + healthBonus, mage.maxHealth);
        
        // 法力值
        const manaBonus = this.getUpgradeValue('mana');
        mage.maxMana = 100 + manaBonus;
        mage.mana = Math.min(mage.mana + manaBonus, mage.maxMana);
        
        // 速度
        const speedBonus = this.getUpgradeValue('speed');
        mage.speed = 300 + speedBonus * 60;
    }
}
