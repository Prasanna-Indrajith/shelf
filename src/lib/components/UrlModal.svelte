<script lang="ts">
	import type { BookmarkInput, BookmarkRecord, CollectionRecord } from '$lib/pb';
	import { Globe, Loader2, RefreshCw } from 'lucide-svelte';

	interface Props {
		open: boolean;
		editing?: BookmarkRecord | null;
		collections: CollectionRecord[];
		defaultCollectionId?: string;
		onClose: () => void;
		onSave: (data: BookmarkInput, editingId?: string) => Promise<void>;
	}

	let {
		open,
		editing = null,
		collections,
		defaultCollectionId = '',
		onClose,
		onSave
	}: Props = $props();

	let url = $state('');
	let title = $state('');
	let description = $state('');
	let favicon = $state('');
	let collection = $state('');
	let tagsInput = $state('');
	let isFavorite = $state(false);

	let scraping = $state(false);
	let saving = $state(false);
	let errorMsg = $state('');
	let lastScrapedUrl = $state('');

	let urlInputEl = $state<HTMLInputElement | null>(null);

	$effect(() => {
		if (open) {
			errorMsg = '';
			scraping = false;
			saving = false;
			if (editing) {
				url = editing.url;
				title = editing.title;
				description = editing.description || '';
				favicon = editing.favicon || '';
				collection = editing.collection || '';
				tagsInput = (editing.tags || []).join(', ');
				isFavorite = Boolean(editing.is_favorite);
				lastScrapedUrl = editing.url;
			} else {
				url = '';
				title = '';
				description = '';
				favicon = '';
				collection = defaultCollectionId;
				tagsInput = '';
				isFavorite = false;
				lastScrapedUrl = '';
			}
			queueMicrotask(() => urlInputEl?.focus());
		}
	});

	function normalizeUrl(raw: string): string {
		const trimmed = raw.trim();
		if (!trimmed) return '';
		if (/^https?:\/\//i.test(trimmed)) return trimmed;
		return `https://${trimmed}`;
	}

	async function scrapeMetadata(targetUrl: string, force = false) {
		const normalized = normalizeUrl(targetUrl);
		if (!normalized) return;

		try {
			new URL(normalized);
		} catch {
			return;
		}

		if (!force && normalized === lastScrapedUrl) return;
		lastScrapedUrl = normalized;
		scraping = true;

		try {
			const res = await fetch('/api/scrape', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ url: normalized })
			});

			if (!res.ok) return;
			const data = (await res.json()) as {
				title?: string;
				description?: string;
				favicon?: string;
			};

			if ((force || !title.trim()) && data.title) {
				title = data.title;
			}
			if ((force || !description.trim()) && data.description) {
				description = data.description;
			}
			if ((force || !favicon.trim()) && data.favicon) {
				favicon = data.favicon;
			}
		} catch {
			// Silent fallback: user can still enter metadata manually
		} finally {
			scraping = false;
		}
	}

	function handleUrlPaste(e: ClipboardEvent) {
		const pasted = e.clipboardData?.getData('text')?.trim();
		if (pasted) {
			// Let the input update first, then auto-scrape
			setTimeout(() => {
				void scrapeMetadata(pasted, false);
			}, 30);
		}
	}

	function handleUrlBlur() {
		if (url.trim() && !editing) {
			void scrapeMetadata(url, false);
		}
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		errorMsg = '';

		const normalized = normalizeUrl(url);
		if (!normalized) {
			errorMsg = 'Please enter a valid website URL.';
			return;
		}

		try {
			new URL(normalized);
		} catch {
			errorMsg = 'URL format is invalid. Example: https://developer.apple.com';
			return;
		}

		const finalTitle = title.trim() || new URL(normalized).hostname.replace(/^www\./, '');
		const tags = tagsInput
			.split(',')
			.map((t) => t.trim().toLowerCase())
			.filter(Boolean);

		saving = true;
		try {
			await onSave(
				{
					url: normalized,
					title: finalTitle,
					description: description.trim(),
					favicon:
						favicon.trim() ||
						`https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(normalized).hostname)}&sz=64`,
					collection,
					tags,
					is_favorite: isFavorite
				},
				editing?.id
			);
			onClose();
		} catch (err) {
			errorMsg = err instanceof Error ? err.message : 'Failed to save bookmark.';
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
			role="dialog"
			aria-modal="true"
			aria-labelledby="url-modal-title"
			tabindex="-1"
		>
			<!-- Sheet Header -->
			<div
				class="flex items-center justify-center px-3 pt-2.5 pb-3 border-b"
				style="border-color: var(--separator);"
			>
				<h2
					id="url-modal-title"
					class="text-[17px] font-semibold tracking-[-0.01em]"
					style="color: var(--label-primary);"
				>
					{editing ? 'Edit Website' : 'Add Website'}
				</h2>
			</div>

			<!-- Form Body -->
			<form id="url-modal-form" class="p-3 space-y-4" onsubmit={handleSubmit} novalidate>
				{#if errorMsg}
					<div
						class="px-3 py-2.5 rounded-[12px] text-[13px] font-medium"
						style="background-color: color-mix(in srgb, var(--red) 14%, transparent); color: var(--red);"
					>
						{errorMsg}
					</div>
				{/if}

				<!-- URL Field + Auto-Scrape Status -->
				<div>
					<div class="flex items-center justify-between mb-1.5">
						<label
							for="bookmark-url"
							class="block text-[13px] font-medium"
							style="color: var(--label-secondary);"
						>
							URL
						</label>
						{#if scraping}
							<span
								class="inline-flex items-center gap-1.5 text-[12px] font-medium"
								style="color: var(--accent);"
							>
								<Loader2 size={12} class="animate-spin" />
								Fetching metadata...
							</span>
						{:else if url.trim()}
							<button
								type="button"
								class="inline-flex items-center gap-1 text-[12px] font-medium transition-opacity hover:opacity-80"
								style="color: var(--accent);"
								onclick={() => void scrapeMetadata(url, true)}
							>
								<RefreshCw size={11} />
								Auto-fill metadata
							</button>
						{/if}
					</div>

					<div class="relative flex items-center gap-2">
						<div
							class="w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 overflow-hidden border"
							style="background-color: var(--fill-tertiary); border-color: var(--separator);"
						>
							{#if favicon}
								<img src={favicon} alt="" class="w-5 h-5 object-contain" />
							{:else}
								<Globe size={16} style="color: var(--label-tertiary);" />
							{/if}
						</div>
						<input
							bind:this={urlInputEl}
							id="bookmark-url"
							type="url"
							bind:value={url}
							onpaste={handleUrlPaste}
							onblur={handleUrlBlur}
							class="hig-input font-mono-hig text-[14px]"
							placeholder="https://developer.apple.com"
							required
						/>
					</div>
				</div>

				<!-- Title -->
				<div>
					<label
						for="bookmark-title"
						class="block text-[13px] font-medium mb-1.5"
						style="color: var(--label-secondary);"
					>
						Title
					</label>
					<input
						id="bookmark-title"
						type="text"
						bind:value={title}
						class="hig-input"
						placeholder="Apple Human Interface Guidelines"
						required
					/>
				</div>

				<!-- Description -->
				<div>
					<label
						for="bookmark-description"
						class="block text-[13px] font-medium mb-1.5"
						style="color: var(--label-secondary);"
					>
						Description
					</label>
					<textarea
						id="bookmark-description"
						rows="2"
						bind:value={description}
						class="hig-input resize-none"
						placeholder="Concise summary of what makes this site useful..."
					></textarea>
				</div>

				<!-- Collection + Tags -->
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
					<div>
						<label
							for="bookmark-collection"
							class="block text-[13px] font-medium mb-1.5"
							style="color: var(--label-secondary);"
						>
							Collection
						</label>
						<select id="bookmark-collection" bind:value={collection} class="hig-input cursor-pointer">
							<option value="">Uncategorized</option>
							{#each collections as col (col.id)}
								<option value={col.id}>{col.name}</option>
							{/each}
						</select>
					</div>

					<div>
						<label
							for="bookmark-tags"
							class="block text-[13px] font-medium mb-1.5"
							style="color: var(--label-secondary);"
						>
							Tags (comma-separated)
						</label>
						<input
							id="bookmark-tags"
							type="text"
							bind:value={tagsInput}
							class="hig-input"
							placeholder="design, ui, docs"
						/>
					</div>
				</div>

				<!-- Favorite Switch -->
				<div
					class="rounded-[12px] overflow-hidden border"
					style="background-color: var(--fill-tertiary); border-color: var(--separator);"
				>
					<div class="flex items-center justify-between px-3.5 py-2.5">
						<div>
							<p class="text-[15px] font-medium" style="color: var(--label-primary);">Favorite</p>
							<p class="text-[12px]" style="color: var(--label-secondary);">
								Pin to your Favorites view
							</p>
						</div>
						<button
							type="button"
							class="hig-switch"
							role="switch"
							aria-checked={isFavorite}
							aria-label="Toggle favorite"
							onclick={() => (isFavorite = !isFavorite)}
						>
							<span class="hig-switch-thumb"></span>
						</button>
					</div>
				</div>

				<!-- Footer Actions -->
				<div class="flex items-center justify-end gap-2 pt-1">
					<button
						type="button"
						class="px-4 py-2 rounded-[12px] text-[14px] font-medium transition-colors hover:bg-[var(--fill-primary)]"
						style="background-color: var(--fill-secondary); color: var(--label-primary);"
						onclick={onClose}
					>
						Cancel
					</button>
					<button
						type="submit"
						disabled={saving}
						class="px-5 py-2 rounded-[12px] text-[14px] font-semibold text-white transition-colors disabled:opacity-50"
						style="background-color: var(--accent);"
					>
						{saving ? 'Saving...' : editing ? 'Save Changes' : 'Save Website'}
					</button>
				</div>
			</form>
		</div>
	</div>
{/if}
