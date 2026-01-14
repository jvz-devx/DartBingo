<script lang="ts" module>
	import type { Snippet } from 'svelte';
	export interface DialogProps {
		open?: boolean;
		onClose?: () => void;
		children?: Snippet;
		class?: string;
	}
</script>

<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import { cn } from '$lib/utils';

	let { open = $bindable(false), onClose, children, class: className }: DialogProps = $props();

	function handleBackdropClick() {
		if (onClose) onClose();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && onClose) {
			onClose();
		}
	}
</script>

{#if open}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center p-4"
		transition:fade={{ duration: 200 }}
		onkeydown={handleKeydown}
		role="dialog"
		aria-modal="true"
		tabindex="-1"
	>
		<button
			class="absolute inset-0 bg-black/60 backdrop-blur-sm"
			onclick={handleBackdropClick}
			aria-label="Close dialog"
			tabindex="-1"
		></button>
		<div
			class={cn(
				'relative z-10 w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900',
				className
			)}
			transition:scale={{ duration: 200, start: 0.95 }}
		>
			{@render children?.()}
		</div>
	</div>
{/if}
