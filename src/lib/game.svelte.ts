import { browser } from "$app/environment";

export type TargetType = "single" | "double" | "triple" | "bull";

export interface DartTarget {
	type: TargetType;
	value: number | "Bull" | "Outer Bull";
	label: string;
}

export interface BingoCell {
	target: DartTarget;
	marked: boolean;
}

const STORAGE_KEY = "dart-bingo-state";
type WinListener = () => void;

function generateRandomBoard(): BingoCell[][] {
	const allPossibleTargets: DartTarget[] = [];

	// Singles 1-20
	for (let i = 1; i <= 20; i++) {
		allPossibleTargets.push({ type: "single", value: i, label: `${i}` });
	}
	// Doubles D1-D20
	for (let i = 1; i <= 20; i++) {
		allPossibleTargets.push({ type: "double", value: i, label: `${i}` });
	}
	// Triples T1-T20
	for (let i = 1; i <= 20; i++) {
		allPossibleTargets.push({ type: "triple", value: i, label: `${i}` });
	}
	// Bullseyes
	allPossibleTargets.push({ type: "bull", value: "Bull", label: "Double" });
	allPossibleTargets.push({ type: "bull", value: "Outer Bull", label: "Single" });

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
	const winListeners: WinListener[] = [];

	function save() {
		if (browser) {
			localStorage.setItem(STORAGE_KEY, JSON.stringify({ board, hasWon }));
		}
	}

	function load() {
		if (browser) {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved) {
				try {
					const parsed = JSON.parse(saved);
					board = parsed.board;
					hasWon = parsed.hasWon;
					return;
				} catch (e) {
					console.error("Failed to parse saved state", e);
				}
			}
		}
		reset();
	}

	function reset() {
		board = generateRandomBoard();
		hasWon = false;
		save();
	}

	function toggleCell(row: number, col: number) {
		board[row][col].marked = !board[row][col].marked;
		checkWin();
		save();
	}

	function notifyWin() {
		for (const listener of winListeners) {
			listener();
		}
	}

	function checkWin() {
		let didWin = false;

		for (let i = 0; i < 5; i++) {
			if (board[i].every(cell => cell.marked)) {
				didWin = true;
				break;
			}
		}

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
					break;
				}
			}
		}

		if (!didWin) {
			let diag1 = true;
			let diag2 = true;
			for (let i = 0; i < 5; i++) {
				if (!board[i][i].marked) diag1 = false;
				if (!board[i][4 - i].marked) diag2 = false;
			}
			didWin = diag1 || diag2;
		}

		const wasWon = hasWon;
		hasWon = didWin;
		if (didWin && !wasWon) {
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

	return {
		get board() { return board; },
		get hasWon() { return hasWon; },
		toggleCell,
		reset,
		load,
		onWin
	};
}
