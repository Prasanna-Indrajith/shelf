export type ToastKind = 'info' | 'success' | 'danger';

export interface ToastItem {
	id: number;
	message: string;
	kind: ToastKind;
	undoLabel?: string;
	onUndo?: () => void;
	onExpire?: () => void | Promise<void>;
	durationMs: number;
}

class ToastStore {
	current = $state<ToastItem | null>(null);
	private nextId = 1;
	private timer: ReturnType<typeof setTimeout> | null = null;

	show(options: {
		message: string;
		kind?: ToastKind;
		durationMs?: number;
		undoLabel?: string;
		onUndo?: () => void;
		onExpire?: () => void | Promise<void>;
	}) {
		// Flush any pending expiration action from the previous toast immediately
		if (this.current?.onExpire) {
			const prevExpire = this.current.onExpire;
			this.current = null;
			if (this.timer) {
				clearTimeout(this.timer);
				this.timer = null;
			}
			void prevExpire();
		} else if (this.timer) {
			clearTimeout(this.timer);
			this.timer = null;
		}

		const id = this.nextId++;
		const durationMs = options.durationMs ?? (options.onUndo ? 5000 : 2800);

		const item: ToastItem = {
			id,
			message: options.message,
			kind: options.kind ?? 'info',
			undoLabel: options.undoLabel,
			onUndo: options.onUndo,
			onExpire: options.onExpire,
			durationMs
		};

		this.current = item;
		this.timer = setTimeout(() => {
			if (this.current?.id === id) {
				const expireFn = this.current.onExpire;
				this.current = null;
				this.timer = null;
				if (expireFn) {
					void expireFn();
				}
			}
		}, durationMs);
	}

	undo() {
		if (!this.current) return;
		const undoFn = this.current.onUndo;
		if (this.timer) {
			clearTimeout(this.timer);
			this.timer = null;
		}
		this.current = null;
		if (undoFn) {
			undoFn();
		}
	}

	dismiss() {
		if (!this.current) return;
		const expireFn = this.current.onExpire;
		if (this.timer) {
			clearTimeout(this.timer);
			this.timer = null;
		}
		this.current = null;
		if (expireFn) {
			void expireFn();
		}
	}
}

export const toastStore = new ToastStore();
