/// <reference path="../pb_data/types.d.ts" />

/**
 * PocketBase v0.23+ migration for Shelf (Self-Hosted URL Store)
 * Creates `collections` and `bookmarks` tables with single-user self-hosted rules.
 */
migrate(
	(app) => {
		const collections = new Collection({
			id: 'shelf_collections_001',
			name: 'collections',
			type: 'base',
			listRule: '',
			viewRule: '',
			createRule: '',
			updateRule: '',
			deleteRule: '',
			fields: [
				{
					name: 'name',
					type: 'text',
					required: true,
					min: 1,
					max: 120
				},
				{
					name: 'icon',
					type: 'text',
					required: false,
					max: 64
				},
				{
					name: 'color',
					type: 'text',
					required: false,
					max: 32
				},
				{
					name: 'created',
					type: 'autodate',
					onCreate: true,
					onUpdate: false
				},
				{
					name: 'updated',
					type: 'autodate',
					onCreate: true,
					onUpdate: true
				}
			]
		});

		app.save(collections);

		const bookmarks = new Collection({
			id: 'shelf_bookmarks_001',
			name: 'bookmarks',
			type: 'base',
			listRule: '',
			viewRule: '',
			createRule: '',
			updateRule: '',
			deleteRule: '',
			fields: [
				{
					name: 'url',
					type: 'url',
					required: true
				},
				{
					name: 'title',
					type: 'text',
					required: true,
					min: 1,
					max: 300
				},
				{
					name: 'description',
					type: 'text',
					required: false,
					max: 2000
				},
				{
					name: 'favicon',
					type: 'url',
					required: false
				},
				{
					name: 'collection',
					type: 'relation',
					required: false,
					collectionId: collections.id,
					cascadeDelete: false,
					maxSelect: 1
				},
				{
					name: 'tags',
					type: 'json',
					required: false
				},
				{
					name: 'is_favorite',
					type: 'bool',
					required: false
				},
				{
					name: 'created',
					type: 'autodate',
					onCreate: true,
					onUpdate: false
				},
				{
					name: 'updated',
					type: 'autodate',
					onCreate: true,
					onUpdate: true
				}
			]
		});

		app.save(bookmarks);
	},
	(app) => {
		try {
			const bookmarks = app.findCollectionByNameOrId('bookmarks');
			app.delete(bookmarks);
		} catch (_) {}

		try {
			const collections = app.findCollectionByNameOrId('collections');
			app.delete(collections);
		} catch (_) {}
	}
);
