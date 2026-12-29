<script lang="ts">
	import { extractHostname, sanitizeHttpUrl, type BookmarkRecord } from '$lib/pb';
	import { CornerDownLeft, ExternalLink, Search, Star } from 'lucide-svelte';

	interface Props {
		open: boolean;
		bookmarks: BookmarkRecord[];
		onClose: () => void;
	}

	let { open, bookmarks, onClose }: Props = $props();

	let query = $state('');
	let selectedIndex = $state(0);
	let inputEl = $state<HTMLInputElement | null>(null);

	const results = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return bookmarks.slice(0, 8);
		const tokens = q.split(/\s+/).filter(Boolean);
		return bookmarks
			.filter((b) => {
				const haystack = `${b.title} ${b.url} ${b.description} ${b.tags.join(' ')}`.toLowerCase();
				return tokens.every((tok) => haystack.includes(tok));
			})
			.slice(0, 12);
	});

	$effect(() => {
		if (open) {
			query = '';
			selectedIndex = 0;
			queueMicrotask(() => inputEl?.focus());
		}
	});

	$effect(() => {
		if (selectedIndex >= results.length) {
			selectedIndex = Math.max(0, results.length - 1);
		}
	});

	function openBookmark(bookmark: BookmarkRecord) {
		const safeUrl = sanitizeHttpUrl(bookmark.url);
		if (safeUrl) {
			window.open(safeUrl, '_blank', 'noopener,noreferrer');
		}
		onClose();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!open) return;

		if (e.key === 'Escape') {
			e.preventDefault();
			onClose();
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			if (results.length > 0) {
				selectedIndex = (selectedIndex + 1) % results.length;
			}
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			if (results.length > 0) {
				selectedIndex = (selectedIndex - 1 + results.length) % results.length;
			}
		} else if (e.key === 'Enter') {
			const target = results[selectedIndex];
			if (target) {
				e.preventDefault();
				openBookmark(target);
			}
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<div
		class="modal-backdrop items-start pt-[12vh]"
		role="presentation"
		onclick={(e) => {
			if (e.target === e.currentTarget) onClose();
		}}
	>
		<div
			class="w-full max-w-[580px] rounded-[20px] overflow-hidden border"
			style="background-color: var(--bg-grouped-secondary); border-color: var(--separator); box-shadow: 0 24px 64px rgba(0, 0, 0, 0.28); animation: sheetPop var(--duration-sheet) var(--ease-spring) forwards;"
			role="dialog"
			aria-modal="true"
			aria-label="Search bookmarks"
			tabindex="-1"
		>
			<!-- Search Input Bar -->
			<div
				class="flex items-center gap-3 px-4 h-14 border-b"
				style="border-color: var(--separator);"
			>
				<Search size={18} strokeWidth={2} style="color: var(--label-secondary);" />
				<input
					bind:this={inputEl}
					type="text"
					bind:value={query}
					placeholder="Search by title, URL, description, or tag..."
					class="flex-1 bg-transparent border-none outline-none text-[16px]"
					style="color: var(--label-primary);"
				/>
				<kbd
					class="px-2 py-0.5 rounded-[6px] text-[11px] font-mono-hig"
					style="background-color: var(--fill-secondary); color: var(--label-secondary);"
				>
					ESC
				</kbd>
			</div>

			<!-- Results List -->
			<div class="hig-scrollbar max-h-[380px] overflow-y-auto p-2">
				{#if results.length === 0}
					<div class="py-10 text-center">
						<p class="text-[14px] font-medium" style="color: var(--label-secondary);">
							No matching websites found.
						</p>
					</div>
				{:else}
					{#each results as item, i (item.id)}
						<button
							type="button"
							class="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[12px] text-left transition-colors cursor-pointer"
							style="background-color: {i === selectedIndex
								? 'color-mix(in srgb, var(--accent) 14%, transparent)'
								: 'transparent'};"
							onmouseenter={() => (selectedIndex = i)}
							onclick={() => openBookmark(item)}
						>
							<div class="flex items-center gap-3 min-w-0 flex-1">
								<div
									class="w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 overflow-hidden border"
									style="background-color: var(--bg-grouped-secondary); border-color: var(--separator);"
								>
									{#if item.favicon}
										<img src={item.favicon} alt="" class="w-4 h-4 object-contain" />
									{:else}
										<span class="text-[12px] font-semibold" style="color: var(--label-secondary);">
											{item.title.charAt(0).toUpperCase()}
										</span>
									{/if}
								</div>
								<div class="min-w-0 flex-1">
									<div class="flex items-center gap-1.5">
										<span
											class="text-[14px] font-semibold truncate"
											style="color: {i === selectedIndex ? 'var(--accent)' : 'var(--label-primary)'};"
										>
											{item.title}
										</span>
										{#if item.is_favorite}
											<Star size={12} fill="var(--orange)" style="color: var(--orange);" />
										{/if}
									</div>
									<p class="text-[12px] font-mono-hig truncate" style="color: var(--label-secondary);">
										{extractHostname(item.url)}
									</p>
								</div>
							</div>

							<ExternalLink
								size={14}
								class="shrink-0"
								style="color: {i === selectedIndex ? 'var(--accent)' : 'var(--label-tertiary)'};"
							/>
						</button>
					{/each}
				{/if}
			</div>

			<!-- Keyboard Hints Footer -->
			<div
				class="flex items-center justify-between px-4 py-2 text-[11px] border-t"
				style="border-color: var(--separator); color: var(--label-secondary);"
			>
				<span class="flex items-center gap-3">
					<span>↑↓ Navigate</span>
					<span class="inline-flex items-center gap-1">
						<CornerDownLeft size={11} /> Open
					</span>
				</span>
				<span class="tabular-nums">{results.length} results</span>
			</div>
		</div>
	</div>
{/if}
