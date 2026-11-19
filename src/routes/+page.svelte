<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createBookmark,
		createCollection,
		deleteBookmark,
		deleteCollection,
		listBookmarks,
		listCollections,
		updateBookmark,
		type BookmarkInput,
		type BookmarkRecord,
		type CollectionInput,
		type CollectionRecord,
		type ShelfExportPayload
	} from '$lib/pb';
	import { toastStore } from '$lib/stores/toast.svelte';
	import Sidebar, { type ActiveFilter } from '$lib/components/Sidebar.svelte';
	import Toolbar, { type SortMode, type ViewMode } from '$lib/components/Toolbar.svelte';
	import BookmarkCard from '$lib/components/BookmarkCard.svelte';
	import BookmarkRow from '$lib/components/BookmarkRow.svelte';
	import UrlModal from '$lib/components/UrlModal.svelte';
	import CollectionModal from '$lib/components/CollectionModal.svelte';
	import CommandPalette from '$lib/components/CommandPalette.svelte';
	import { AlertCircle, ChevronDown, Link2, Plus, RefreshCw } from 'lucide-svelte';

	let collections = $state<CollectionRecord[]>([]);
	let bookmarks = $state<BookmarkRecord[]>([]);
	let loading = $state(true);
	let connectionError = $state('');

	let activeFilter = $state<ActiveFilter>({ type: 'all' });
	let activeTag = $state<string | null>(null);
	let viewMode = $state<ViewMode>('grid');
	let sortMode = $state<SortMode>('recent');

	let desktopSidebarOpen = $state(true);
	let mobileSidebarOpen = $state(false);

	let urlModalOpen = $state(false);
	let editingBookmark = $state<BookmarkRecord | null>(null);
	let collectionModalOpen = $state(false);
	let commandPaletteOpen = $state(false);

	const collectionsById = $derived.by(() => {
		const map: Record<string, CollectionRecord> = {};
		for (const c of collections) map[c.id] = c;
		return map;
	});

	const favoritesCount = $derived(bookmarks.filter((b) => b.is_favorite).length);

	const recentBookmarks = $derived.by(() => {
		const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
		return bookmarks.filter((b) => {
			if (!b.created) return true;
			const ts = Date.parse(b.created);
			return Number.isNaN(ts) || ts >= cutoff;
		});
	});

	const recentCount = $derived(recentBookmarks.length);

	const collectionCounts = $derived.by(() => {
		const counts: Record<string, number> = {};
		for (const b of bookmarks) {
			if (b.collection) {
				counts[b.collection] = (counts[b.collection] ?? 0) + 1;
			}
		}
		return counts;
	});

	const scopedBookmarks = $derived.by(() => {
		if (activeFilter.type === 'favorites') {
			return bookmarks.filter((b) => b.is_favorite);
		}
		if (activeFilter.type === 'recent') {
			return recentBookmarks;
		}
		if (activeFilter.type === 'collection') {
			const filterId = activeFilter.id;
			return bookmarks.filter((b) => b.collection === filterId);
		}
		return bookmarks;
	});

	const availableTags = $derived.by(() => {
		const set = new Set<string>();
		for (const b of scopedBookmarks) {
			for (const t of b.tags) set.add(t);
		}
		return Array.from(set).sort();
	});

	const visibleBookmarks = $derived.by(() => {
		let list = scopedBookmarks;
		if (activeTag) {
			list = list.filter((b) => b.tags.includes(activeTag!));
		}

		const sorted = [...list];
		if (sortMode === 'name') {
			sorted.sort((a, b) => a.title.localeCompare(b.title));
		} else if (sortMode === 'favorites') {
			sorted.sort((a, b) => Number(b.is_favorite) - Number(a.is_favorite));
		} else {
			sorted.sort((a, b) => (b.created || '').localeCompare(a.created || ''));
		}
		return sorted;
	});

	const viewTitle = $derived.by(() => {
		if (activeFilter.type === 'favorites') return 'Favorites';
		if (activeFilter.type === 'recent') return 'Recently Added';
		if (activeFilter.type === 'collection') {
			return collectionsById[activeFilter.id]?.name || 'Collection';
		}
		return 'All Links';
	});

	async function loadAll() {
		loading = true;
		connectionError = '';
		try {
			const [cols, bms] = await Promise.all([listCollections(), listBookmarks()]);
			collections = cols;
			bookmarks = bms;
		} catch (err) {
			connectionError =
				err instanceof Error
					? err.message
					: 'Unable to reach PocketBase. Make sure PocketBase is running on port 8090.';
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		const savedView = localStorage.getItem('shelf-view');
		if (savedView === 'grid' || savedView === 'list') {
			viewMode = savedView;
		}
		void loadAll();
	});

	function handleChangeView(mode: ViewMode) {
		viewMode = mode;
		localStorage.setItem('shelf-view', mode);
	}

	function handleToggleSidebar() {
		if (window.innerWidth < 768) {
			mobileSidebarOpen = !mobileSidebarOpen;
		} else {
			desktopSidebarOpen = !desktopSidebarOpen;
		}
	}

	function handleSelectFilter(filter: ActiveFilter) {
		activeFilter = filter;
		activeTag = null;
	}

	function handleOpenAddUrl() {
		editingBookmark = null;
		urlModalOpen = true;
	}

	function handleEditBookmark(bookmark: BookmarkRecord) {
		editingBookmark = bookmark;
		urlModalOpen = true;
	}

	async function handleSaveBookmark(data: BookmarkInput, editingId?: string) {
		if (editingId) {
			const updated = await updateBookmark(editingId, data);
			bookmarks = bookmarks.map((b) => (b.id === editingId ? updated : b));
			toastStore.show({ message: 'Website updated', kind: 'success' });
		} else {
			const created = await createBookmark(data);
			bookmarks = [created, ...bookmarks];
			toastStore.show({ message: 'Website saved to Shelf', kind: 'success' });
		}
	}

	async function handleToggleFavorite(bookmark: BookmarkRecord) {
		const nextFav = !bookmark.is_favorite;
		// Optimistic update
		bookmarks = bookmarks.map((b) =>
			b.id === bookmark.id ? { ...b, is_favorite: nextFav } : b
		);
		try {
			await updateBookmark(bookmark.id, { is_favorite: nextFav });
		} catch {
			// Revert on failure
			bookmarks = bookmarks.map((b) =>
				b.id === bookmark.id ? { ...b, is_favorite: !nextFav } : b
			);
			toastStore.show({ message: 'Failed to update favorite', kind: 'danger' });
		}
	}

	function handleDeleteBookmark(bookmark: BookmarkRecord) {
		const previousIndex = bookmarks.findIndex((b) => b.id === bookmark.id);
		// Optimistically remove from UI
		bookmarks = bookmarks.filter((b) => b.id !== bookmark.id);

		toastStore.show({
			message: `Deleted "${bookmark.title}"`,
			kind: 'danger',
			durationMs: 5000,
			undoLabel: 'Undo',
			onUndo: () => {
				const copy = [...bookmarks];
				copy.splice(Math.max(0, previousIndex), 0, bookmark);
				bookmarks = copy;
			},
			onExpire: async () => {
				try {
					await deleteBookmark(bookmark.id);
				} catch {
					// Restore if server delete failed
					const copy = [...bookmarks];
					copy.splice(Math.max(0, previousIndex), 0, bookmark);
					bookmarks = copy;
					toastStore.show({ message: 'Could not delete from database', kind: 'danger' });
				}
			}
		});
	}

	async function handleCopyUrl(bookmark: BookmarkRecord) {
		try {
			await navigator.clipboard.writeText(bookmark.url);
			toastStore.show({ message: 'URL copied to clipboard', kind: 'success' });
		} catch {
			toastStore.show({ message: 'Clipboard copy failed', kind: 'danger' });
		}
	}

	async function handleCreateCollection(data: CollectionInput) {
		const created = await createCollection(data);
		collections = [...collections, created].sort((a, b) => a.name.localeCompare(b.name));
		toastStore.show({ message: `Created "${created.name}"`, kind: 'success' });
	}

	function handleDeleteCollection(col: CollectionRecord) {
		const prevCols = [...collections];
		collections = collections.filter((c) => c.id !== col.id);
		if (activeFilter.type === 'collection' && activeFilter.id === col.id) {
			activeFilter = { type: 'all' };
		}

		toastStore.show({
			message: `Deleted collection "${col.name}"`,
			kind: 'danger',
			durationMs: 5000,
			undoLabel: 'Undo',
			onUndo: () => {
				collections = prevCols;
			},
			onExpire: async () => {
				try {
					await deleteCollection(col.id);
					bookmarks = bookmarks.map((b) => (b.collection === col.id ? { ...b, collection: '' } : b));
				} catch {
					collections = prevCols;
					toastStore.show({ message: 'Failed to delete collection', kind: 'danger' });
				}
			}
		});
	}

	function handleExportJson() {
		const payload: ShelfExportPayload = {
			version: 1,
			exportedAt: new Date().toISOString(),
			collections: collections.map((c) => ({
				id: c.id,
				name: c.name,
				icon: c.icon,
				color: c.color
			})),
			bookmarks: bookmarks.map((b) => ({
				url: b.url,
				title: b.title,
				description: b.description,
				favicon: b.favicon,
				collection: b.collection,
				tags: b.tags,
				is_favorite: b.is_favorite
			}))
		};

		const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `shelf-backup-${new Date().toISOString().slice(0, 10)}.json`;
		a.click();
		URL.revokeObjectURL(url);
		toastStore.show({ message: 'Exported JSON backup', kind: 'success' });
	}

	async function handleImportJson(file: File) {
		try {
			const text = await file.text();
			const parsed = JSON.parse(text) as Partial<ShelfExportPayload>;
			const idMap = new Map<string, string>();

			if (Array.isArray(parsed.collections)) {
				for (const col of parsed.collections) {
					if (!col.name) continue;
					const existing = collections.find(
						(c) => c.name.toLowerCase() === col.name.toLowerCase()
					);
					if (existing) {
						idMap.set(col.id, existing.id);
					} else {
						const created = await createCollection({
							name: col.name,
							icon: col.icon || 'folder',
							color: col.color || '#007aff'
						});
						collections = [...collections, created];
						idMap.set(col.id, created.id);
					}
				}
			}

			let importedCount = 0;
			if (Array.isArray(parsed.bookmarks)) {
				for (const bm of parsed.bookmarks) {
					if (!bm.url || !bm.title) continue;
					const mappedCollection = bm.collection ? idMap.get(bm.collection) || '' : '';
					const created = await createBookmark({
						url: bm.url,
						title: bm.title,
						description: bm.description || '',
						favicon: bm.favicon || '',
						collection: mappedCollection,
						tags: bm.tags || [],
						is_favorite: Boolean(bm.is_favorite)
					});
					bookmarks = [created, ...bookmarks];
					importedCount++;
				}
			}

			toastStore.show({
				message: `Imported ${importedCount} website${importedCount === 1 ? '' : 's'}`,
				kind: 'success'
			});
		} catch {
			toastStore.show({ message: 'Invalid JSON backup file', kind: 'danger' });
		}
	}

	function handleGlobalKeydown(e: KeyboardEvent) {
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
			e.preventDefault();
			commandPaletteOpen = !commandPaletteOpen;
		}
	}
</script>

<svelte:window onkeydown={handleGlobalKeydown} />

<div class="min-h-screen flex w-full">
	<!-- Left Collapsible Sidebar -->
	<Sidebar
		{collections}
		{activeFilter}
		totalCount={bookmarks.length}
		{favoritesCount}
		{recentCount}
		{collectionCounts}
		desktopOpen={desktopSidebarOpen}
		mobileOpen={mobileSidebarOpen}
		onSelectFilter={handleSelectFilter}
		onOpenNewCollection={() => (collectionModalOpen = true)}
		onDeleteCollection={handleDeleteCollection}
		onExportJson={handleExportJson}
		onImportJson={handleImportJson}
		onCloseMobile={() => (mobileSidebarOpen = false)}
	/>

	<!-- Right Main Workspace -->
	<div class="flex-1 flex flex-col min-w-0">
		<Toolbar
			{viewMode}
			onToggleSidebar={handleToggleSidebar}
			onOpenSearch={() => (commandPaletteOpen = true)}
			onChangeView={handleChangeView}
			onOpenAddUrl={handleOpenAddUrl}
		/>

		<main class="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
			<!-- Connection Error Banner -->
			{#if connectionError}
				<div
					class="mb-6 p-4 rounded-[16px] border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
					style="background-color: color-mix(in srgb, var(--red) 10%, var(--bg-grouped-secondary)); border-color: color-mix(in srgb, var(--red) 35%, transparent);"
				>
					<div class="flex items-start gap-3">
						<AlertCircle size={20} class="shrink-0 mt-0.5" style="color: var(--red);" />
						<div>
							<p class="text-[14px] font-semibold" style="color: var(--label-primary);">
								PocketBase Connection Unavailable
							</p>
							<p class="text-[13px] mt-0.5" style="color: var(--label-secondary);">
								{connectionError}
							</p>
						</div>
					</div>
					<button
						type="button"
						class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-semibold shrink-0 self-start sm:self-center cursor-pointer"
						style="background-color: var(--bg-grouped-secondary); color: var(--label-primary); border: 1px solid var(--separator);"
						onclick={() => void loadAll()}
					>
						<RefreshCw size={14} />
						Retry
					</button>
				</div>
			{/if}

			<!-- Large Title Header + Mobile Controls -->
			<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
				<div>
					<h1
						class="text-[30px] md:text-[34px] font-bold leading-[1.2] tracking-[-0.025em]"
						style="color: var(--label-primary);"
					>
						{viewTitle}
					</h1>
					<p class="text-[15px] mt-1 tabular-nums" style="color: var(--label-secondary);">
						{visibleBookmarks.length}
						{visibleBookmarks.length === 1 ? 'website' : 'websites'}
						{#if activeTag}
							<span>tagged #{activeTag}</span>
						{/if}
					</p>
				</div>

				<div class="flex items-center gap-2.5 self-start sm:self-end">
					<div class="relative">
						<label for="page-sort" class="sr-only">Sort websites</label>
						<select
							id="page-sort"
							bind:value={sortMode}
							class="appearance-none rounded-full pl-3.5 pr-8 py-1.5 text-[13px] font-medium cursor-pointer border"
							style="background-color: var(--bg-grouped-secondary); color: var(--label-primary); border-color: var(--separator);"
						>
							<option value="recent">Recently Added</option>
							<option value="name">Name (A–Z)</option>
							<option value="favorites">Favorites First</option>
						</select>
						<ChevronDown
							size={14}
							strokeWidth={2}
							class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
							style="color: var(--label-secondary);"
						/>
					</div>
				</div>
			</div>

			<!-- Tag Filter Pills -->
			{#if availableTags.length > 0}
				<div
					class="hig-scrollbar flex items-center gap-2 overflow-x-auto pb-2.5 mb-6"
					aria-label="Filter by tag"
				>
					<button
						type="button"
						class="tag-pill {activeTag === null ? 'active' : ''}"
						onclick={() => (activeTag = null)}
					>
						All Tags
					</button>
					{#each availableTags as tag}
						<button
							type="button"
							class="tag-pill {activeTag === tag ? 'active' : ''}"
							onclick={() => (activeTag = activeTag === tag ? null : tag)}
						>
							#{tag}
						</button>
					{/each}
				</div>
			{/if}

			<!-- Loading Skeleton -->
			{#if loading}
				<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
					{#each Array(6) as _}
						<div
							class="h-[156px] rounded-[16px] animate-pulse border"
							style="background-color: var(--bg-grouped-secondary); border-color: var(--separator);"
						></div>
					{/each}
				</div>
			{:else if visibleBookmarks.length === 0}
				<!-- Empty State -->
				<div
					class="flex flex-col items-center justify-center text-center py-20 px-6 rounded-[24px] border"
					style="background-color: var(--bg-grouped-secondary); border-color: var(--separator);"
				>
					<div
						class="w-16 h-16 rounded-[18px] flex items-center justify-center mb-4"
						style="background-color: var(--fill-tertiary); color: var(--label-tertiary);"
					>
						<Link2 size={30} strokeWidth={1.7} />
					</div>
					<h2
						class="text-[20px] font-semibold tracking-[-0.01em] mb-1.5"
						style="color: var(--label-primary);"
					>
						No Websites Found
					</h2>
					<p class="text-[15px] max-w-sm mb-6" style="color: var(--label-secondary);">
						Save your favorite websites, tools, and articles to keep them organized across
						collections.
					</p>
					<button type="button" class="btn-primary-pill" onclick={handleOpenAddUrl}>
						<Plus size={16} strokeWidth={2.5} />
						<span>Add URL</span>
					</button>
				</div>
			{:else if viewMode === 'grid'}
				<!-- Grid View -->
				<section
					aria-live="polite"
					class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
				>
					{#each visibleBookmarks as bookmark (bookmark.id)}
						<BookmarkCard
							{bookmark}
							collection={bookmark.collection ? collectionsById[bookmark.collection] : undefined}
							onToggleFavorite={handleToggleFavorite}
							onEdit={handleEditBookmark}
							onCopyUrl={handleCopyUrl}
							onDelete={handleDeleteBookmark}
							onSelectTag={(t) => (activeTag = activeTag === t ? null : t)}
						/>
					{/each}
				</section>
			{:else}
				<!-- Inset Grouped List View -->
				<section aria-live="polite" class="inset-list">
					{#each visibleBookmarks as bookmark (bookmark.id)}
						<BookmarkRow
							{bookmark}
							collection={bookmark.collection ? collectionsById[bookmark.collection] : undefined}
							onToggleFavorite={handleToggleFavorite}
							onEdit={handleEditBookmark}
							onCopyUrl={handleCopyUrl}
							onDelete={handleDeleteBookmark}
							onSelectTag={(t) => (activeTag = activeTag === t ? null : t)}
						/>
					{/each}
				</section>
			{/if}
		</main>
	</div>
</div>

<!-- Modals & Command Palette -->
<UrlModal
	open={urlModalOpen}
	editing={editingBookmark}
	{collections}
	defaultCollectionId={activeFilter.type === 'collection' ? activeFilter.id : ''}
	onClose={() => (urlModalOpen = false)}
	onSave={handleSaveBookmark}
/>

<CollectionModal
	open={collectionModalOpen}
	onClose={() => (collectionModalOpen = false)}
	onCreate={handleCreateCollection}
/>

<CommandPalette
	open={commandPaletteOpen}
	{bookmarks}
	onClose={() => (commandPaletteOpen = false)}
/>
