<template>
	<LinkStub :route-target="routeTarget">
		{{ props.competition }}
	</LinkStub>
</template>

<script setup lang="ts">
import { computed } from "vue"
import LinkStub from "@/components/links/LinkStub.vue"
import { Pages } from "@/routing/pages"

const props = defineProps<{
	tournament?: string
	competition?: string
}>()

const routeTarget = computed(() => {
	if (props.tournament && props.competition) {
		return {
			name: Pages.Competition,
			params: {
				tourId: props.tournament,
				compId: props.competition,
			},
		}
	}
	return null
})
</script>

<style scoped></style>
