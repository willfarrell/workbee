<script>
import H1 from "@willfarrell-ds/svelte/components/Heading1.svelte";
import LayoutCenter from "@willfarrell-ds/svelte/components/LayoutCenter.svelte";
import A from "@willfarrell-ds/svelte/elements/a.svelte";
import Article from "@willfarrell-ds/svelte/elements/article.svelte";
import P from "@willfarrell-ds/svelte/elements/p.svelte";
import Strong from "@willfarrell-ds/svelte/elements/strong.svelte";
import { setContext } from "svelte";

const { data } = $props();
const scheme = "https://";
const rest = $derived(data.href.slice(scheme.length + data.host.length));

setContext("externalLinkPath", "");
</script>

<svelte:head>
	<title>Leaving this site | WorkBee</title>
	<meta name="description" content="A notice shown before a link takes you to another site." />
	<meta name="robots" content="noindex" />
</svelte:head>

<LayoutCenter>
	<Article>
		<A href={data.from} class="back">Back</A>
		<H1>You are leaving this site</H1>
		<P>This link goes to a site that this one does not control.</P>
		<P>{scheme}<Strong>{data.host}</Strong>{rest}</P>
		<P><A href={data.href} class="button">Continue <span class="visually-hidden">to {data.host}</span></A></P>
	</Article>
</LayoutCenter>
