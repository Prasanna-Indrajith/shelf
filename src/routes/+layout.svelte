<script lang="ts">
	import '../app.css';
	import { toastStore } from '$lib/stores/toast.svelte';
	import { CheckCircle2, Info, Trash2 } from 'lucide-svelte';

	let { children } = $props();
</script>

{@render children()}

<!-- Floating Liquid Glass Toast Capsule (With Undo Support) -->
{#if toastStore.current}
	<div
		class="liquid-glass-capsule fixed bottom-6 left-1/2 -translate-x-1/2 z-[80] rounded-full px-4 py-2.5 flex items-center gap-3 max-w-[92vw]"
		role="status"
		aria-live="polite"
	>
		<span class="shrink-0 flex items-center">
			{#if toastStore.current.kind === 'success'}
				<CheckCircle2 size={16} style="color: var(--green);" />
			{:else if toastStore.current.kind === 'danger'}
				<Trash2 size={16} style="color: var(--red);" />
			{:else}
				<Info size={16} style="color: var(--accent);" />
			{/if}
		</span>

		<span class="text-[14px] font-medium truncate" style="color: var(--label-primary);">
			{toastStore.current.message}
		</span>

		{#if toastStore.current.onUndo}
			<button
				type="button"
				class="text-[13px] font-semibold px-3 py-1 rounded-full shrink-0 transition-opacity hover:opacity-85 cursor-pointer"
				style="background-color: color-mix(in srgb, var(--accent) 16%, transparent); color: var(--accent);"
				onclick={() => toastStore.undo()}
			>
				{toastStore.current.undoLabel || 'Undo'}
			</button>
		{/if}
	</div>
{/if}
