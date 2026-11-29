<template>
	<Button v-if="isDirector" rounded outlined size="small" @click="settings">
		<template #icon>
			<i-material-symbols-settings-outline class="size-1dot5rem" />
		</template>
	</Button>
	<Dropdown
		v-model="locale"
		:options="availableLocales"
		@change="(event) => saveLanguage(event.value)"
	/>

	<i-material-symbols-login
		v-if="!isLoggedIn"
		class="w-3rem h-3rem cursor-pointer"
		@click="login"
	/>
	<template v-else>
		<span>{{ currentUser }}</span>
		<i-material-symbols-logout
			class="w-3rem h-3rem cursor-pointer"
			@click="logout"
		/>
	</template>
</template>

<script setup lang="ts">
import { auth } from "@/security/AuthService"
import { inject, ref, watch } from "vue"
import { useI18n } from "vue-i18n"
import { useSaveLanguage } from "@/backend/config"
import { getIsDirector } from "@/backend/security"
import { Pages } from "@/routing/pages"

import router from "@/routing/router"

const currentUser = ref<string>("")
const isLoggedIn = inject("loggedIn", ref(false))
const { locale, availableLocales } = useI18n()
const { data: isDirector } = getIsDirector(isLoggedIn)

const { mutate: saveLanguage } = useSaveLanguage(isLoggedIn)

function settings() {
	router.push({
		name: Pages.Settings,
	})
}

watch(isLoggedIn, async () => {
	auth.getUser().then((user) => {
		if (user !== null && user.profile.preferred_username) {
			currentUser.value = user.profile.preferred_username
		}
	})
})

function login() {
	auth.login()
}

function logout() {
	auth.logout()
}
</script>

<script lang="ts">
export default {
	name: "LocaleChanger",
	data() {
		return { langs: ["en", "en"] }
	},
}
</script>

<style scoped></style>
