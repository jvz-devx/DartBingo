<script lang="ts">
	import { Dialog } from '$lib/components/ui/dialog';
	import { Button } from '$lib/components/ui/button';
	import { AlertTriangle } from '@lucide/svelte';

	let {
		open = $bindable(false),
		title = 'Confirm Action',
		message = 'Are you sure you want to proceed?',
		confirmText = 'Confirm',
		cancelText = 'Cancel',
		onConfirm = () => {}
	} = $props();

	function close() {
		open = false;
	}

	function handleConfirm() {
		onConfirm();
		close();
	}
</script>

<Dialog {open} onClose={close}>
	<div class="flex flex-col gap-6">
		<div class="flex items-start gap-4">
			<div class="rounded-xl bg-amber-100 p-2 dark:bg-amber-900/30">
				<AlertTriangle class="h-6 w-6 text-amber-600 dark:text-amber-400" />
			</div>
			<div class="flex-1">
				<h2 class="text-xl font-black text-slate-900 uppercase italic dark:text-white">
					{title}
				</h2>
				<p class="mt-2 text-sm text-slate-600 dark:text-slate-400">
					{message}
				</p>
			</div>
		</div>

		<div class="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
			<Button variant="ghost" onclick={close} class="rounded-full px-6 font-bold">
				{cancelText}
			</Button>
			<Button
				onclick={handleConfirm}
				class="rounded-full bg-amber-600 px-6 font-bold hover:bg-amber-500"
			>
				{confirmText}
			</Button>
		</div>
	</div>
</Dialog>
