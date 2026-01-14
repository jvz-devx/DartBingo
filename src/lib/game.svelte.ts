import { browser } from '$app/environment';

export type TargetType = 'single' | 'double' | 'triple' | 'bull';

export interface DartTarget {
	type: TargetType;
	value: number | 'Bull' | 'Outer Bull';
	label: string;
}

export interface BingoCell {
	target: DartTarget;
	marked: boolean;
}

export interface WinPattern {
	type: 'row' | 'column' | 'diagonal';
	index: number; // for row/column, -1 for diag1, -2 for diag2
	cells: [number, number][]; // [row, col] coordinates
}

export interface GameStats {
	gamesPlayed: number;
	gamesWon: number;
	totalCellsMarked: number;
	fastestWin: number | null; // cells marked to win
}

const STORAGE_KEY = 'dart-bingo-state';
const STATS_KEY = 'dart-bingo-stats';
type WinListener = () => void;

function generateRandomBoard(): BingoCell[][] {
	const allPossibleTargets: DartTarget[] = [];

	// Singles 1-20
	for (let i = 1; i <= 20; i++) {
		allPossibleTargets.push({ type: 'single', value: i, label: `${i}` });
	}
	// Doubles D1-D20
	for (let i = 1; i <= 20; i++) {
		allPossibleTargets.push({ type: 'double', value: i, label: `${i}` });
	}
	// Triples T1-T20
	for (let i = 1; i <= 20; i++) {
		allPossibleTargets.push({ type: 'triple', value: i, label: `${i}` });
	}
	// Bullseyes
	allPossibleTargets.push({ type: 'bull', value: 'Bull', label: 'Double' });
	allPossibleTargets.push({ type: 'bull', value: 'Outer Bull', label: 'Single' });

	// Shuffle and pick 25
	const shuffled = allPossibleTargets.sort(() => Math.random() - 0.5);
	const picked = shuffled.slice(0, 25);

	const board: BingoCell[][] = [];
	for (let i = 0; i < 5; i++) {
		board[i] = [];
		for (let j = 0; j < 5; j++) {
			const index = i * 5 + j;
			board[i][j] = {
				target: picked[index],
				marked: false
			};
		}
	}
	return board;
}

export function createGameState() {
	let board = $state<BingoCell[][]>([]);
	let hasWon = $state(false);
	let winningPattern = $state<WinPattern | null>(null);
	let stats = $state<GameStats>({
		gamesPlayed: 0,
		gamesWon: 0,
		totalCellsMarked: 0,
		fastestWin: null
	});
	const winListeners: WinListener[] = [];

	function save() {
		if (browser) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify({ board, hasWon, winningPattern }));
		}
	}

	function saveStats() {
		if (browser) {
			localStorage.setItem(STATS_KEY, JSON.stringify(stats));
		}
	}

	function loadStats() {
		if (browser) {
			const saved = localStorage.getItem(STATS_KEY);
			if (saved) {
				try {
					stats = JSON.parse(saved);
				} catch (e) {
					console.error('Failed to parse saved stats', e);
				}
			}
		}
	}

	function load() {
		loadStats();
		if (browser) {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved) {
				try {
					const parsed = JSON.parse(saved);
					board = parsed.board;
					hasWon = parsed.hasWon;
					winningPattern = parsed.winningPattern || null;
					return;
				} catch (e) {
					console.error('Failed to parse saved state', e);
				}
			}
		}
		reset();
	}

	function reset() {
		board = generateRandomBoard();
		hasWon = false;
		winningPattern = null;
		stats.gamesPlayed++;
		saveStats();
		save();
	}

	function toggleCell(row: number, col: number) {
		const wasMarked = board[row][col].marked;
		board[row][col].marked = !wasMarked;

		if (!wasMarked) {
			stats.totalCellsMarked++;
			saveStats();
		}

		checkWin();
		save();
	}

	function notifyWin() {
		for (const listener of winListeners) {
			listener();
		}
	}

	function getMarkedCount(): number {
		let count = 0;
		for (let i = 0; i < 5; i++) {
			for (let j = 0; j < 5; j++) {
				if (board[i][j].marked) count++;
			}
		}
		return count;
	}

	function checkWin() {
		let didWin = false;
		let pattern: WinPattern | null = null;

		// Check rows
		for (let i = 0; i < 5; i++) {
			if (board[i].every((cell) => cell.marked)) {
				didWin = true;
				pattern = {
					type: 'row',
					index: i,
					cells: Array.from({ length: 5 }, (_, j) => [i, j] as [number, number])
				};
				break;
			}
		}

		// Check columns
		if (!didWin) {
			for (let j = 0; j < 5; j++) {
				let win = true;
				for (let i = 0; i < 5; i++) {
					if (!board[i][j].marked) {
						win = false;
						break;
					}
				}
				if (win) {
					didWin = true;
					pattern = {
						type: 'column',
						index: j,
						cells: Array.from({ length: 5 }, (_, i) => [i, j] as [number, number])
					};
					break;
				}
			}
		}

		// Check diagonals
		if (!didWin) {
			let diag1 = true;
			let diag2 = true;
			for (let i = 0; i < 5; i++) {
				if (!board[i][i].marked) diag1 = false;
				if (!board[i][4 - i].marked) diag2 = false;
			}
			if (diag1) {
				didWin = true;
				pattern = {
					type: 'diagonal',
					index: -1,
					cells: Array.from({ length: 5 }, (_, i) => [i, i] as [number, number])
				};
			} else if (diag2) {
				didWin = true;
				pattern = {
					type: 'diagonal',
					index: -2,
					cells: Array.from({ length: 5 }, (_, i) => [i, 4 - i] as [number, number])
				};
			}
		}

		const wasWon = hasWon;
		hasWon = didWin;
		winningPattern = pattern;

		if (didWin && !wasWon) {
			const markedCount = getMarkedCount();
			stats.gamesWon++;
			if (stats.fastestWin === null || markedCount < stats.fastestWin) {
				stats.fastestWin = markedCount;
			}
			saveStats();
			notifyWin();
		}
	}

	function onWin(listener: WinListener) {
		winListeners.push(listener);
		return () => {
			const index = winListeners.indexOf(listener);
			if (index !== -1) {
				winListeners.splice(index, 1);
			}
		};
	}

	function isCellInWinningPattern(row: number, col: number): boolean {
		if (!winningPattern) return false;
		return winningPattern.cells.some(([r, c]) => r === row && c === col);
	}

	return {
		get board() {
			return board;
		},
		get hasWon() {
			return hasWon;
		},
		get winningPattern() {
			return winningPattern;
		},
		get stats() {
			return stats;
		},
		get markedCount() {
			return getMarkedCount();
		},
		toggleCell,
		reset,
		load,
		onWin,
		isCellInWinningPattern
	};
}
