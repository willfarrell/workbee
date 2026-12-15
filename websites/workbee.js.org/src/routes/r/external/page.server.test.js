import { deepEqual, equal, throws } from "node:assert/strict";
import { describe, test } from "node:test";
import { load } from "./+page.server.js";

const notice = (params) => {
	const headers = {};
	const url = new URL("https://localhost/r/external");
	for (const [key, value] of Object.entries(params)) {
		url.searchParams.set(key, value);
	}
	const data = load({
		url,
		setHeaders: (values) => Object.assign(headers, values),
	});
	return { data, headers };
};

const withCredentials = (username, password) =>
	Object.assign(new URL("https://example.org/"), { username, password }).href;

describe("external link notice load", () => {
	test("allows the destination origin and returns the link", () => {
		const { data, headers } = notice({
			url: "https://example.org/a?b=1",
			from: "/demo/link",
		});
		deepEqual(headers, {
			"Connection-Allowlist":
				'(response-origin "https://example.org/*"); redirects=allow',
			"X-Robots-Tag": "noindex",
		});
		deepEqual(data, {
			href: "https://example.org/a?b=1",
			host: "example.org",
			from: "/demo/link",
		});
	});

	test("keeps a port in the origin and the host", () => {
		const { data, headers } = notice({ url: "https://example.org:8443/a" });
		equal(
			headers["Connection-Allowlist"],
			'(response-origin "https://example.org:8443/*"); redirects=allow',
		);
		equal(data.host, "example.org:8443");
	});

	test("keeps & and ? in the destination", () => {
		const href = "https://example.org/a?b=1&c=2?d#e";
		equal(notice({ url: href }).data.href, href);
	});

	for (const [name, url] of [
		["an http: url", "http://example.org/"],
		["a username", withCredentials("user", "")],
		["a username and password", withCredentials("user", "word")],
		["a password", withCredentials("", "word")],
		["garbage", "not a url"],
		["a relative path", "/demo/link"],
		["a javascript: url", "javascript:alert(1)"],
		["an empty url", ""],
		["a quote in the host", 'https://exa"mple.org/'],
		["a wildcard host", "https://*.example.org/"],
		["an IPv6 host", "https://[::1]/"],
	]) {
		test(`400s ${name}`, () => {
			const headers = {};
			throws(
				() => notice({ url }),
				(e) => e.status === 400,
			);
			deepEqual(headers, {});
		});
	}

	test("400s a missing url and sets no headers", () => {
		const headers = {};
		throws(
			() =>
				load({
					url: new URL("https://localhost/r/external"),
					setHeaders: (values) => Object.assign(headers, values),
				}),
			(e) => e.status === 400,
		);
		deepEqual(headers, {});
	});

	test("keeps a local from path with its query string", () => {
		equal(
			notice({ url: "https://example.org/", from: "/search?q=a&b=c" }).data
				.from,
			"/search?q=a&b=c",
		);
	});

	for (const [name, from] of [
		["a protocol-relative url", "//example.com/"],
		["a backslash url", "/\\example.com/"],
		["a tab before the second slash", "/\t/example.com/"],
		["an absolute url", "https://example.com/"],
		["a relative path", "demo/link"],
		["a javascript: url", "javascript:alert(1)"],
		["an empty value", ""],
	]) {
		test(`falls back to / for ${name}`, () => {
			equal(notice({ url: "https://example.org/", from }).data.from, "/");
		});
	}

	test("falls back to / when from is missing", () => {
		equal(notice({ url: "https://example.org/" }).data.from, "/");
	});
});
