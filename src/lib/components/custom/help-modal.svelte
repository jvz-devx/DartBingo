<script lang="ts">
	import { Dialog } from '$lib/components/ui/dialog';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import { X, Target, CheckCircle2 } from '@lucide/svelte';

	let { open = $bindable(false) } = $props();

	function close() {
		open = false;
	}
</script>

<Dialog {open} onClose={close}>
	<div class="flex flex-col gap-6">
		<div class="flex items-start justify-between">
			<div class="flex items-center gap-3">
				<div class="rounded-xl bg-slate-900 p-2 dark:bg-slate-100">
					<Target class="h-6 w-6 text-white dark:text-slate-900" />
				</div>
				<h2 class="text-2xl font-black text-slate-900 uppercase italic dark:text-white">
					How to Play
				</h2>
			</div>
			<Button variant="ghost" size="icon" onclick={close} class="rounded-full">
				<X class="h-5 w-5" />
			</Button>
		</div>

		<div class="space-y-6 text-sm text-slate-600 dark:text-slate-400">
			<section class="space-y-3">
				<h3 class="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
					<CheckCircle2 class="h-5 w-5 text-emerald-600" />
					Objective
				</h3>
				<p>
					Mark targets on your bingo board by clicking them. Win by completing any
					<strong class="font-bold text-slate-900 dark:text-white">row</strong>,
					<strong class="font-bold text-slate-900 dark:text-white">column</strong>, or
					<strong class="font-bold text-slate-900 dark:text-white">diagonal</strong>!
				</p>
			</section>

			<section class="space-y-3">
				<h3 class="text-base font-bold text-slate-900 dark:text-white">
					Understanding Dart Targets
				</h3>
				<div class="space-y-2">
					<div class="flex items-center gap-3">
						<Badge
							class="border-none bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
						>
							20
						</Badge>
						<span><strong class="font-bold">Single:</strong> Regular scoring area (1-20)</span>
					</div>
					<div class="flex items-center gap-3">
						<Badge
							class="border-none bg-emerald-600 text-white dark:bg-emerald-900 dark:text-emerald-100"
						>
							D20
						</Badge>
						<span><strong class="font-bold">Double:</strong> Outer ring (2× the number)</span>
					</div>
					<div class="flex items-center gap-3">
						<Badge class="border-none bg-red-500 text-white dark:bg-red-900 dark:text-red-100">
							T20
						</Badge>
						<span><strong class="font-bold">Triple:</strong> Inner ring (3× the number)</span>
					</div>
					<div class="flex items-center gap-3">
						<Badge class="border-none bg-red-600 text-white dark:bg-red-950 dark:text-red-100">
							Bull
						</Badge>
						<span><strong class="font-bold">Bullseye:</strong> Center of the board</span>
					</div>
				</div>
			</section>

			<section class="space-y-3">
				<h3 class="text-base font-bold text-slate-900 dark:text-white">Tips & Tricks</h3>
				<ul class="ml-4 list-disc space-y-1">
					<li>Use keyboard arrows + Space/Enter to navigate and mark cells</li>
					<li>Click any marked cell to unmark it</li>
					<li>Your progress is automatically saved</li>
					<li>Track your stats to see improvement over time</li>
				</ul>
			</section>
		</div>

		<div class="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
			<Button onclick={close} class="rounded-full px-6 font-bold">Got it!</Button>
		</div>
	</div>
</Dialog>
