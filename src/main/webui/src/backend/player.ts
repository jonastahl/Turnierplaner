import axios from "axios"
import {
	Player,
	playerClientToServer,
	PlayerDetails,
	playerDetailsClientToServer,
	PlayerDetailsServer,
	playerDetailsServerToClient,
	PlayerRegistrationForm,
	PlayerServer,
	playerServerToClient,
} from "@/interfaces/player"
import { ToastServiceMethods } from "primevue/toastservice"
import { computed, Ref } from "vue"
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query"
import { RouteLocationNormalizedLoaded } from "vue-router"
import { Page } from "@/interfaces/general"
import { Language } from "@/interfaces/competition"

import { TranslateFunction } from "@/i18n"

export function findCompPlayers(
	search: Ref<string>,
	route: RouteLocationNormalizedLoaded,
	playerB: boolean,
	t: TranslateFunction,
	toast: ToastServiceMethods,
) {
	return useQuery({
		queryKey: [
			"searchCompPlayer",
			search,
			computed(() => route.params.tourId),
			computed(() => route.params.compId),
			playerB,
		],
		queryFn: async () => {
			return axios
				.get<PlayerServer[]>(
					`/player/compFind/${route.params.tourId}/${route.params.compId}`,
					{ params: { search: search.value.toLowerCase(), playerB: playerB } },
				)
				.then<Player[]>((result) => result.data.map(playerServerToClient))
				.catch((error) => {
					toast.add({
						severity: "error",
						summary: t("player.action.search.failed"),
						detail: error,
						life: 3000,
					})
					console.log(error)
					throw error
				})
		},
	})
}

export function findPlayers(
	search: Ref<string>,
	page: Ref<number>,
	pageSize: Ref<number>,
	t: TranslateFunction,
	toast: ToastServiceMethods,
) {
	return useQuery({
		queryKey: ["searchPlayer", search, page, pageSize],
		queryFn: async () => {
			return axios
				.get<Page<PlayerServer[]>>(
					`/player/find?search=${search.value.toLowerCase()}&page=${page.value}&pageSize=${pageSize.value}`,
				)
				.then<Page<Player[]>>((result) => {
					return {
						total: result.data.total,
						data: result.data.data.map(playerServerToClient),
					}
				})
				.catch((error) => {
					toast.add({
						severity: "error",
						summary: t("player.action.search.failed"),
						detail: error,
						life: 3000,
					})
					console.log(error)
					throw error
				})
		},
	})
}

export function getUnverified(
	t: TranslateFunction,
	toast: ToastServiceMethods,
) {
	return useQuery({
		queryKey: ["unverifiedPlayer"],
		queryFn: async () => {
			return axios
				.get<PlayerServer[]>(`/player/listUnverified`)
				.then<Player[]>((result) => result.data.map(playerServerToClient))
				.catch((error) => {
					toast.add({
						severity: "error",
						summary: t("player.action.search.failed"),
						detail: error,
						life: 3000,
					})
					console.log(error)
					throw error
				})
		},
	})
}

export function useAdminVerify() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: async (player: Player) =>
			axios.post(`player/adminVerify`, playerClientToServer(player)),
		onSuccess() {
			queryClient.invalidateQueries({
				queryKey: ["unverifiedPlayer"],
			})
		},
	})
}

export function useDeletePlayer(
	t: TranslateFunction,
	toast: ToastServiceMethods,
) {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: async (id: string) => axios.post(`player/delete`, { id }),
		onSuccess() {
			queryClient.invalidateQueries({
				queryKey: ["unverifiedPlayer"],
			})
			queryClient.invalidateQueries({
				queryKey: ["unverifiedPlayer", "searchPlayer"],
			})
			toast.add({
				severity: "success",
				summary: t("general.success"),
				detail: t("player.action.delete.success"),
				life: 3000,
			})
		},
		onError() {
			toast.add({
				severity: "error",
				summary: t("general.failure"),
				detail: t("player.error.delete"),
				life: 3000,
			})
		},
	})
}

export function getPlayer(
	route: RouteLocationNormalizedLoaded,
	t: TranslateFunction,
	toast: ToastServiceMethods,
) {
	return useQuery({
		queryKey: ["player", computed(() => route.params.playerId)],
		queryFn: async () => {
			return axios
				.get<PlayerServer>(`/player/get/${route.params.playerId}`)
				.then<Player>((result) => playerServerToClient(result.data))
				.catch((error) => {
					toast.add({
						severity: "error",
						summary: t("player.player_not_found"),
						detail: error,
						life: 3000,
					})
					console.log(error)
					throw error
				})
		},
	})
}

export function getPlayerDetails(
	route: RouteLocationNormalizedLoaded,
	t: TranslateFunction,
	toast: ToastServiceMethods,
) {
	return useQuery({
		queryKey: ["playerDetails", computed(() => route.params.playerId)],
		queryFn: async () => {
			return axios
				.get<PlayerDetailsServer>(
					`/player/get/${route.params.playerId}/details`,
				)
				.then<PlayerDetails>((result) =>
					playerDetailsServerToClient(result.data),
				)
				.catch((error) => {
					toast.add({
						severity: "error",
						summary: t("player.player_not_found"),
						detail: error,
						life: 3000,
					})
					console.log(error)
					throw error
				})
		},
	})
}

export function useUpdatePlayerDetails(
	t: TranslateFunction,
	toast: ToastServiceMethods,
) {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: async (player: PlayerDetails) => {
			return axios.post(`/player/update`, playerDetailsClientToServer(player))
		},
		onSuccess(_, player) {
			toast.add({
				severity: "success",
				summary: t("settings.player_updated"),
				life: 3000,
			})
			queryClient.invalidateQueries({
				queryKey: ["player", player.id],
			})
			queryClient.invalidateQueries({
				queryKey: ["playerDetails", player.id],
			})
			queryClient.invalidateQueries({
				queryKey: ["searchCompPlayer", player.id],
			})
			queryClient.invalidateQueries({
				queryKey: ["searchPlayer", player.id],
			})
		},
	})
}

export const PlayerDefault: PlayerRegistrationForm = {
	firstName: "",
	lastName: "",
	sex: undefined,
	birthday: undefined,
	language: Language.EN,
	email: "",
}
