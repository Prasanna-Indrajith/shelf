import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as cheerio from 'cheerio';
import { lookup } from 'node:dns/promises';
import net from 'node:net';

const MAX_REDIRECTS = 3;
const MAX_BODY_BYTES = 1_000_000; // 1 MB hard cap
const FETCH_TIMEOUT_MS = 5_000;

// Simple sliding-window per-IP rate limiter
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 15;
const rateLimitMap = new Map<string, number[]>();

function isRateLimited(clientKey: string): boolean {
	const now = Date.now();
	const cutoff = now - RATE_LIMIT_WINDOW_MS;
	const recent = (rateLimitMap.get(clientKey) || []).filter((ts) => ts > cutoff);
	if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
		rateLimitMap.set(clientKey, recent);
		return true;
	}
	recent.push(now);
	rateLimitMap.set(clientKey, recent);

	// Prevent unbounded map growth
	if (rateLimitMap.size > 1000) {
		for (const [key, timestamps] of rateLimitMap.entries()) {
			if (!timestamps.some((ts) => ts > cutoff)) {
				rateLimitMap.delete(key);
			}
		}
	}
	return false;
}

function isPrivateIp(ip: string): boolean {
	if (net.isIPv4(ip)) {
		const parts = ip.split('.').map(Number);
		const [a, b] = parts;
		if (a === 0 || a === 10 || a === 127) return true;
		if (a === 169 && b === 254) return true;
		if (a === 172 && b >= 16 && b <= 31) return true;
		if (a === 192 && b === 168) return true;
		if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT / Tailscale
		if (a >= 224) return true; // Multicast / reserved
		return false;
	}

	if (net.isIPv6(ip)) {
		const normalized = ip.toLowerCase();
		if (normalized === '::1' || normalized === '::') return true;
		if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true; // ULA
		if (
			normalized.startsWith('fe8') ||
			normalized.startsWith('fe9') ||
			normalized.startsWith('fea') ||
			normalized.startsWith('feb')
		) {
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

	const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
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

async function safeFetchWithRedirects(startUrl: URL): Promise<{ response: Response; finalUrl: URL }> {
	let currentUrl = startUrl;

	for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
		const response = await fetch(currentUrl.href, {
			method: 'GET',
			redirect: 'manual',
			signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
			headers: {
				'User-Agent':
					'Mozilla/5.0 (compatible; ShelfBot/1.0; +https://github.com/shelf-url-store)',
				Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
				'Accept-Language': 'en-US,en;q=0.9'
			}
		});

		if (response.status >= 300 && response.status < 400) {
			const location = response.headers.get('location');
			await response.body?.cancel();
			if (!location || hop === MAX_REDIRECTS) {
				throw new Error('Too many redirects.');
			}
			const nextHref = new URL(location, currentUrl).href;
			currentUrl = await assertSafeUrl(nextHref);
			continue;
		}

		return { response, finalUrl: currentUrl };
	}

	throw new Error('Too many redirects.');
}

async function readBodyCapped(response: Response, maxBytes: number): Promise<string> {
	if (!response.body) return '';
	const reader = response.body.getReader();
	const decoder = new TextDecoder('utf-8', { fatal: false });
	let totalBytes = 0;
	let result = '';

	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done || !value) break;
			totalBytes += value.byteLength;
			if (totalBytes > maxBytes) {
				const overflow = totalBytes - maxBytes;
				const slice = value.subarray(0, Math.max(0, value.byteLength - overflow));
				result += decoder.decode(slice, { stream: false });
				await reader.cancel();
				break;
			}
			result += decoder.decode(value, { stream: true });
		}
	} finally {
		reader.releaseLock();
	}

	return result;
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

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const clientIp = getClientAddress();
	if (isRateLimited(clientIp)) {
		return json({ error: 'Too many requests. Please slow down.' }, { status: 429 });
	}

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
		const { response, finalUrl } = await safeFetchWithRedirects(parsedUrl);

		if (!response.ok) {
			await response.body?.cancel();
			return json({
				title: hostname,
				description: '',
				favicon: fallbackFavicon
			});
		}

		const contentType = response.headers.get('content-type') || '';
		if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
			await response.body?.cancel();
			return json({
				title: hostname,
				description: '',
				favicon: fallbackFavicon
			});
		}

		// Stream-read HTML with hard 1MB byte cap to prevent memory DoS
		const html = await readBodyCapped(response, MAX_BODY_BYTES);
		const $ = cheerio.load(html);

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
