<template>
	<div v-if="windowWidth < 600">
		<i-material-symbols-menu
			class="cursor-pointer bigger pr-2"
			@click="sidebar = true"
		/>
		<Sidebar v-model:visible="sidebar" position="right">
			<template #header>
				<div class="flex flex-row align-items-center gap-2">
					<i-material-symbols-sports-tennis-outline
						class="cursor-pointer"
						style="font-size: 3rem"
						@click="toHome"
					/>
					<h1 class="m-0 cursor-pointer title" @click="toHome">
						{{ config?.title ? t(config.title) : t("title") }}
					</h1>
				</div>
			</template>
			<SidebarContent />
		</Sidebar>
	</div>
	<div v-else class="pr-3 flex flex-row align-items-center gap-2 lg:gap-3">
		<HeaderRightContent />
	</div>
</template>

<script lang="ts" setup>
import HeaderRightContent from "./HeaderRightContent.vue"
import SidebarContent from "./SidebarContent.vue"
import { inject, ref } from "vue"
import { getConfig } from "@/backend/config"
import { useI18n } from "vue-i18n"

import { Pages } from "@/routing/pages"

import router from "@/routing/router"

const { t } = useI18n()

const sidebar = ref(false)

const isLoggedIn = inject("loggedIn", ref(false))
const { data: config } = getConfig(isLoggedIn)

let windowWidth = ref(window.innerWidth)
window.addEventListener("resize", () => {
	windowWidth.value = window.innerWidth
})

function toHome() {
	router.push({ name: Pages.Tournaments })
}
</script>

<script lang="ts"></script>

<style>
.bigger {
	font-size: 2.5rem !important;
	font-weight: bold !important;
}

h1 {
	font-weight: 900;
	font-size: 1.2rem;
	color: #044154;
}
</style>
