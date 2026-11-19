import PocketBase, { type RecordModel } from 'pocketbase';
import { env } from '$env/dynamic/public';

export interface CollectionRecord extends RecordModel {
	name: string;
	icon: string;
	color: string;
}

export interface BookmarkRecord extends RecordModel {
	url: string;
	title: string;
	description: string;
	favicon: string;
	collection: string;
	tags: string[];
	is_favorite: boolean;
}

export interface BookmarkInput {
	url: string;
	title: string;
	description?: string;
	favicon?: string;
	collection?: string;
	tags?: string[];
	is_favorite?: boolean;
}

export interface CollectionInput {
	name: string;
	icon?: string;
	color?: string;
}

export interface ShelfExportPayload {
	version: number;
	exportedAt: string;
	collections: Array<{
		id: string;
		name: string;
		icon: string;
		color: string;
	}>;
	bookmarks: Array<{
		url: string;
		title: string;
		description: string;
		favicon: string;
		collection: string;
		tags: string[];
		is_favorite: boolean;
	}>;
}

const pbUrl = env.PUBLIC_PB_URL || 'http://127.0.0.1:8090';

export const pb = new PocketBase(pbUrl);
pb.autoCancellation(false);

export function normalizeTags(tags: unknown): string[] {
	if (!Array.isArray(tags)) return [];
	return tags
		.map((t) => String(t).trim().toLowerCase())
		.filter((t, idx, arr) => t.length > 0 && arr.indexOf(t) === idx);
}

export function extractHostname(rawUrl: string): string {
	try {
		return new URL(rawUrl).hostname.replace(/^www\./, '');
	} catch {
		return rawUrl;
	}
}

export async function listCollections(): Promise<CollectionRecord[]> {
	return await pb.collection('collections').getFullList<CollectionRecord>({
		sort: 'name'
	});
}

export async function createCollection(data: CollectionInput): Promise<CollectionRecord> {
	return await pb.collection('collections').create<CollectionRecord>({
		name: data.name.trim(),
		icon: data.icon || 'folder',
		color: data.color || '#007aff'
	});
}

export async function updateCollection(
	id: string,
	data: Partial<CollectionInput>
): Promise<CollectionRecord> {
	return await pb.collection('collections').update<CollectionRecord>(id, data);
}

export async function deleteCollection(id: string): Promise<boolean> {
	return await pb.collection('collections').delete(id);
}

export async function listBookmarks(): Promise<BookmarkRecord[]> {
	const records = await pb.collection('bookmarks').getFullList<BookmarkRecord>({
		sort: '-created'
	});
	return records.map((r) => ({
		...r,
		tags: normalizeTags(r.tags),
		description: r.description || '',
		favicon: r.favicon || '',
		collection: r.collection || '',
		is_favorite: Boolean(r.is_favorite)
	}));
}

export async function createBookmark(data: BookmarkInput): Promise<BookmarkRecord> {
	const record = await pb.collection('bookmarks').create<BookmarkRecord>({
		url: data.url.trim(),
		title: data.title.trim(),
		description: (data.description || '').trim(),
		favicon: (data.favicon || '').trim(),
		collection: data.collection || '',
		tags: normalizeTags(data.tags),
		is_favorite: Boolean(data.is_favorite)
	});
	return {
		...record,
		tags: normalizeTags(record.tags)
	};
}

export async function updateBookmark(
	id: string,
	data: Partial<BookmarkInput>
): Promise<BookmarkRecord> {
	const payload: Record<string, unknown> = {};
	if (data.url !== undefined) payload.url = data.url.trim();
	if (data.title !== undefined) payload.title = data.title.trim();
	if (data.description !== undefined) payload.description = data.description.trim();
	if (data.favicon !== undefined) payload.favicon = data.favicon.trim();
	if (data.collection !== undefined) payload.collection = data.collection;
	if (data.tags !== undefined) payload.tags = normalizeTags(data.tags);
	if (data.is_favorite !== undefined) payload.is_favorite = Boolean(data.is_favorite);

	const record = await pb.collection('bookmarks').update<BookmarkRecord>(id, payload);
	return {
		...record,
		tags: normalizeTags(record.tags)
	};
}

export async function deleteBookmark(id: string): Promise<boolean> {
	return await pb.collection('bookmarks').delete(id);
}
