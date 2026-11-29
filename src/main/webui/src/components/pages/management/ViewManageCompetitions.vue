<template>
	<div class="w-full p-2">
		<Card
			style="margin-top: -10px !important"
			:pt="{ content: 'p-0 pt-2 pb-2' }"
		>
			<template #header>
				<ViewMenuSelector />
				<ViewExecutionMenuSelector v-if="route.meta.executionMenu" />
				<ViewSelector v-if="route.meta.compSelector" />
			</template>
			<template #content>
				<router-view />
			</template>
		</Card>
	</div>
</template>

<script setup lang="ts">
import ViewSelector from "@/components/pages/management/tabs/ViewSelector.vue"
import ViewMenuSelector from "@/components/pages/management/tabs/ViewMenuSelector.vue"
import ViewExecutionMenuSelector from "@/components/pages/management/tabs/ViewExecutionMenuSelector.vue"
import { inject, ref, watch } from "vue"
import { useRoute, useRouter } from "vue-router"
import { getCompetitionsList } from "@/backend/competition"
import { useI18n } from "vue-i18n"
import { useToast } from "primevue/usetoast"
import { Progress } from "@/interfaces/competition"
import { getIsDirector } from "@/backend/security"
import { Pages } from "@/routing/pages"

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const toast = useToast()
const isLoggedIn = inject("loggedIn", ref(false))
const { data: competitions } = getCompetitionsList(route, isLoggedIn, t, toast)
const { data: isDirector, isSuccess: directorSuccess } =
	getIsDirector(isLoggedIn)
watch(
	[isLoggedIn, isDirector, directorSuccess],
	() => {
		if (!isLoggedIn.value || (isDirector.value && !directorSuccess.value))
			router.push({
				name: Pages.Tournaments,
			})
	},
	{ immediate: true },
)

watch(
	route,
	() => {
		if (route.name === Pages.ManageCompetition) {
			router.replace({
				name: !competitions.value?.length
					? Pages.ManageSettings
					: competitions.value?.every((comp) => comp.cProgress == Progress.DONE)
						? Pages.ManageExecution
						: Pages.ManagePrepare,
			})
		}
	},
	{ immediate: true },
)
</script>

<style scoped></style>
