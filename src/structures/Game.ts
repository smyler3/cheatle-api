import { PrefixTree } from "./PrefixTree";
import { VALID_WORD_DICTIONARY } from "../data/dictionary";
import { API_VERSION, DICE, MILLISECONDS_IN_A_DAY, NUMBER_OF_DICE, ORIGINAL_DATE, REQUIRED_TOP_WORDS, SIDES_PER_DICE, TILES } from "../constants";
import { Tile, Word } from "../types/types";
import { Mulberry32 } from "./Mulberry32";

export class Game {
    private tree: PrefixTree;
    apiVersion!: number;
    puzzleDate!: string;
    puzzleCount!: number;
    mulberry!: Mulberry32;
    board!: Tile[];
    validWords!: Word[];
    maxPossibleScore!: number;
    minTopWordValue!: number;

    constructor() {
        this.apiVersion = API_VERSION;

        // Populate prefix tree with dictionary words
        this.tree = new PrefixTree();
        VALID_WORD_DICTIONARY.forEach(word => this.tree.insertString(word));

        this.createNewGame();
    }

    // Determine the number of days between today and the first Cheatle game
    private getDaysSinceOrigin() {
        const today = this.puzzleDate;
        const origin = new Date(ORIGINAL_DATE).toLocaleDateString('en-AU', { timeZone: 'Australia/Melbourne' });

        function parseAUDateToTimestamp(dateString: string) {
            const [day, month, year] = dateString.split('/').map(Number);
            
            return Date.UTC(year, month - 1, day); // -1 as JS months are indexed
        };

        const todayTimestamp = parseAUDateToTimestamp(today);
        const originTimestamp = parseAUDateToTimestamp(origin);

        const daysDifference = (todayTimestamp - originTimestamp) / MILLISECONDS_IN_A_DAY;

        return daysDifference;
    }

    private createRandomBoard(): Tile[] {
        if (this.puzzleDate === "21/07/2026") {
            return [
                TILES.H, TILES.Y, TILES.P, TILES.B,
                TILES.A, TILES.P, TILES.T, TILES.I,
                TILES.D, TILES.H, TILES.E, TILES.R,
                TILES.A, TILES.S, TILES.C, TILES.D,
            ]
        }
        
        const rolledDice = [...DICE];

        for (let i = 0; i < NUMBER_OF_DICE; i += 1) {
            const maxIndex = NUMBER_OF_DICE - 1 - i;
            const randomIndex = Math.floor(this.mulberry.random() * maxIndex);

            [rolledDice[randomIndex], rolledDice[maxIndex]] = [rolledDice[maxIndex], rolledDice[randomIndex]];
        };

        const board = rolledDice.map((die) => {
            return die[Math.floor(this.mulberry.random() * SIDES_PER_DICE)]
        });
    
        return board;
    };

    // TODO: write own quickSelect and compare to heap as potentially much better
    private findTopWords(): { maxPossibleScore: number, minTopWordValue: number } {
        function quickSelectByIndex(words: Word[], k: number, mulberry: Mulberry32): number {
            let left = 0
            let right = words.length - 1;

            while (true) {
                if (left === right) {
                    return words[left].value;
                }

                const pivotIndex = left + Math.floor(mulberry.random() * (right - left + 1));
                const pivot = words[pivotIndex].value;

                [words[pivotIndex], words[right]] = [words[right], words[pivotIndex]];

                let storeIndex = left;

                for (let i = left; i < right; i += 1) {
                    if (words[i].value > pivot) { // descending order
                        [words[storeIndex], words[i]] = [words[i], words[storeIndex]];
                        storeIndex++;
                    }
                }
                [words[storeIndex], words[right]] = [words[right], words[storeIndex]];

                if (storeIndex === k) {
                    return words[storeIndex].value;
                }
                else if (storeIndex > k) {
                    right = storeIndex - 1;
                } 
                else {
                    left = storeIndex + 1;
                } 
            }
        }

        const minTopWordValue = quickSelectByIndex(this.validWords, REQUIRED_TOP_WORDS - 1, this.mulberry);
        const highestScoringWords = this.validWords.filter((word) => word.value >= minTopWordValue);
        const sortedHighestScoringWords = highestScoringWords.sort((a, b) => b.value - a.value);
        const maxPossibleScore = sortedHighestScoringWords.slice(0, 5).reduce((total, word) => total + word.value, 0);

        return { maxPossibleScore, minTopWordValue };
    };

    createNewGame() {
        // No spoilers while developing ;)
        const seedSalt = process.env.NODE_ENV === "development" ? "testing" : "";

        // Populate date info
        this.puzzleDate = new Date().toLocaleDateString('en-AU', { timeZone: 'Australia/Melbourne' });
        this.puzzleCount = this.getDaysSinceOrigin();

        // Seed PRNG with the date to create repeatable board each day
        this.mulberry = new Mulberry32(this.puzzleDate + seedSalt);
        
        this.board = this.createRandomBoard();
        this.validWords = this.tree.findValidWords(this.board);
        (
            { 
                maxPossibleScore: this.maxPossibleScore, 
                minTopWordValue: this.minTopWordValue 
            } = this.findTopWords()
        );

        if (process.env.NODE_ENV === "development") {
            console.log("API VERSION:", this.apiVersion);
            console.log("Puzzle #", this.puzzleCount, "on", this.puzzleDate);
            console.log("Top words have a value of at least", this.minTopWordValue);
            console.log("Max score:", this.maxPossibleScore);
            console.log("---------------------------------");
            console.log(this.validWords);
            console.log("---------------------------------");
        }
    };

    getApiVersion() {
        return this.apiVersion;
    };

    getPuzzleDate() {
        return this.puzzleDate;
    };

    getPuzzleCount() {
        return this.puzzleCount;
    };

    getBoard() {
        return this.board;
    };

    getValidWords() {
        return this.validWords;
    };

    getMaxPossibleScore() {
        return this.maxPossibleScore;
    };

    getMinTopWordValue() {
        return this.minTopWordValue;
    };
};