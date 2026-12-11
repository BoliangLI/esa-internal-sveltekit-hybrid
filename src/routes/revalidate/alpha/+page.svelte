<script lang="ts">
  import RevalidateDetailNode from '$lib/components/RevalidateDetailNode.svelte';
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<RevalidateDetailNode {...data} />
