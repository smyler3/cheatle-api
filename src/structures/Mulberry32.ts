export class Mulberry32 {
    private seed!: number;

    constructor(seedString: string) {
        const seed = this.simpleHash(seedString); // Convert string to number

        this.seed = seed >>> 0;
    }

    simpleHash(seedString: string) {
        let hash = 5381;
        
        for (let i = 0; i < seedString.length; i++) {
            hash = (hash * 33) ^ seedString.charCodeAt(i);
        }

        return hash >>> 0; // Convert to unsigned 32bit integer
    }

    random() {
        let t = this.seed += 0x6D2B79F5;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
}