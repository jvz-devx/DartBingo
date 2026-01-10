<script lang="ts">
	import { onMount } from "svelte";
	import { fade, scale, fly } from "svelte/transition";
	import { quintOut } from "svelte/easing";
	import { createGameState } from "$lib/game.svelte";
	import * as Card from "$lib/components/ui/card";
	import { Button } from "$lib/components/ui/button";
	import { Badge } from "$lib/components/ui/badge";
	import { Trophy, RefreshCw, Target } from "@lucide/svelte";
	import { cn } from "$lib/utils";

	const game = createGameState();

	onMount(() => {
		game.load();
	});

	function getTargetColor(type: string) {
		switch (type) {
			case "triple": return "bg-red-500 text-white border-red-600 dark:bg-red-900 dark:text-red-100";
			case "double": return "bg-emerald-600 text-white border-emerald-700 dark:bg-emerald-900 dark:text-emerald-100";
			case "bull": return "bg-red-600 text-white border-red-700 dark:bg-red-950 dark:text-red-100";
			default: return "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400";
		}
	}

	function getPrefix(type: string) {
		switch (type) {
			case "triple": return "T";
			case "double": return "D";
			case "bull": return "";
			default: return "";
		}
	}
</script>

<div class="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 md:p-8 flex flex-col items-center">
	<header class="w-full max-w-2xl mb-8 flex justify-between items-end">
		<div class="flex items-center gap-4">
			<div class="bg-slate-900 dark:bg-slate-100 p-3 rounded-2xl shadow-xl rotate-3">
				<Target class="w-10 h-10 text-white dark:text-slate-900" />
			</div>
			<div>
				<h1 class="text-4xl font-black tracking-tighter uppercase italic leading-none">Dart Bingo</h1>
				<p class="text-muted-foreground text-sm font-semibold tracking-wide uppercase opacity-70">Aim small, miss small</p>
			</div>
		</div>
		
		<Button variant="ghost" size="icon" onclick={() => game.reset()} class="rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 hover:rotate-180 transition-transform duration-700">
			<RefreshCw class="w-6 h-6 opacity-50" />
		</Button>
	</header>

	<main class="w-full max-w-2xl relative">
		{#if game.hasWon}
			<div 
				class="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/90 dark:bg-slate-950/90 backdrop-blur-md rounded-3xl border-8 border-emerald-500/20 shadow-2xl"
				transition:fade={{ duration: 300 }}
			>
				<div in:scale={{ duration: 600, delay: 200, easing: quintOut }} class="flex flex-col items-center">
					<div class="bg-yellow-400 p-8 rounded-full shadow-2xl shadow-yellow-400/40 mb-8 animate-bounce">
						<Trophy class="w-20 h-20 text-yellow-900" />
					</div>
					<h2 class="text-6xl font-black text-slate-900 dark:text-white mb-4 uppercase italic tracking-tighter">BINGO!</h2>
					<p class="text-slate-500 dark:text-slate-400 mb-10 text-xl font-bold uppercase tracking-widest">Master of the Oche</p>
					<Button size="lg" onclick={() => game.reset()} class="px-16 py-10 text-2xl font-black rounded-3xl shadow-2xl bg-emerald-600 hover:bg-emerald-500 text-white border-b-8 border-emerald-800 hover:scale-105 active:border-b-0 active:translate-y-2 transition-all">
						NEW BOARD
					</Button>
				</div>
			</div>
		{/if}

		<div class="grid grid-cols-5 gap-3 md:gap-5 aspect-square">
			{#each game.board as row, i (i)}
				{#each row as cell, j (`${i}-${j}`)}
					<button 
						class="contents"
						onclick={() => game.toggleCell(i, j)}
						disabled={game.hasWon}
					>
						<Card.Root 
							class={cn(
								"relative flex flex-col items-center justify-center cursor-pointer transition-all duration-300 border-2 select-none overflow-hidden rounded-xl md:rounded-2xl",
								cell.marked 
									? "bg-slate-900 text-white border-slate-800 shadow-xl scale-95" 
									: "bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 border-slate-200 dark:border-slate-800 shadow-sm"
							)}
						>
							{#if cell.marked}
								<div 
									class="absolute inset-0 bg-white/5 animate-pulse pointer-events-none"
									transition:fade
								></div>
							{/if}
							
							<div class="flex flex-col items-center gap-0.5 md:gap-1 z-10">
								<div class="flex items-baseline gap-0.5">
									{#if getPrefix(cell.target.type)}
										<span class={cn(
											"text-sm md:text-xl font-black italic transition-opacity",
											cell.marked ? "opacity-40 text-white" : "opacity-30 text-slate-900 dark:text-slate-100"
										)}>{getPrefix(cell.target.type)}</span>
									{/if}
									<span class={cn(
										"font-black tracking-tighter italic leading-none transition-all",
										cell.target.type === "bull" ? "text-xl md:text-3xl" : "text-2xl md:text-5xl",
										cell.marked ? "text-white" : "text-slate-900 dark:text-slate-100"
									)}>
										{cell.target.label}
									</span>
								</div>
								
								{#if cell.target.type !== "single"}
									<div transition:scale={{ duration: 200 }}>
										<Badge 
											variant="outline" 
											class={cn(
												"text-[8px] md:text-[10px] uppercase font-black px-1.5 md:px-2.5 py-0 border-none shadow-none",
												cell.marked 
													? "bg-white/20 text-white" 
													: getTargetColor(cell.target.type)
											)}
										>
											{cell.target.type}
										</Badge>
									</div>
								{/if}
							</div>
						</Card.Root>
					</button>
				{/each}
			{/each}
		</div>
	</main>

	<footer class="mt-12 text-center">
		<div class="inline-flex items-center gap-6 px-8 py-3 bg-white dark:bg-slate-900 rounded-full shadow-sm border border-slate-200 dark:border-slate-800">
			<div class="flex items-center gap-2">
				<div class="w-3 h-3 rounded-full bg-emerald-600"></div>
				<span class="text-[10px] font-bold uppercase tracking-widest opacity-50">Double</span>
			</div>
			<div class="flex items-center gap-2">
				<div class="w-3 h-3 rounded-full bg-red-500"></div>
				<span class="text-[10px] font-bold uppercase tracking-widest opacity-50">Triple</span>
			</div>
			<div class="flex items-center gap-2">
				<div class="w-3 h-3 rounded-full bg-red-600"></div>
				<span class="text-[10px] font-bold uppercase tracking-widest opacity-50">Single/Double Bull</span>
			</div>
		</div>
	</footer>
</div>

<style>
	:global(body) {
		overflow-x: hidden;
	}
</style>
