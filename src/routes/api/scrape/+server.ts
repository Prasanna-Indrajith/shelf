import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as cheerio from 'cheerio';
import { lookup } from 'node:dns/promises';
import net from 'node:net';

function isPrivateIp(ip: string): boolean {
	if (net.isIPv4(ip)) {
		const parts = ip.split('.').map(Number);
		const [a, b] = parts;
		if (a === 0 || a === 10 || a === 127) return true;
		if (a === 169 && b === 254) return true;
		if (a === 172 && b >= 16 && b <= 31) return true;
		if (a === 192 && b === 168) return true;
		if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
		if (a >= 224) return true; // Multicast / reserved
		return false;
	}

	if (net.isIPv6(ip)) {
		const normalized = ip.toLowerCase();
		if (normalized === '::1' || normalized === '::') return true;
		if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true; // ULA
		if (normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb')) {
			return true; // Link-local
		}
		if (normalized.startsWith('::ffff:')) {
			return isPrivateIp(normalized.slice(7));
		}
		return false;
	}

	return true;
}

async function assertSafeUrl(rawUrl: string): Promise<URL> {
	let parsed: URL;
	try {
		parsed = new URL(rawUrl);
	} catch {
		throw new Error('Invalid URL format.');
	}

	if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
		throw new Error('Only http and https URLs are allowed.');
	}

	const hostname = parsed.hostname.toLowerCase();
	if (
		hostname === 'localhost' ||
		hostname.endsWith('.localhost') ||
		hostname.endsWith('.local') ||
		hostname.endsWith('.internal')
	) {
		throw new Error('Local and private network URLs are not allowed.');
	}

	if (net.isIP(hostname)) {
		if (isPrivateIp(hostname)) {
			throw new Error('Private IP addresses are not allowed.');
		}
		return parsed;
	}

	const addresses = await lookup(hostname, { all: true });
	if (!addresses.length) {
		throw new Error('Could not resolve hostname.');
	}
	for (const addr of addresses) {
		if (isPrivateIp(addr.address)) {
			throw new Error('Target resolves to a private network address.');
		}
	}

	return parsed;
}

function resolveFavicon(href: string | undefined, baseUrl: URL): string | null {
	if (!href || !href.trim()) return null;
	try {
		const resolved = new URL(href.trim(), baseUrl);
		if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
			return resolved.href;
		}
		return null;
	} catch {
		return null;
	}
}

export const POST: RequestHandler = async ({ request }) => {
	let body: { url?: string };
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Invalid JSON payload.' }, { status: 400 });
	}

	const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
	if (!rawUrl) {
		return json({ error: 'URL is required.' }, { status: 400 });
	}

	let parsedUrl: URL;
	try {
		parsedUrl = await assertSafeUrl(rawUrl);
	} catch (err) {
		const message = err instanceof Error ? err.message : 'Blocked URL.';
		return json({ error: message }, { status: 400 });
	}

	const hostname = parsedUrl.hostname.replace(/^www\./, '');
	const fallbackFavicon = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsedUrl.hostname)}&sz=64`;

	try {
		const response = await fetch(parsedUrl.href, {
			method: 'GET',
			redirect: 'follow',
			signal: AbortSignal.timeout(5000),
			headers: {
				'User-Agent':
					'Mozilla/5.0 (compatible; ShelfBot/1.0; +https://github.com/shelf-url-store)',
				Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
				'Accept-Language': 'en-US,en;q=0.9'
			}
		});

		if (!response.ok) {
			return json({
				title: hostname,
				description: '',
				favicon: fallbackFavicon
			});
		}

		// Re-check final redirected URL against SSRF
		if (response.url) {
			await assertSafeUrl(response.url);
		}

		const contentType = response.headers.get('content-type') || '';
		if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
			return json({
				title: hostname,
				description: '',
				favicon: fallbackFavicon
			});
		}

		// Cap HTML read size to 1MB to stay ultra-light
		const html = (await response.text()).slice(0, 1_000_000);
		const $ = cheerio.load(html);
		const finalUrl = response.url ? new URL(response.url) : parsedUrl;

		const ogTitle = $('meta[property="og:title"]').attr('content')?.trim();
		const twitterTitle = $('meta[name="twitter:title"]').attr('content')?.trim();
		const docTitle = $('title').first().text().trim();
		const title = (ogTitle || twitterTitle || docTitle || hostname).slice(0, 280);

		const ogDesc = $('meta[property="og:description"]').attr('content')?.trim();
		const metaDesc = $('meta[name="description"]').attr('content')?.trim();
		const twitterDesc = $('meta[name="twitter:description"]').attr('content')?.trim();
		const description = (ogDesc || metaDesc || twitterDesc || '').slice(0, 1000);

		const iconHref =
			$('link[rel="apple-touch-icon"]').attr('href') ||
			$('link[rel="icon"][sizes="32x32"]').attr('href') ||
			$('link[rel="icon"]').attr('href') ||
			$('link[rel="shortcut icon"]').attr('href');

		const favicon = resolveFavicon(iconHref, finalUrl) || fallbackFavicon;

		return json({
			title,
			description,
			favicon
		});
	} catch {
		return json({
			title: hostname,
			description: '',
			favicon: fallbackFavicon
		});
	}
};
