<script lang="ts">
	import type { CollectionRecord } from '$lib/pb';
	import {
		Bookmark,
		Clock,
		Download,
		LayoutGrid,
		PlusCircle,
		Star,
		Trash2,
		Upload
	} from 'lucide-svelte';

	export type ActiveFilter =
		| { type: 'all' }
		| { type: 'favorites' }
		| { type: 'recent' }
		| { type: 'collection'; id: string };

	interface Props {
		collections: CollectionRecord[];
		activeFilter: ActiveFilter;
		totalCount: number;
		favoritesCount: number;
		recentCount: number;
		collectionCounts: Record<string, number>;
		desktopOpen: boolean;
		mobileOpen: boolean;
		onSelectFilter: (filter: ActiveFilter) => void;
		onOpenNewCollection: () => void;
		onDeleteCollection: (collection: CollectionRecord) => void;
		onExportJson: () => void;
		onImportJson: (file: File) => void;
		onCloseMobile: () => void;
	}

	let {
		collections,
		activeFilter,
		totalCount,
		favoritesCount,
		recentCount,
		collectionCounts,
		desktopOpen,
		mobileOpen,
		onSelectFilter,
		onOpenNewCollection,
		onDeleteCollection,
		onExportJson,
		onImportJson,
		onCloseMobile
	}: Props = $props();

	let fileInputEl = $state<HTMLInputElement | null>(null);

	function handleSelect(filter: ActiveFilter) {
		onSelectFilter(filter);
		onCloseMobile();
	}

	function handleFileChange(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (file) {
			onImportJson(file);
			input.value = '';
		}
	}
</script>

<!-- Mobile Drawer Scrim -->
{#if mobileOpen}
	<button
		type="button"
		aria-label="Close navigation menu"
		class="fixed inset-0 z-40 md:hidden transition-opacity"
		style="background-color: var(--scrim);"
		onclick={onCloseMobile}
	></button>
{/if}

<aside
	aria-label="Primary navigation"
	class="hig-sidebar fixed inset-y-0 left-0 z-50 flex flex-col shrink-0 md:sticky md:top-0 md:self-start md:h-screen md:z-30 {mobileOpen
		? 'translate-x-0 w-[264px]'
		: '-translate-x-full md:translate-x-0'} {desktopOpen
		? 'md:w-[252px] md:opacity-100'
		: 'md:w-0 md:overflow-hidden md:opacity-0 md:border-r-0 md:pointer-events-none'}"
>
	<!-- Brand Header -->
	<div class="flex items-center h-14 px-4 shrink-0">
		<div class="flex items-center gap-2.5 min-w-0">
			<div
				class="w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0 text-white"
				style="background: linear-gradient(145deg, var(--accent), var(--indigo));"
			>
				<Bookmark size={15} strokeWidth={2.2} />
			</div>
			<span
				class="text-[17px] font-bold tracking-[-0.02em] truncate"
				style="color: var(--label-primary);"
			>
				Shelf
			</span>
		</div>
	</div>

	<!-- Navigation Groups -->
	<nav class="hig-scrollbar flex-1 overflow-y-auto px-3 py-2 space-y-6">
		<!-- Library Smart Filters -->
		<div>
			<p
				class="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.04em]"
				style="color: var(--label-tertiary);"
			>
				Library
			</p>
			<div class="space-y-0.5">
				<button
					type="button"
					class="nav-item {activeFilter.type === 'all' ? 'active' : ''}"
					onclick={() => handleSelect({ type: 'all' })}
				>
					<span class="flex items-center gap-2.5 min-w-0">
						<LayoutGrid size={16} strokeWidth={2} class="shrink-0" />
						<span class="truncate">All Links</span>
					</span>
					<span
						class="text-[12px] font-medium tabular-nums px-1"
						style="color: {activeFilter.type === 'all' ? 'var(--accent)' : 'var(--label-secondary)'};"
					>
						{totalCount}
					</span>
				</button>

				<button
					type="button"
					class="nav-item {activeFilter.type === 'favorites' ? 'active' : ''}"
					onclick={() => handleSelect({ type: 'favorites' })}
				>
					<span class="flex items-center gap-2.5 min-w-0">
						<Star size={16} strokeWidth={2} class="shrink-0" />
						<span class="truncate">Favorites</span>
					</span>
					<span
						class="text-[12px] font-medium tabular-nums px-1"
						style="color: {activeFilter.type === 'favorites'
							? 'var(--accent)'
							: 'var(--label-secondary)'};"
					>
						{favoritesCount}
					</span>
				</button>

				<button
					type="button"
					class="nav-item {activeFilter.type === 'recent' ? 'active' : ''}"
					onclick={() => handleSelect({ type: 'recent' })}
				>
					<span class="flex items-center gap-2.5 min-w-0">
						<Clock size={16} strokeWidth={2} class="shrink-0" />
						<span class="truncate">Recently Added</span>
					</span>
					<span
						class="text-[12px] font-medium tabular-nums px-1"
						style="color: {activeFilter.type === 'recent'
							? 'var(--accent)'
							: 'var(--label-secondary)'};"
					>
						{recentCount}
					</span>
				</button>
			</div>
		</div>

		<!-- Collections -->
		<div>
			<div class="flex items-center justify-between px-3 mb-1.5">
				<p
					class="text-[11px] font-semibold uppercase tracking-[0.04em]"
					style="color: var(--label-tertiary);"
				>
					Collections
				</p>
				<button
					type="button"
					class="text-[12px] font-semibold px-1.5 py-0.5 rounded-md transition-opacity hover:opacity-80 cursor-pointer"
					style="color: var(--accent);"
					onclick={onOpenNewCollection}
				>
					+ New
				</button>
			</div>

			<div class="space-y-0.5">
				{#each collections as col (col.id)}
					{@const isActive = activeFilter.type === 'collection' && activeFilter.id === col.id}
					<div class="group relative flex items-center">
						<button
							type="button"
							class="nav-item pr-8 {isActive ? 'active' : ''}"
							onclick={() => handleSelect({ type: 'collection', id: col.id })}
						>
							<span class="flex items-center gap-2.5 min-w-0">
								<span
									class="w-2.5 h-2.5 rounded-full shrink-0"
									style="background-color: {col.color || '#007aff'};"
								></span>
								<span class="truncate">{col.name}</span>
							</span>
							<span
								class="text-[12px] font-medium tabular-nums group-hover:opacity-0 transition-opacity"
								style="color: {isActive ? 'var(--accent)' : 'var(--label-secondary)'};"
							>
								{collectionCounts[col.id] ?? 0}
							</span>
						</button>
						<button
							type="button"
							class="absolute right-1.5 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-[var(--fill-primary)]"
							style="color: var(--label-secondary);"
							aria-label="Delete collection {col.name}"
							title="Delete collection"
							onclick={(e) => {
								e.stopPropagation();
								onDeleteCollection(col);
							}}
						>
							<Trash2 size={13} />
						</button>
					</div>
				{/each}

				<!-- New Collection button at bottom of collection list -->
				<button
					type="button"
					class="nav-item mt-1"
					style="color: var(--label-secondary);"
					onclick={onOpenNewCollection}
				>
					<span class="flex items-center gap-2.5 min-w-0">
						<PlusCircle size={15} strokeWidth={2} class="shrink-0" />
						<span class="truncate">New Collection</span>
					</span>
				</button>
			</div>
		</div>
	</nav>

	<!-- Footer: Export & Import -->
	<div class="p-3 border-t shrink-0" style="border-color: var(--separator);">
		<div class="grid grid-cols-2 gap-2">
			<button
				type="button"
				class="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer hover:bg-[var(--fill-primary)]"
				style="background-color: var(--fill-secondary); color: var(--label-secondary);"
				onclick={onExportJson}
			>
				<Download size={14} strokeWidth={2} />
				<span>Export</span>
			</button>

			<button
				type="button"
				class="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer hover:bg-[var(--fill-primary)]"
				style="background-color: var(--fill-secondary); color: var(--label-secondary);"
				onclick={() => fileInputEl?.click()}
			>
				<Upload size={14} strokeWidth={2} />
				<span>Import</span>
			</button>

			<input
				bind:this={fileInputEl}
				type="file"
				accept="application/json,.json"
				class="hidden"
				onchange={handleFileChange}
			/>
		</div>
	</div>
</aside>
