<script lang="ts">
	import { cn } from "$lib/utils";
	import { onMount } from "svelte";

	interface Props {
		class?: string;
		children?: import("svelte").Snippet;
	}

	let { class: className, children }: Props = $props();

	type Beam = {
		id: string;
		path: string;
		duration: number;
		colors: string[];
	};

	const colorGradients = [
		["#10b981", "#3b82f6"], // Emerald to Blue
		["#3b82f6", "#8b5cf6"], // Blue to Violet
		["#ef4444", "#f59e0b"], // Red to Orange
		["#f59e0b", "#10b981"], // Orange to Emerald
		["#8b5cf6", "#d946ef"]  // Violet to Fuchsia
	];

	let beams = $state<Beam[]>([]);
	const gridSize = 40;

	function generateZigZagPath() {
		if (typeof window === 'undefined') return "";
		
		const steps = 3 + Math.floor(Math.random() * 3);
		const isVerticalStart = Math.random() > 0.5;
		
		// Perfect snapping to the grid lines
		// Since lines are 1px wide, we offset by 0.5px for the center of the stroke if needed,
		// but standard grid lines are usually at integer positions.
		const snap = (val: number) => Math.round(val / gridSize) * gridSize;
		
		let curX: number, curY: number;
		const winW = window.innerWidth;
		const winH = window.innerHeight;

		// Start off-screen, aligned to grid
		if (isVerticalStart) {
			curX = snap(Math.random() * winW);
			curY = -gridSize * 2;
		} else {
			curX = -gridSize * 2;
			curY = snap(Math.random() * winH);
		}
		
		let points = [`${curX},${curY}`];
		let movingVertical = isVerticalStart;

		for (let i = 0; i < steps; i++) {
			if (movingVertical) {
				// Move vertically by a multiple of gridSize
				const moveBy = snap(200 + Math.random() * 200);
				const dir = curY < winH / 2 ? 1 : -1;
				curY += moveBy * dir;
				points.push(`${curX},${curY}`);
				movingVertical = false;
			} else {
				// Move horizontally by a multiple of gridSize
				const moveBy = snap(200 + Math.random() * 200);
				const dir = curX < winW / 2 ? 1 : -1;
				curX += moveBy * dir;
				points.push(`${curX},${curY}`);
				movingVertical = true;
			}
		}

		// Ensure it exits along the grid
		if (movingVertical) {
			curY = Math.random() > 0.5 ? snap(winH + 200) : snap(-200);
		} else {
			curX = Math.random() > 0.5 ? snap(winW + 200) : snap(-200);
		}
		points.push(`${curX},${curY}`);
		
		return points.join(" ");
	}

	function spawnBeam() {
		if (typeof window === 'undefined') return;
		if (beams.length > 6) return;

		const id = crypto.randomUUID();
		const duration = 4 + Math.random() * 4;
		const colors = colorGradients[Math.floor(Math.random() * colorGradients.length)];
		const path = generateZigZagPath();

		const newBeam: Beam = {
			id,
			path,
			duration,
			colors
		};

		beams = [...beams, newBeam];

		setTimeout(() => {
			beams = beams.filter((b) => b.id !== id);
		}, duration * 1000);
	}

	onMount(() => {
		const interval = setInterval(spawnBeam, 1200);
		return () => clearInterval(interval);
	});
</script>

<div class="fixed inset-0 -z-10 overflow-hidden bg-slate-950">
	<!-- High Contrast Static Grid -->
	<div
		class="absolute inset-0 h-full w-full opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_80%,transparent_100%)]"
		style="background-image: 
			linear-gradient(to right, #1e293b 1px, transparent 1px),
			linear-gradient(to bottom, #1e293b 1px, transparent 1px);
		background-size: {gridSize}px {gridSize}px;
		background-position: -0.5px -0.5px;"
	></div>

	<svg class="absolute inset-0 h-full w-full pointer-events-none">
		<defs>
			{#each beams as beam (beam.id)}
				<filter id="glow-{beam.id}">
					<feGaussianBlur stdDeviation="1.5" result="blur" />
					<feComposite in="SourceGraphic" in2="blur" operator="over" />
				</filter>
				<linearGradient id="grad-{beam.id}" gradientUnits="userSpaceOnUse">
					<stop offset="0%" stop-color={beam.colors[0]} stop-opacity="0" />
					<stop offset="40%" stop-color={beam.colors[0]} stop-opacity="1" />
					<stop offset="60%" stop-color={beam.colors[1]} stop-opacity="1" />
					<stop offset="100%" stop-color={beam.colors[1]} stop-opacity="0" />
				</linearGradient>
			{/each}
		</defs>
		{#each beams as beam (beam.id)}
			<!-- The outer glow -->
			<polyline
				points={beam.path}
				fill="none"
				stroke={beam.colors[0]}
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="zigzag-beam-glow opacity-5"
				style:--duration="{beam.duration}s"
			/>
			<!-- The main beam -->
			<polyline
				points={beam.path}
				fill="none"
				stroke="url(#grad-{beam.id})"
				stroke-width="0.8"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="zigzag-beam"
				style:--duration="{beam.duration}s"
				style:filter="url(#glow-{beam.id})"
			/>
		{/each}
	</svg>
</div>

<div class={cn("relative z-10 flex min-h-screen w-full flex-col items-center", className)}>
	{#if children}
		{@render children()}
	{/if}
</div>

<style>
	.zigzag-beam, .zigzag-beam-glow {
		stroke-dasharray: 150 2000;
		animation: move-zigzag var(--duration) linear infinite;
	}

	@keyframes move-zigzag {
		from {
			stroke-dashoffset: 2500;
		}
		to {
			stroke-dashoffset: -500;
		}
	}
</style>
