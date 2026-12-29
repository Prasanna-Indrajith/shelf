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

<article class="link-card group flex flex-col justify-between gap-3 h-full">
	<!-- Top: Favicon + Title + Favorite Star -->
	<div class="flex items-start justify-between gap-3">
		<a
			href={safeUrl}
			target="_blank"
			rel="noopener noreferrer"
			class="flex items-start gap-3 min-w-0 flex-1 group/link"
		>
			<!-- Concentric inner badge (outer 16px - 16px padding -> min 10px) -->
			<div
				class="w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 overflow-hidden border"
				style="background-color: var(--fill-tertiary); border-color: var(--separator);"
			>
				{#if bookmark.favicon && !imgError}
					<img
						src={bookmark.favicon}
						alt=""
						width="22"
						height="22"
						class="w-5 h-5 object-contain"
						loading="lazy"
						onerror={() => (imgError = true)}
					/>
				{:else}
					<span class="text-[15px] font-semibold" style="color: var(--label-secondary);">
						{initial}
					</span>
				{/if}
			</div>

			<div class="min-w-0 flex-1">
				<h3
					class="text-[15px] font-semibold leading-[1.3] tracking-[-0.01em] truncate group-hover/link:text-[var(--accent)] transition-colors"
					style="color: var(--label-primary);"
				>
					{bookmark.title}
				</h3>
				<p
					class="text-[12px] font-mono-hig truncate mt-0.5 flex items-center gap-1"
					style="color: var(--label-secondary);"
				>
					<span class="truncate">{hostname}</span>
					<ExternalLink
						size={11}
						class="shrink-0 opacity-0 group-hover/link:opacity-75 transition-opacity"
					/>
				</p>
			</div>
		</a>

		<button
			type="button"
			class="p-1.5 rounded-[8px] shrink-0 transition-colors hover:bg-[var(--fill-secondary)]"
			aria-label={bookmark.is_favorite ? 'Remove from favorites' : 'Add to favorites'}
			aria-pressed={bookmark.is_favorite}
			onclick={() => onToggleFavorite(bookmark)}
		>
			<Star
				size={16}
				strokeWidth={2}
				fill={bookmark.is_favorite ? 'var(--orange)' : 'none'}
				style="color: {bookmark.is_favorite ? 'var(--orange)' : 'var(--label-tertiary)'};"
			/>
		</button>
	</div>

	<!-- Middle: 2-line Description Clamp -->
	{#if bookmark.description}
		<p
			class="text-[13px] leading-[1.45] line-clamp-2"
			style="color: var(--label-secondary);"
		>
			{bookmark.description}
		</p>
	{:else}
		<div class="flex-1"></div>
	{/if}

	<!-- Bottom: Collection/Tags + Hover Action Bar -->
	<div class="flex items-center justify-between gap-2 pt-2 border-t" style="border-color: var(--separator);">
		<div class="flex items-center gap-1.5 min-w-0 overflow-hidden">
			{#if collection}
				<span
					class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium truncate max-w-[120px]"
					style="background-color: color-mix(in srgb, {safeColor} 14%, transparent); color: {safeColor};"
				>
					<span
						class="w-1.5 h-1.5 rounded-full shrink-0"
						style="background-color: {safeColor};"
					></span>
					<span class="truncate">{collection.name}</span>
				</span>
			{/if}

			{#each bookmark.tags.slice(0, 2) as tag}
				<button
					type="button"
					class="px-2 py-0.5 rounded-full text-[11px] font-medium truncate max-w-[90px] transition-colors hover:bg-[var(--fill-primary)]"
					style="background-color: var(--fill-tertiary); color: var(--label-secondary);"
					onclick={() => onSelectTag(tag)}
				>
					#{tag}
				</button>
			{/each}
		</div>

		<!-- Action Buttons (Always visible) -->
		<div class="flex items-center gap-0.5 shrink-0">
			<button
				type="button"
				class="p-1.5 rounded-[8px] transition-colors hover:bg-[var(--fill-secondary)]"
				style="color: var(--label-secondary);"
				aria-label="Copy URL"
				title="Copy URL"
				onclick={() => onCopyUrl(bookmark)}
			>
				<Copy size={14} strokeWidth={2} />
			</button>
			<button
				type="button"
				class="p-1.5 rounded-[8px] transition-colors hover:bg-[var(--fill-secondary)]"
				style="color: var(--label-secondary);"
				aria-label="Edit bookmark"
				title="Edit"
				onclick={() => onEdit(bookmark)}
			>
				<Pencil size={14} strokeWidth={2} />
			</button>
			<button
				type="button"
				class="p-1.5 rounded-[8px] transition-colors hover:bg-[color-mix(in_srgb,var(--red)_14%,transparent)]"
				style="color: var(--red);"
				aria-label="Delete bookmark"
				title="Delete"
				onclick={() => onDelete(bookmark)}
			>
				<Trash2 size={14} strokeWidth={2} />
			</button>
		</div>
	</div>
</article>
