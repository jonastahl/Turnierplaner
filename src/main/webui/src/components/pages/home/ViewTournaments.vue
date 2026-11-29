<template>
	<div id="tournaments">
		<template v-if="isLoading">
			<Skeleton v-for="i in Array(5)" :key="i" class="w-23rem h-12rem" />
		</template>
		<item
			v-for="tournament in tournaments?.toSorted((a, b) =>
				a.game_phase.end < b.game_phase.end ? 1 : -1,
			)"
			v-else-if="isSuccess"
			:key="tournament.name"
			:can-create="canCreate || false"
			:tournament="tournament"
			@selected="selected"
			@settings="settingsItem"
		/>
		<AddItem
			v-if="canCreate"
			:title="t('tournament.action.create.label')"
			:content="t('tournament.action.add.suggestion')"
			@selected="addTournament"
		/>
	</div>
</template>

<script lang="ts" setup>
import { inject, ref } from "vue"
import Item from "./ItemTournament.vue"
import AddItem from "../../items/ItemAdd.vue"
import { useI18n } from "vue-i18n"
import { getIsDirector } from "@/backend/security"
import { getTournamentList } from "@/backend/tournament"
import { useToast } from "primevue/usetoast"

import { Pages } from "@/routing/pages"

import router from "@/routing/router"

const { t } = useI18n()
const toast = useToast()

const isLoggedIn = inject("loggedIn", ref(false))
const { data: canCreate } = getIsDirector(isLoggedIn)
const {
	data: tournaments,
	isLoading,
	isSuccess,
} = getTournamentList(isLoggedIn, t, toast)

function selected(tournament: string) {
	router.push({
		name: Pages.Competitions,
		params: { tourId: tournament },
	})
}

function settingsItem(tournament: string) {
	router.push({
		name: Pages.ManageSettings,
		params: { tourId: tournament },
	})
}

function addTournament() {
	router.push({ name: Pages.CreateTournament })
}
</script>

<style scoped>
#tournaments {
	width: calc(100% - 20px);
	margin: 10px;
	display: flex;
	flex-wrap: wrap;
	flex-direction: row;
	justify-content: center;
}

#tournaments > * {
	margin: 0 10px 20px 10px;
}
</style>
