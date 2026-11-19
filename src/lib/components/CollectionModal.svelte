<script lang="ts">
	import type { CollectionInput } from '$lib/pb';
	import { BookOpen, Code, Cpu, Folder, Globe, Palette, Sparkles } from 'lucide-svelte';

	interface Props {
		open: boolean;
		onClose: () => void;
		onCreate: (data: CollectionInput) => Promise<void>;
	}

	let { open, onClose, onCreate }: Props = $props();

	const COLORS = [
		{ name: 'Blue', hex: '#007aff' },
		{ name: 'Indigo', hex: '#5856d6' },
		{ name: 'Teal', hex: '#30b0c7' },
		{ name: 'Green', hex: '#34c759' },
		{ name: 'Orange', hex: '#ff9500' },
		{ name: 'Pink', hex: '#ff2d55' },
		{ name: 'Purple', hex: '#af52de' }
	];

	const ICONS = [
		{ id: 'folder', label: 'Folder', comp: Folder },
		{ id: 'code', label: 'Code', comp: Code },
		{ id: 'palette', label: 'Design', comp: Palette },
		{ id: 'book', label: 'Reading', comp: BookOpen },
		{ id: 'cpu', label: 'Tech', comp: Cpu },
		{ id: 'globe', label: 'Web', comp: Globe },
		{ id: 'sparkles', label: 'Inspiration', comp: Sparkles }
	];

	let name = $state('');
	let color = $state('#007aff');
	let icon = $state('folder');
	let saving = $state(false);
	let errorMsg = $state('');
	let inputEl = $state<HTMLInputElement | null>(null);

	$effect(() => {
		if (open) {
			name = '';
			color = '#007aff';
			icon = 'folder';
			errorMsg = '';
			saving = false;
			queueMicrotask(() => inputEl?.focus());
		}
	});

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		errorMsg = '';
		if (!name.trim()) {
			errorMsg = 'Please enter a collection name.';
			return;
		}
		saving = true;
		try {
			await onCreate({ name: name.trim(), color, icon });
			onClose();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to create collection.';
		} finally {
			saving = false;
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (open && e.key === 'Escape') {
			e.preventDefault();
			onClose();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		class="modal-backdrop"
		role="presentation"
		onclick={(e) => {
			if (e.target === e.currentTarget) onClose();
		}}
	>
		<div
			class="modal-sheet"
			style="max-width: 420px;"
			role="dialog"
			aria-modal="true"
			aria-labelledby="collection-modal-title"
			tabindex="-1"
		>
			<div
				class="flex items-center justify-center px-3 pt-2.5 pb-3 border-b"
				style="border-color: var(--separator);"
			>
				<h2
					id="collection-modal-title"
					class="text-[17px] font-semibold tracking-[-0.01em]"
					style="color: var(--label-primary);"
				>
					New Collection
				</h2>
			</div>

			<form id="collection-modal-form" class="p-3 space-y-4" onsubmit={handleSubmit} novalidate>
				{#if errorMsg}
					<div
						class="px-3 py-2.5 rounded-[12px] text-[13px] font-medium"
						style="background-color: color-mix(in srgb, var(--red) 14%, transparent); color: var(--red);"
					>
						{errorMsg}
					</div>
				{/if}

				<div>
					<label
						for="collection-name"
						class="block text-[13px] font-medium mb-1.5"
						style="color: var(--label-secondary);"
					>
						Collection Name
					</label>
					<input
						bind:this={inputEl}
						id="collection-name"
						type="text"
						bind:value={name}
						class="hig-input"
						placeholder="e.g., Design Systems, Dev Tools..."
						required
					/>
				</div>

				<div>
					<span
						class="block text-[13px] font-medium mb-2"
						style="color: var(--label-secondary);"
					>
						Accent Color
					</span>
					<div class="flex items-center gap-2.5 flex-wrap">
						{#each COLORS as item}
							<button
								type="button"
								class="w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center"
								style="background-color: {item.hex}; transform: {color === item.hex
									? 'scale(1.15)'
									: 'scale(1)'}; box-shadow: {color === item.hex
									? `0 0 0 2px var(--bg-grouped-secondary), 0 0 0 4px ${item.hex}`
									: 'none'};"
								aria-label={item.name}
								aria-pressed={color === item.hex}
								onclick={() => (color = item.hex)}
							></button>
						{/each}
					</div>
				</div>

				<div>
					<span
						class="block text-[13px] font-medium mb-2"
						style="color: var(--label-secondary);"
					>
						Icon
					</span>
					<div class="grid grid-cols-7 gap-2">
						{#each ICONS as item}
							{@const IconComp = item.comp}
							<button
								type="button"
								class="h-10 rounded-[10px] flex items-center justify-center transition-colors cursor-pointer border"
								style="background-color: {icon === item.id
									? `color-mix(in srgb, ${color} 16%, transparent)`
									: 'var(--fill-tertiary)'}; color: {icon === item.id
									? color
									: 'var(--label-secondary)'}; border-color: {icon === item.id
									? color
									: 'transparent'};"
								aria-label={item.label}
								aria-pressed={icon === item.id}
								onclick={() => (icon = item.id)}
							>
								<IconComp size={16} strokeWidth={2} />
							</button>
						{/each}
					</div>
				</div>

				<div class="flex items-center justify-end gap-2 pt-1">
					<button
						type="button"
						class="px-4 py-2 rounded-[12px] text-[14px] font-medium hover:bg-[var(--fill-primary)]"
						style="background-color: var(--fill-secondary); color: var(--label-primary);"
						onclick={onClose}
					>
						Cancel
					</button>
					<button
						type="submit"
						disabled={saving}
						class="px-5 py-2 rounded-[12px] text-[14px] font-semibold text-white disabled:opacity-50"
						style="background-color: var(--accent);"
					>
						{saving ? 'Creating...' : 'Create Collection'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
