<script lang="ts">
	import {
		extractHostname,
		sanitizeHexColor,
		sanitizeHttpUrl,
		type BookmarkRecord,
		type CollectionRecord
	} from '$lib/pb';
	import { Copy, ExternalLink, Pencil, Star, Trash2 } from 'lucide-svelte';

	interface Props {
		bookmark: BookmarkRecord;
		collection?: CollectionRecord;
		onToggleFavorite: (bookmark: BookmarkRecord) => void;
		onEdit: (bookmark: BookmarkRecord) => void;
		onCopyUrl: (bookmark: BookmarkRecord) => void;
		onDelete: (bookmark: BookmarkRecord) => void;
		onSelectTag: (tag: string) => void;
	}

	let {
		bookmark,
		collection,
		onToggleFavorite,
		onEdit,
		onCopyUrl,
		onDelete,
		onSelectTag
	}: Props = $props();

	let imgError = $state(false);
	const safeUrl = $derived(sanitizeHttpUrl(bookmark.url) || '#');
	const safeColor = $derived(sanitizeHexColor(collection?.color));
	const hostname = $derived(extractHostname(bookmark.url));
	const initial = $derived((bookmark.title || hostname || '?').charAt(0).toUpperCase());
</script>

<div class="inset-list-row group flex items-center justify-between gap-3">
	<!-- Left: Favicon + Title + Description -->
	<a
		href={safeUrl}
		target="_blank"
		rel="noopener noreferrer"
		class="flex items-center gap-3 min-w-0 flex-1 group/link"
	>
		<div
			class="w-9 h-9 rounded-[9px] flex items-center justify-center shrink-0 overflow-hidden border"
			style="background-color: var(--fill-tertiary); border-color: var(--separator);"
		>
			{#if bookmark.favicon && !imgError}
				<img
					src={bookmark.favicon}
					alt=""
					width="20"
					height="20"
					class="w-5 h-5 object-contain"
					loading="lazy"
					onerror={() => (imgError = true)}
				/>
			{:else}
				<span class="text-[14px] font-semibold" style="color: var(--label-secondary);">
					{initial}
				</span>
			{/if}
		</div>

		<div class="min-w-0 flex-1">
			<div class="flex items-center gap-1.5 min-w-0">
				<span
					class="text-[15px] font-semibold truncate group-hover/link:text-[var(--accent)] transition-colors"
					style="color: var(--label-primary);"
				>
					{bookmark.title}
				</span>
				{#if bookmark.is_favorite}
					<Star
						size={12}
						strokeWidth={2}
						fill="var(--orange)"
						class="shrink-0"
						style="color: var(--orange);"
					/>
				{/if}
			</div>

			{#if bookmark.description}
				<p class="text-[13px] truncate mt-0.5" style="color: var(--label-secondary);">
					{bookmark.description}
				</p>
			{/if}
		</div>
	</a>

	<!-- Right: Domain + Collection Pill + Always-Visible Actions -->
	<div class="flex items-center gap-3 shrink-0">
		<a
			href={safeUrl}
			target="_blank"
			rel="noopener noreferrer"
			class="hidden md:inline-flex items-center gap-1 text-[12px] font-mono-hig transition-colors hover:text-[var(--accent)]"
			style="color: var(--label-tertiary);"
		>
			{hostname}
			<ExternalLink size={11} class="opacity-60" />
		</a>

		{#if collection}
			<span
				class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium"
				style="background-color: color-mix(in srgb, {safeColor} 14%, transparent); color: {safeColor};"
			>
				<span
					class="w-1.5 h-1.5 rounded-full"
					style="background-color: {safeColor};"
				></span>
				{collection.name}
			</span>
		{/if}

		{#if !collection && bookmark.tags.length > 0}
			<div class="hidden lg:flex items-center gap-1">
				{#each bookmark.tags.slice(0, 2) as tag}
					<button
						type="button"
						class="px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors hover:bg-[var(--fill-primary)]"
						style="background-color: var(--fill-tertiary); color: var(--label-secondary);"
						onclick={() => onSelectTag(tag)}
					>
						#{tag}
					</button>
				{/each}
			</div>
		{/if}

		<div class="flex items-center gap-0.5 shrink-0">
			<button
				type="button"
				class="p-2 rounded-[9px] transition-colors hover:bg-[var(--fill-secondary)]"
				aria-label={bookmark.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
				aria-pressed={bookmark.is_favorite}
				onclick={() => onToggleFavorite(bookmark)}
			>
				<Star
					size={15}
					strokeWidth={2}
					fill={bookmark.is_favorite ? 'var(--orange)' : 'none'}
					style="color: {bookmark.is_favorite ? 'var(--orange)' : 'var(--label-tertiary)'};"
				/>
			</button>
			<button
				type="button"
				class="p-2 rounded-[9px] transition-colors hover:bg-[var(--fill-secondary)]"
				style="color: var(--label-secondary);"
				aria-label="Copy URL"
				title="Copy URL"
				onclick={() => onCopyUrl(bookmark)}
			>
				<Copy size={14} strokeWidth={2} />
			</button>
			<button
				type="button"
				class="p-2 rounded-[9px] transition-colors hover:bg-[var(--fill-secondary)]"
				style="color: var(--label-secondary);"
				aria-label="Edit bookmark"
				title="Edit"
				onclick={() => onEdit(bookmark)}
			>
				<Pencil size={14} strokeWidth={2} />
			</button>
			<button
				type="button"
				class="p-2 rounded-[9px] transition-colors hover:bg-[color-mix(in_srgb,var(--red)_14%,transparent)]"
				style="color: var(--label-secondary);"
				aria-label="Delete bookmark"
				title="Delete"
				onclick={() => onDelete(bookmark)}
			>
				<Trash2 size={14} strokeWidth={2} />
			</button>
		</div>
	</div>
</div>
