import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query"
import {
	AnnotatedMatch,
	annotatedMatchServerToClient,
	Match,
	matchClientToServer,
	MatchEvent,
} from "@/interfaces/match"
import axios, { AxiosResponse } from "axios"
import { RouteLocationNormalizedLoaded } from "vue-router"
import { ToastServiceMethods } from "primevue/toastservice"
import { computed, ref, Ref } from "vue"
import { v4 as uuidv4 } from "uuid"
import { CompType } from "@/interfaces/competition"
import { knockoutTitle } from "@/components/pages/competition/results/knockout/KnockoutTitleGenerator"

import { TranslateFunction } from "@/i18n"

export function useUpdateMatches(
	route: RouteLocationNormalizedLoaded,
	t: TranslateFunction,
	toast: ToastServiceMethods,
) {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (data: {
			complete: boolean
			notify: boolean
			matches: Match[]
		}) =>
			axios.post(
				`/tournament/${<string>route.params.tourId}/competition/${<string>route.params.compId}/updateSchedule`,
				{
					complete: data.complete,
					data: data.matches.map(matchClientToServer),
				},
			),
		onSuccess(_, options) {
			if (options.notify)
				toast.add({
					severity: "success",
					summary: t("general.success"),
					detail: t("general.action.save.success"),
					life: 3000,
				})
			queryClient.invalidateQueries({
				queryKey: ["knockout", route.params.tourId, route.params.compId],
				refetchType: "all",
			})
			queryClient.invalidateQueries({
				queryKey: ["group", route.params.tourId, route.params.compId],
				refetchType: "all",
			})
			queryClient.invalidateQueries({
				queryKey: ["competitionList"],
				refetchType: "all",
			})
			queryClient.invalidateQueries({
				queryKey: [
					"competitionDetails",
					route.params.tourId,
					route.params.compId,
				],
				refetchType: "all",
			})
		},
		onError(error) {
			toast.add({
				severity: "error",
				summary: t("general.failure"),
				detail: t("general.action.save.error"),
				life: 3000,
			})
			console.log(error)
		},
	})
}

export function useRescheduleMatches(
	route: RouteLocationNormalizedLoaded,
	t: TranslateFunction,
	toast: ToastServiceMethods,
) {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (matches: AnnotatedMatch[]) =>
			axios.post(
				`/tournament/${<string>route.params.tourId}/competition/reschedule`,
				matches.map(matchClientToServer),
			),
		onSuccess(data: AxiosResponse, matches: AnnotatedMatch[]) {
			let message
			if (data.status == 200) {
				if (matches.length === 1) {
					message = "competition.action.publish.execution.all"
				} else {
					message = "competition.action.publish.execution.single"
				}
			} else {
				if (matches.length === 1) {
					message = "competition.action.publish.execution.all_missing"
				} else {
					message = "competition.action.publish.execution.single_missing"
				}
			}
			toast.add({
				severity: data.status == 200 ? "success" : "warn",
				summary: t("general.success"),
				detail: t(message),
				life: 3000,
			})
			queryClient.invalidateQueries({
				queryKey: ["scheduledMatches"],
				refetchType: "all",
			})
		},
		onError(error) {
			toast.add({
				severity: "error",
				summary: t("general.failure"),
				detail: t("general.action.save.error"),
				life: 3000,
			})
			console.log(error)
		},
	})
}

export function getScheduledMatches(
	from: Ref<Date | undefined>,
	to: Ref<Date | undefined>,
	playerId?: Ref<string | undefined>,
	tourId?: Ref<string | undefined>,
) {
	return useQuery({
		queryKey: ["scheduledMatches", from, to, playerId, tourId],
		queryFn: async () => {
			return axios
				.get(`/matches`, {
					params: {
						player: playerId?.value,
						tour: tourId?.value,
						from: from.value,
						to: to.value,
					},
				})
				.then<AnnotatedMatch[]>((matches) =>
					matches.data.map(annotatedMatchServerToClient),
				)
		},
		enabled: computed(() => from.value !== undefined && to.value != undefined),
	})
}
export function getScheduledMatchesEvents(
	from: Ref<Date | undefined>,
	to: Ref<Date | undefined>,
	playerId?: Ref<string | undefined>,
	tourId?: Ref<string | undefined>,
) {
	const matches = getScheduledMatches(from, to, playerId, tourId)

	return {
		...matches,
		data: computed(() => {
			if (!matches.data.value) return undefined
			return matches.data.value.map(matchToEvent)
		}),
	}
}
export function getScheduledTournamentMatches(
	route: RouteLocationNormalizedLoaded,
	from: Ref<Date | undefined>,
	to: Ref<Date | undefined>,
) {
	return getScheduledMatches(
		from,
		to,
		ref(undefined),
		computed(() => <string>route.params.tourId),
	)
}
export function getScheduledTournamentMatchEvents(
	route: RouteLocationNormalizedLoaded,
	t: (_: string) => string,
	from: Ref<Date | undefined>,
	to: Ref<Date | undefined>,
) {
	const matches = getScheduledTournamentMatches(route, from, to)

	return {
		...matches,
		data: computed(() => {
			if (!matches.data.value) return undefined
			return matches.data.value.map(matchToEvent)
		}),
	}
}

export function getScheduledMatchEventsExceptCompetition(
	route: RouteLocationNormalizedLoaded,
	from: Ref<Date | undefined>,
	to: Ref<Date | undefined>,
) {
	const matches = getScheduledMatches(from, to)

	return {
		...matches,
		data: computed(() => {
			if (!matches.data.value) return undefined
			return matches.data.value
				.filter((match) => match.compName !== route.params.compId)
				.map(matchToEvent)
		}),
	}
}

export function matchToEvent(match: AnnotatedMatch): MatchEvent {
	return {
		id: match.id || uuidv4(),
		start: new Date(match.begin ?? new Date()),
		end: new Date(match.end ?? new Date()),
		split: match.court ?? "undefined court",
		data: match,
	}
}
export function eventToAnnotatedMatch(match: MatchEvent): AnnotatedMatch {
	return {
		...match.data,
		begin: match.start,
		end: match.end,
		court: match.split,
	}
}

export function genTitle(
	title: AnnotatedMatch["title"],
	t: (_: string) => string,
) {
	switch (title.type) {
		case CompType.GROUPS:
			return t("group.label") + " " + (title.number + 1)
		case CompType.KNOCKOUT:
			if (!title.isFinal) return t("knockout.thirdPlace")
			else return knockoutTitle(t)(title.number, title.total)
	}
}
