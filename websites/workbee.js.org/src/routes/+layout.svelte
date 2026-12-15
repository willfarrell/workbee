<script module>
export const externalLinkPath = "/r/external";
</script>

<script>
import "#styles/above.css";

import { setContext } from "svelte";
import BodyFooter from "#components/BodyFooter.svelte";
import BodyHeader from "#components/BodyHeader.svelte";
import bootstrapUrl from "#scripts/bootstrap.js?worker&url";
import belowStyles from "#styles/below.css?url";
import printStyles from "#styles/print.css?url";

const { children } = $props();

setContext("externalLinkPath", externalLinkPath);
</script>

<svelte:head>
    <link rel="preload stylesheet" as="style" href="{belowStyles}" />
    <script type="module" src={bootstrapUrl}></script>
    <link rel="stylesheet" media="print" href="{printStyles}" />
</svelte:head>

<BodyHeader/>
{@render children?.()}
<BodyFooter/>
