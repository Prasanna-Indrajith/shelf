declare module 'node:dns/promises' {
	export interface LookupAddress {
		address: string;
		family: number;
	}
	export function lookup(hostname: string, options: { all: true }): Promise<LookupAddress[]>;
}

declare module 'node:net' {
	const net: {
		isIP(input: string): number;
		isIPv4(input: string): boolean;
		isIPv6(input: string): boolean;
	};
	export default net;
}
