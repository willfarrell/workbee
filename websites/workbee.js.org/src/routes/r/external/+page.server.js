import { error } from "@sveltejs/kit";

const hostnamePattern = /^[a-z\d._-]+$/;
const localPathPattern = /^\/(?![/\\])/;

const parse = (value, base) => {
	try {
		return new URL(value, base);
	} catch {
		return undefined;
	}
};

const localPath = (value, origin) => {
	if (typeof value !== "string" || !localPathPattern.test(value)) return "/";
	const local = parse(value, origin);
	if (local?.origin !== origin) return "/";
	return local.pathname + local.search + local.hash;
};

export const load = ({ url, setHeaders }) => {
	const destination = parse(url.searchParams.get("url") ?? "");
	if (
		destination?.protocol !== "https:" ||
		destination.username ||
		destination.password ||
		!hostnamePattern.test(destination.hostname)
	) {
		error(400, "Invalid link");
	}
	setHeaders({
		"Connection-Allowlist": `(response-origin "${destination.origin}/*"); redirects=allow`,
		"X-Robots-Tag": "noindex",
	});
	return {
		href: destination.href,
		host: destination.host,
		from: localPath(url.searchParams.get("from"), url.origin),
	};
};
