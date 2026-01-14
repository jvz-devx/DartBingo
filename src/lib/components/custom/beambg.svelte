<script lang="ts">
	import { cn } from '$lib/utils';
	import { onMount } from 'svelte';

	interface Props {
		class?: string;
		children?: import('svelte').Snippet;
		gridSize?: number;
		maxBeams?: number;
		spawnIntervalMs?: number;
		minDuration?: number;
		maxDuration?: number;
		tailLayerCount?: number;
	}

	let {
		class: className,
		children,
		gridSize = 40,
		maxBeams = 1,
		spawnIntervalMs = 1200,
		minDuration = 18,
		maxDuration = 30,
		tailLayerCount = 28
	}: Props = $props();

	type Beam = {
		id: string;
		path: string;
		duration: number;
	};

	let beams = $state.raw<Beam[]>([]);
	let reducedMotion = $state(false);
	let viewport = $state({ width: 0, height: 0 });
	let tailLayers = $derived(Array.from({ length: tailLayerCount }, (_, i) => i));

	function updateViewport() {
		viewport.width = window.innerWidth;
		viewport.height = window.innerHeight;
	}

	function generateZigZagPath() {
		if (typeof window === 'undefined') return '';

		const steps = 3 + Math.floor(Math.random() * 3);
		const isVerticalStart = Math.random() > 0.5;

		const snap = (val: number) => Math.round(val / gridSize) * gridSize;

		let curX: number, curY: number;
		const winW = viewport.width || window.innerWidth;
		const winH = viewport.height || window.innerHeight;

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

		return points.join(' ');
	}

	function spawnBeam() {
		if (typeof window === 'undefined') return;
		if (reducedMotion) return;
		if (beams.length >= maxBeams) return;

		const id = crypto.randomUUID();
		const duration = minDuration + Math.random() * Math.max(0, maxDuration - minDuration);
		const path = generateZigZagPath();

		const newBeam: Beam = {
			id,
			path,
			duration
		};

		beams = [...beams, newBeam];

		// Add buffer to ensure beam fully exits before removal
		setTimeout(
			() => {
				beams = beams.filter((b) => b.id !== id);
			},
			duration * 1000 + 1000
		);
	}

	onMount(() => {
		updateViewport();
		window.addEventListener('resize', updateViewport);

		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = media.matches;

		const handleMotionChange = (event: MediaQueryListEvent) => {
			reducedMotion = event.matches;
		};

		media.addEventListener('change', handleMotionChange);

		const interval = setInterval(spawnBeam, spawnIntervalMs);

		return () => {
			clearInterval(interval);
			window.removeEventListener('resize', updateViewport);
			media.removeEventListener('change', handleMotionChange);
		};
	});
</script>

<div class="fixed inset-0 -z-10 overflow-hidden bg-slate-950">
	<!-- High Contrast Static Grid -->
	<div
		class="absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_center,black_80%,transparent_100%)] opacity-30"
		style="background-image: 
            linear-gradient(to right, #1e293b 1px, transparent 1px),
            linear-gradient(to bottom, #1e293b 1px, transparent 1px);
        background-size: {gridSize}px {gridSize}px;
        background-position: -0.5px -0.5px;"
	></div>

	<svg class="pointer-events-none absolute inset-0 h-full w-full">
		<defs>
			<!-- Shared glow filter for star heads -->
			<filter id="star-glow" x="-100%" y="-100%" width="300%" height="300%">
				<feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
				<feMerge>
					<feMergeNode in="blur" />
					<feMergeNode in="blur" />
					<feMergeNode in="SourceGraphic" />
				</feMerge>
			</filter>
			<!-- Shared blur for tail layers -->
			<filter id="tail-blur" x="-100%" y="-100%" width="300%" height="300%">
				<feGaussianBlur in="SourceGraphic" stdDeviation="2.5" />
			</filter>
			<marker
				id="star-head"
				viewBox="-6 -6 12 12"
				refX="0"
				refY="0"
				markerWidth="8"
				markerHeight="8"
				orient="auto"
			>
				<g filter="url(#star-glow)">
					<circle r="1.6" fill="#ffffff" />
					<path
						d="M0 -4 L0 4 M-4 0 L4 0 M-3 -3 L3 3 M-3 3 L3 -3"
						stroke="#ffffff"
						stroke-width="1"
						stroke-linecap="round"
					/>
				</g>
			</marker>
		</defs>
		{#each beams as beam (beam.id)}
			<!-- Star head with bright glow -->
			<polyline
				points={beam.path}
				fill="none"
				stroke="#ffffff"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="beam-head"
				style:--duration="{beam.duration}s"
				style:filter="url(#star-glow)"
				marker-end="url(#star-head)"
			/>
			<!-- Smooth white tail layers for seamless fade -->
			<!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -->
			{#each tailLayers as _, i (i)}
				{@const layer = i + 1}
				{@const t = layer / tailLayerCount}
				<polyline
					points={beam.path}
					fill="none"
					stroke="#ffffff"
					stroke-width={Math.max(0.2, 2 * (1 - t * 0.8))}
					stroke-linecap="round"
					stroke-linejoin="round"
					class="beam-tail"
					style:--duration="{beam.duration}s"
					style:--delay="{i * 0.006}s"
					style:--opacity={Math.pow(1 - t, 2.5)}
					style:--length={5 + layer * 10}
					style:filter={layer > 18 ? 'url(#tail-blur)' : 'none'}
				/>
			{/each}
		{/each}
	</svg>
</div>

<div class={cn('relative z-10 flex min-h-screen w-full flex-col items-center', className)}>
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

	@media (prefers-reduced-motion: reduce) {
		.beam-head,
		.beam-tail {
			animation: none;
		}
	}
</style>
