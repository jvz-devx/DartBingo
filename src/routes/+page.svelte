<script lang="ts">
	import { onMount } from 'svelte';
	import { fade, scale, fly } from 'svelte/transition';
	import { backOut, elasticOut } from 'svelte/easing';
	import { createGameState } from '$lib/game.svelte';
	import * as Card from '$lib/components/ui/card';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import { Trophy, RefreshCw, Target, HelpCircle, BarChart3 } from '@lucide/svelte';
	import { cn } from '$lib/utils';
	import confetti from 'canvas-confetti';
	import BeamBG from '$lib/components/custom/beambg.svelte';
	import HelpModal from '$lib/components/custom/help-modal.svelte';
	import ConfirmDialog from '$lib/components/custom/confirm-dialog.svelte';

	const game = createGameState();
	let mounted = $state(false);
	let helpOpen = $state(false);
	let confirmResetOpen = $state(false);
	let showStats = $state(false);
	let focusedCell = $state<[number, number] | null>(null);

	function launchConfetti() {
		const end = Date.now() + 3 * 1000;
		const colors = ['#ef4444', '#10b981', '#fbbf24'];

		(function frame() {
			confetti({
				particleCount: 3,
				angle: 60,
				spread: 55,
				origin: { x: 0 },
				colors: colors
			});
			confetti({
				particleCount: 3,
				angle: 120,
				spread: 55,
				origin: { x: 1 },
				colors: colors
			});

			if (Date.now() < end) {
				requestAnimationFrame(frame);
			}
		})();
	}

	onMount(() => {
		game.load();
		mounted = true;

		// Show help on first visit
		const hasVisited = localStorage.getItem('dart-bingo-visited');
		if (!hasVisited) {
			helpOpen = true;
			localStorage.setItem('dart-bingo-visited', 'true');
		}

		const stop = game.onWin(() => {
			launchConfetti();
		});
		if (game.hasWon) {
			launchConfetti();
		}

		// Keyboard navigation
		const handleKeydown = (e: KeyboardEvent) => {
			if (helpOpen || confirmResetOpen) return;

			if (!focusedCell) {
				focusedCell = [2, 2]; // Start at center
				return;
			}

			const [row, col] = focusedCell;

			switch (e.key) {
				case 'ArrowUp':
					e.preventDefault();
					if (row > 0) focusedCell = [row - 1, col];
					break;
				case 'ArrowDown':
					e.preventDefault();
					if (row < 4) focusedCell = [row + 1, col];
					break;
				case 'ArrowLeft':
					e.preventDefault();
					if (col > 0) focusedCell = [row, col - 1];
					break;
				case 'ArrowRight':
					e.preventDefault();
					if (col < 4) focusedCell = [row, col + 1];
					break;
				case ' ':
				case 'Enter':
					e.preventDefault();
					if (!game.hasWon) {
						game.toggleCell(row, col);
					}
					break;
			}
		};

		window.addEventListener('keydown', handleKeydown);
		return () => {
			stop();
			window.removeEventListener('keydown', handleKeydown);
		};
	});

	function handleReset() {
		if (game.markedCount > 0 && !game.hasWon) {
			confirmResetOpen = true;
		} else {
			game.reset();
		}
	}

	function getTargetColor(type: string) {
		switch (type) {
			case 'triple':
				return 'bg-red-500 text-white border-red-600 dark:bg-red-900 dark:text-red-100';
			case 'double':
				return 'bg-emerald-600 text-white border-emerald-700 dark:bg-emerald-900 dark:text-emerald-100';
			case 'bull':
				return 'bg-red-600 text-white border-red-700 dark:bg-red-950 dark:text-red-100';
			default:
				return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400';
		}
	}

	function getPrefix(type: string) {
		switch (type) {
			case 'triple':
				return 'T';
			case 'double':
				return 'D';
			case 'bull':
				return '';
			default:
				return '';
		}
	}
</script>

<BeamBG>
	<div
		class="relative flex min-h-screen flex-col items-center overflow-hidden px-3 py-5 sm:px-4 sm:py-6 md:p-8"
	>
		<header class="relative z-10 mb-6 flex w-full max-w-2xl flex-col gap-4 sm:mb-8">
			<div class="flex items-center justify-between gap-4">
				<div
					in:fly={{ y: -20, duration: 800, easing: backOut }}
					class="flex items-center gap-3 sm:gap-4"
				>
					<div
						class="group rotate-3 cursor-help rounded-2xl bg-slate-900 p-2.5 shadow-xl transition-transform hover:rotate-12 sm:p-3 dark:bg-slate-100"
					>
						<Target
							class="h-8 w-8 text-white transition-transform group-hover:scale-110 sm:h-10 sm:w-10 dark:text-slate-900"
						/>
					</div>
					<div>
						<h1
							class="bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-3xl leading-none font-black tracking-tighter text-transparent uppercase italic sm:text-4xl dark:from-white dark:to-slate-400"
						>
							Dart Bingo
						</h1>
					</div>
				</div>

				<div in:fly={{ x: 20, duration: 800, easing: backOut }} class="flex items-center gap-2">
					<Button
						variant="ghost"
						size="icon"
						onclick={() => (showStats = !showStats)}
						class="rounded-full border border-slate-200/70 bg-white/90 shadow-md transition-all hover:bg-white active:scale-90 dark:border-slate-800/70 dark:bg-slate-900/80 dark:hover:bg-slate-900"
						title="View Statistics"
					>
						<BarChart3 class="h-5 w-5 opacity-50 hover:opacity-100" />
					</Button>
					<Button
						variant="ghost"
						size="icon"
						onclick={() => (helpOpen = true)}
						class="rounded-full border border-slate-200/70 bg-white/90 shadow-md transition-all hover:bg-white active:scale-90 dark:border-slate-800/70 dark:bg-slate-900/80 dark:hover:bg-slate-900"
						title="Help"
					>
						<HelpCircle class="h-5 w-5 opacity-50 hover:opacity-100" />
					</Button>
					<Button
						variant="ghost"
						size="icon"
						onclick={handleReset}
						class="group rounded-full border border-slate-200/70 bg-white/90 shadow-md transition-all duration-700 hover:rotate-180 hover:bg-white active:scale-90 dark:border-slate-800/70 dark:bg-slate-900/80 dark:hover:bg-slate-900"
						title="New Board"
					>
						<RefreshCw class="h-6 w-6 opacity-50 group-hover:opacity-100" />
					</Button>
				</div>
			</div>

			{#if !game.hasWon}
				<div
					in:fly={{ y: -10, duration: 600, delay: 200 }}
					class="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-2 shadow-sm backdrop-blur-sm dark:border-slate-800/70 dark:bg-slate-900/60"
				>
					<div class="flex items-center gap-2">
						<div class="h-2 w-2 animate-pulse rounded-full bg-emerald-500"></div>
						<span class="text-sm font-bold text-slate-700 dark:text-slate-300"> Progress: </span>
						<Badge
							variant="outline"
							class="border-emerald-600 bg-emerald-50 font-black text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
						>
							{game.markedCount}/25
						</Badge>
					</div>
					{#if showStats && game.stats.gamesPlayed > 0}
						<div
							class="flex items-center gap-3 border-l border-slate-300 pl-3 text-xs dark:border-slate-700"
						>
							<span class="text-slate-600 dark:text-slate-400">
								Games: <strong class="font-bold text-slate-900 dark:text-white"
									>{game.stats.gamesPlayed}</strong
								>
							</span>
							<span class="text-slate-600 dark:text-slate-400">
								Wins: <strong class="font-bold text-slate-900 dark:text-white"
									>{game.stats.gamesWon}</strong
								>
							</span>
							{#if game.stats.fastestWin}
								<span class="text-slate-600 dark:text-slate-400">
									Best: <strong class="font-bold text-emerald-600 dark:text-emerald-400"
										>{game.stats.fastestWin} cells</strong
									>
								</span>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
		</header>

		<main class="bingo-container relative mx-auto">
			{#if game.hasWon}
				<!-- ... won state ... -->
				<div
					class="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-3xl border-8 border-emerald-500/30 bg-white/95 shadow-[0_0_50px_rgba(16,185,129,0.3)] backdrop-blur-xl dark:bg-slate-950/95"
					transition:fade={{ duration: 400 }}
				>
					<div class="flex flex-col items-center p-6 text-center sm:p-8">
						<div class="relative">
							<div in:scale={{ duration: 1000, easing: elasticOut }} class="relative">
								<div
									class="absolute inset-0 animate-pulse rounded-full bg-yellow-400/20 blur-3xl"
								></div>
								<div
									class="relative z-10 mb-8 transform rounded-full bg-gradient-to-br from-yellow-300 to-yellow-500 p-8 shadow-2xl transition-transform hover:scale-110"
								>
									<Trophy class="h-20 w-20 text-yellow-950" />
								</div>
							</div>
						</div>

						<h2
							in:fly={{ y: 20, delay: 300, duration: 600, easing: backOut }}
							class="mb-2 text-5xl leading-none font-black tracking-tighter text-slate-900 uppercase italic sm:text-7xl dark:text-white"
						>
							BINGO!
						</h2>
						<p
							in:fly={{ y: 20, delay: 500, duration: 600, easing: backOut }}
							class="mb-8 text-xl font-black tracking-widest text-emerald-600 uppercase italic sm:mb-10 sm:text-2xl dark:text-emerald-400"
						>
							NINE DART FINISH!
						</p>

						<div in:fly={{ y: 20, delay: 700, duration: 600, easing: backOut }}>
							<Button
								size="lg"
								onclick={() => game.reset()}
								class="group relative overflow-hidden rounded-[2rem] border-b-[10px] border-emerald-800 bg-emerald-600 px-8 py-6 text-2xl font-black text-white shadow-2xl transition-all hover:border-b-[12px] hover:bg-emerald-500 active:translate-y-2 active:border-b-0 sm:px-16 sm:py-12 sm:text-3xl"
							>
								<span class="relative z-10">NEW BOARD</span>
								<div
									class="absolute inset-0 translate-x-[-100%] bg-white/20 transition-transform duration-1000 ease-in-out group-hover:translate-x-[100%]"
								></div>
							</Button>
						</div>
					</div>
				</div>
			{/if}

			<div
				class="bingo-grid grid grid-cols-5 grid-rows-5 gap-[clamp(0.375rem,1.5vw,1.25rem)] rounded-[clamp(1.5rem,4vw,2.5rem)] border border-white/20 bg-slate-200/50 p-[clamp(0.5rem,1.5vw,1rem)] shadow-inner backdrop-blur-sm dark:border-slate-800/50 dark:bg-slate-900/50"
			>
				{#if mounted}
					{#each game.board as row, i (i)}
						{#each row as cell, j (`${i}-${j}`)}
							<button
								class="group/cell contents"
								onclick={() => game.toggleCell(i, j)}
								disabled={game.hasWon}
							>
								<div
									in:scale={{
										delay: (i * 5 + j) * 40,
										duration: 600,
										easing: backOut
									}}
									class="bingo-cell"
								>
									<Card.Root
										class={cn(
											'relative flex h-full w-full transform-gpu cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[clamp(0.75rem,2vw,1.5rem)] border-2 transition-all duration-300 select-none active:scale-95',
											cell.marked
												? 'border-slate-800 bg-slate-900 text-white shadow-[0_4px_12px_rgba(0,0,0,0.25)] ring-2 ring-emerald-500/50 ring-offset-1 ring-offset-transparent'
												: 'border-slate-200/80 bg-white shadow-sm hover:border-slate-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-600',
											focusedCell &&
												focusedCell[0] === i &&
												focusedCell[1] === j &&
												'ring-4 ring-blue-500/50 ring-offset-2',
											game.hasWon &&
												game.isCellInWinningPattern(i, j) &&
												'ring-4 ring-yellow-400/80 ring-offset-2'
										)}
									>
										{#if cell.marked}
											<div
												class="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-br from-white/10 to-transparent"
												transition:fade
											></div>
											<div class="absolute top-1 right-1">
												<div
													class="h-2 w-2 animate-in rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981] duration-300 zoom-in"
												></div>
											</div>
										{/if}

										{#if game.hasWon && game.isCellInWinningPattern(i, j)}
											<div
												class="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-br from-yellow-400/30 to-yellow-600/30"
												transition:fade
											></div>
										{/if}

										<div
											class="z-10 flex flex-col items-center gap-0.5 transition-transform duration-300 group-hover/cell:scale-110 md:gap-1"
										>
											<div class="flex items-baseline gap-0.5">
												{#if getPrefix(cell.target.type)}
													<span
														class={cn(
															'text-[11px] font-black italic transition-opacity sm:text-sm md:text-xl',
															cell.marked
																? 'text-white opacity-40'
																: 'text-slate-900 opacity-30 dark:text-slate-100'
														)}>{getPrefix(cell.target.type)}</span
													>
												{/if}
												<span
													class={cn(
														'leading-none font-black tracking-tighter italic transition-all',
														cell.target.type === 'bull'
															? 'text-lg sm:text-xl md:text-3xl'
															: 'text-xl sm:text-2xl md:text-5xl',
														cell.marked
															? 'text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]'
															: 'text-slate-900 dark:text-slate-100'
													)}
												>
													{cell.target.label}
												</span>
											</div>

											{#if cell.target.type !== 'single'}
												<div class="animate-in duration-300 zoom-in">
													<Badge
														variant="outline"
														class={cn(
															'border-none px-1.5 py-0 text-[8px] font-black uppercase shadow-none sm:text-[9px] md:px-2.5 md:text-[10px]',
															cell.marked
																? 'bg-white/20 text-white backdrop-blur-sm'
																: getTargetColor(cell.target.type)
														)}
													>
														{cell.target.type}
													</Badge>
												</div>
											{/if}
										</div>
									</Card.Root>
								</div>
							</button>
						{/each}
					{/each}
				{/if}
			</div>
		</main>

		<footer class="mt-10 text-center sm:mt-12" in:fly={{ y: 20, duration: 800, delay: 1000 }}>
			<div
				class="inline-flex flex-wrap items-center justify-center gap-4 rounded-3xl border border-slate-200 bg-white/80 px-6 py-3 shadow-lg backdrop-blur-md sm:gap-6 sm:rounded-full sm:px-8 dark:border-slate-800 dark:bg-slate-900/80"
			>
				<div class="group flex cursor-help items-center gap-2">
					<div
						class="h-3 w-3 rounded-full bg-emerald-600 transition-transform group-hover:scale-125"
					></div>
					<span
						class="text-[10px] font-bold tracking-widest uppercase opacity-50 transition-opacity group-hover:opacity-100"
						>Double</span
					>
				</div>
				<div class="group flex cursor-help items-center gap-2">
					<div
						class="h-3 w-3 rounded-full bg-red-500 transition-transform group-hover:scale-125"
					></div>
					<span
						class="text-[10px] font-bold tracking-widest uppercase opacity-50 transition-opacity group-hover:opacity-100"
						>Triple</span
					>
				</div>
				<div class="group flex cursor-help items-center gap-2">
					<div
						class="h-3 w-3 rounded-full bg-red-600 transition-transform group-hover:scale-125"
					></div>
					<span
						class="text-[10px] font-bold tracking-widest uppercase opacity-50 transition-opacity group-hover:opacity-100"
						>Single/Double Bull</span
					>
				</div>
			</div>
			<p class="mt-4 text-[10px] font-black tracking-[0.2em] uppercase opacity-30 dark:text-white">
				Built for Champions
			</p>
		</footer>
	</div>
</BeamBG>

<HelpModal bind:open={helpOpen} />
<ConfirmDialog
	bind:open={confirmResetOpen}
	title="Reset Board?"
	message="You have {game.markedCount} cell{game.markedCount === 1
		? ''
		: 's'} marked. Starting a new board will lose your current progress."
	confirmText="Reset"
	cancelText="Keep Playing"
	onConfirm={() => game.reset()}
/>

<style>
	:global(body) {
		overflow-x: hidden;
		background: fixed;
	}

	/* Stable bingo container sizing - prevents layout shifts */
	.bingo-container {
		--bingo-size: min(92vw, 92vh - 12rem, 32rem);
		width: var(--bingo-size);
		max-width: var(--bingo-size);
	}

	@media (min-width: 640px) {
		.bingo-container {
			--bingo-size: min(85vw, 85vh - 14rem, 38rem);
		}
	}

	@media (min-width: 768px) {
		.bingo-container {
			--bingo-size: min(80vw, 80vh - 14rem, 42rem);
		}
	}

	/* Force square grid */
	.bingo-grid {
		aspect-ratio: 1 / 1;
		width: 100%;
	}

	/* Stable cell sizing with fixed aspect ratio */
	.bingo-cell {
		aspect-ratio: 1 / 1;
		width: 100%;
		height: 100%;
		contain: layout style;
	}

	.animate-spin-slow {
		animation: spin 6s linear infinite;
	}

	@keyframes spin {
		from {
			transform: rotate(0deg);
		}
		to {
			transform: rotate(360deg);
		}
	}
</style>
