import { browser } from '$app/environment';

export type ThemePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'shelf-theme';

class ThemeStore {
	preference = $state<ThemePreference>('system');
	systemDark = $state(false);

	resolved = $derived<'light' | 'dark'>(
		this.preference === 'system' ? (this.systemDark ? 'dark' : 'light') : this.preference
	);

	constructor() {
		if (browser) {
			const media = window.matchMedia('(prefers-color-scheme: dark)');
			this.systemDark = media.matches;

			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved === 'light' || saved === 'dark' || saved === 'system') {
				this.preference = saved;
			}

			this.applyToDom();

			media.addEventListener('change', (e) => {
				this.systemDark = e.matches;
				if (this.preference === 'system') {
					this.applyToDom();
				}
			});
		}
	}

	private applyToDom() {
		if (!browser) return;
		const root = document.documentElement;
		if (this.preference === 'system') {
			root.removeAttribute('data-theme');
		} else {
			root.setAttribute('data-theme', this.preference);
		}
	}

	set(next: ThemePreference) {
		this.preference = next;
		if (browser) {
			if (next === 'system') {
				localStorage.removeItem(STORAGE_KEY);
			} else {
				localStorage.setItem(STORAGE_KEY, next);
			}
		}
		this.applyToDom();
	}

	toggle() {
		const next: ThemePreference = this.resolved === 'dark' ? 'light' : 'dark';
		this.set(next);
	}
}

export const themeStore = new ThemeStore();
