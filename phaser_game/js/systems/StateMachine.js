class StateMachine {
    constructor(initialState) {
        this.currentState = initialState;
        this.previousState = null;
        this.stateTime = 0;
        this.transitions = new Map();
    }
    
    addTransition(fromState, toState, condition = null) {
        const key = `${fromState}->${toState}`;
        this.transitions.set(key, condition || (() => true));
    }
    
    canTransitionTo(targetState) {
        const key = `${this.currentState}->${targetState}`;
        if (this.transitions.has(key)) {
            return this.transitions.get(key)();
        }
        return true;
    }
    
    changeState(newState) {
        if (this.canTransitionTo(newState)) {
            this.previousState = this.currentState;
            this.currentState = newState;
            this.stateTime = 0;
            return true;
        }
        return false;
    }
    
    update(dt) {
        this.stateTime += dt;
    }
    
    isState(state) {
        return this.currentState === state;
    }
    
    getStateTime() {
        return this.stateTime;
    }
    
    getCurrentState() {
        return this.currentState;
    }
}
