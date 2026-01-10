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

	// Multi-stop rainbow gradients for that beautiful beam effect
	const colorGradients = [
		["#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3"], // Pink → Gold → Cyan → Magenta
		["#f368e0", "#ff9f43", "#1dd1a1", "#54a0ff"], // Magenta → Orange → Green → Blue
		["#ee5a24", "#ffc048", "#0be881", "#00d2d3"], // Red-Orange → Yellow → Green → Cyan
		["#5f27cd", "#e056fd", "#f9ca24", "#20bf6b"], // Purple → Pink → Yellow → Green
		["#00cec9", "#fdcb6e", "#e17055", "#d63031"]  // Cyan → Gold → Coral → Red
	];

	let beams = $state<Beam[]>([]);
	const gridSize = 40;

	function generateZigZagPath() {
		if (typeof window === 'undefined') return "";
		
		const steps = 3 + Math.floor(Math.random() * 3);
		const isVerticalStart = Math.random() > 0.5;
		
		const snap = (val: number) => Math.round(val / gridSize) * gridSize;
		
		let curX: number, curY: number;
		const winW = window.innerWidth;
		const winH = window.innerHeight;

		// Start far off-screen for smooth entry
		if (isVerticalStart) {
			curX = snap(Math.random() * winW);
			curY = -gridSize * 10; // Further off-screen
		} else {
			curX = -gridSize * 10; // Further off-screen
			curY = snap(Math.random() * winH);
		}
		
		let points = [`${curX},${curY}`];
		let movingVertical = isVerticalStart;

		for (let i = 0; i < steps; i++) {
			if (movingVertical) {
				const moveBy = snap(200 + Math.random() * 300);
				const dir = curY < winH / 2 ? 1 : -1;
				curY += moveBy * dir;
				points.push(`${curX},${curY}`);
				movingVertical = false;
			} else {
				const moveBy = snap(200 + Math.random() * 300);
				const dir = curX < winW / 2 ? 1 : -1;
				curX += moveBy * dir;
				points.push(`${curX},${curY}`);
				movingVertical = true;
			}
		}

		// Exit far off-screen
		if (movingVertical) {
			curY = Math.random() > 0.5 ? snap(winH + 400) : snap(-400);
		} else {
			curX = Math.random() > 0.5 ? snap(winW + 400) : snap(-400);
		}
		points.push(`${curX},${curY}`);
		
		return points.join(" ");
	}

	function spawnBeam() {
		if (typeof window === 'undefined') return;
		if (beams.length > 6) return;

		const id = crypto.randomUUID();
		const duration = 18 + Math.random() * 12; // Much slower: 18-30 seconds
		const colors = colorGradients[Math.floor(Math.random() * colorGradients.length)];
		const path = generateZigZagPath();

		const newBeam: Beam = {
			id,
			path,
			duration,
			colors
		};

		beams = [...beams, newBeam];

		// Add buffer to ensure beam fully exits before removal
		setTimeout(() => {
			beams = beams.filter((b) => b.id !== id);
		}, (duration * 1000) + 1000);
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
				<!-- Bright glow filter for the head -->
				<filter id="glow-{beam.id}" x="-100%" y="-100%" width="300%" height="300%">
					<feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
					<feMerge>
						<feMergeNode in="blur" />
						<feMergeNode in="blur" />
						<feMergeNode in="SourceGraphic" />
					</feMerge>
				</filter>
				<!-- Soft diffuse blur for tail -->
				<filter id="blur-{beam.id}" x="-100%" y="-100%" width="300%" height="300%">
					<feGaussianBlur in="SourceGraphic" stdDeviation="3" />
				</filter>
			{/each}
		</defs>
		{#each beams as beam (beam.id)}
			<!-- Bright head -->
			<polyline
				points={beam.path}
				fill="none"
				stroke="#ffffff"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="beam-head"
				style:--duration="{beam.duration}s"
				style:filter="url(#glow-{beam.id})"
			/>
			<!-- Smooth white tail - 40 layers for seamless fade -->
			{#each Array(40) as _, i}
				{@const layer = i + 1}
				{@const t = layer / 40}
				<polyline
					points={beam.path}
					fill="none"
					stroke="#ffffff"
					stroke-width={Math.max(0.2, 2 * (1 - t * 0.8))}
					stroke-linecap="round"
					stroke-linejoin="round"
					class="beam-tail"
					style:--duration="{beam.duration}s"
					style:--delay="{layer * 0.006}s"
					style:--opacity="{Math.pow(1 - t, 2.5)}"
					style:--length="{5 + layer * 10}"
					style:filter={layer > 25 ? `url(#blur-${beam.id})` : 'none'}
				/>
			{/each}
		{/each}
	</svg>
</div>

<div class={cn("relative z-10 flex min-h-screen w-full flex-col items-center", className)}>
	{#if children}
		{@render children()}
	{/if}
</div>

<style>
	/* Bright head - small glowing dot */
	.beam-head {
		stroke-dasharray: 5 6000;
		animation: move-beam var(--duration) linear forwards;
	}

	/* Tail layers - negative delay means "started earlier" = further along = behind head */
	.beam-tail {
		stroke-dasharray: calc(var(--length) * 1px) 6000;
		animation: move-beam var(--duration) linear forwards;
		animation-delay: var(--delay);
		opacity: var(--opacity);
	}

	@keyframes move-beam {
		from {
			stroke-dashoffset: -800;
		}
		to {
			stroke-dashoffset: 6000;
		}
	}
</style>
