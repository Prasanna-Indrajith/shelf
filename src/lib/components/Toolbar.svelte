<script lang="ts">
	import { themeStore } from '$lib/stores/theme.svelte';
	import { LayoutGrid, List, Moon, PanelLeft, Plus, Search, Sun } from 'lucide-svelte';

	export type ViewMode = 'grid' | 'list';
	export type SortMode = 'recent' | 'name' | 'favorites';

	interface Props {
		viewMode: ViewMode;
		onToggleSidebar: () => void;
		onOpenSearch: () => void;
		onChangeView: (mode: ViewMode) => void;
		onOpenAddUrl: () => void;
	}

	let { viewMode, onToggleSidebar, onOpenSearch, onChangeView, onOpenAddUrl }: Props = $props();
</script>

<header class="liquid-glass sticky top-0 z-20 h-14 px-3 sm:px-5 flex items-center justify-between gap-2.5">
	<!-- Left: Sidebar Toggle + Command Search Trigger -->
	<div class="flex items-center gap-2 flex-1 min-w-0 max-w-md">
		<button
			type="button"
			class="btn-icon shrink-0"
			aria-label="Toggle sidebar"
			title="Toggle Sidebar"
			onclick={onToggleSidebar}
		>
			<PanelLeft size={18} strokeWidth={2} />
		</button>

		<button
			type="button"
			class="flex items-center justify-between gap-2 flex-1 min-w-0 h-9 px-3 rounded-[10px] text-[14px] transition-colors cursor-pointer border border-transparent hover:border-[var(--separator)]"
			style="background-color: var(--fill-secondary); color: var(--label-secondary);"
			aria-label="Search bookmarks (Command K)"
			onclick={onOpenSearch}
		>
			<span class="flex items-center gap-2 min-w-0">
				<Search size={15} strokeWidth={2} class="shrink-0" />
				<span class="truncate">Search links, domains, tags...</span>
			</span>
			<kbd
				class="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[6px] text-[11px] font-medium shrink-0 font-mono-hig"
				style="background-color: var(--bg-tertiary); color: var(--label-secondary); border: 1px solid var(--separator);"
			>
				⌘K
			</kbd>
		</button>
	</div>

	<!-- Right: Grid/List View Switcher, Light/Dark Mode Toggle, Add URL Pill -->
	<div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
		<div class="segmented-control" role="group" aria-label="View layout">
			<button
				type="button"
				class="segmented-btn {viewMode === 'grid' ? 'active' : ''}"
				aria-label="Grid view"
				aria-pressed={viewMode === 'grid'}
				onclick={() => onChangeView('grid')}
			>
				<LayoutGrid size={15} strokeWidth={2} />
			</button>
			<button
				type="button"
				class="segmented-btn {viewMode === 'list' ? 'active' : ''}"
				aria-label="List view"
				aria-pressed={viewMode === 'list'}
				onclick={() => onChangeView('list')}
			>
				<List size={15} strokeWidth={2} />
			</button>
		</div>

		<!-- Theme Toggle -->
		<button
			type="button"
			class="btn-icon"
			aria-label="Toggle Light and Dark Mode"
			title={themeStore.resolved === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
			onclick={() => themeStore.toggle()}
		>
			{#if themeStore.resolved === 'dark'}
				<Sun size={18} strokeWidth={2} />
			{:else}
				<Moon size={18} strokeWidth={2} />
			{/if}
		</button>

		<!-- Primary Filled Pill CTA -->
		<button type="button" class="btn-primary-pill" aria-label="Add new URL" onclick={onOpenAddUrl}>
			<Plus size={16} strokeWidth={2.5} />
			<span class="hidden sm:inline">Add URL</span>
		</button>
	</div>
</header>
