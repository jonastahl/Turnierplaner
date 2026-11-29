<template>
	<LinkStub :route-target="routeTarget">
		{{ props.tournament }}
	</LinkStub>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { Pages } from "@/routing/pages"

const props = defineProps<{
	tournament?: string
}>()

const routeTarget = computed(() => {
	if (props.tournament) {
		return {
			name: Pages.Competitions,
			params: {
				tourId: props.tournament,
			},
		}
	}
	return null
})
</script>

<style scoped></style>
