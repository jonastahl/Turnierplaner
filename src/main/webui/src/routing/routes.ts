import { Pages } from "@/routing/pages"

export default [
	{
		path: "/",
		name: Pages.Tournaments,
		component: () => import("@/components/pages/home/ViewTournaments.vue"),
	},
	{
		path: "/settings",
		name: Pages.Settings,
		component: () => import("@/components/pages/settings/ViewSettings.vue"),
	},
	{
		path: "/createTournament",
		name: Pages.CreateTournament,
		component: () =>
			import("@/components/pages/tournament/ViewCreateTournament.vue"),
	},
	{
		path: "/tournament/:tourId",
		name: Pages.Competitions,
		component: () =>
			import("@/components/pages/tournament/ViewCompetitions.vue"),
	},
	{
		path: "/tournament/:tourId/createCompetition",
		name: Pages.CreateCompetition,
		component: () =>
			import("@/components/pages/competition/ViewCreateCompetition.vue"),
	},
	{
		path: "/tournament/:tourId/overview",
		name: Pages.MatchesOverview,
		component: () =>
			import("@/components/pages/matches/ViewTournamentMatches.vue"),
	},
	{
		path: "/tournament/:tourId/competition/:compId",
		name: Pages.Competition,
		component: () =>
			import("@/components/pages/competition/ViewCompetition.vue"),
	},
	{
		path: "/tournament/:tourId/manage",
		name: Pages.ManageCompetition,
		component: () =>
			import("@/components/pages/management/ViewManageCompetitions.vue"),
		children: [
			{
				path: "settings/:compId?",
				name: Pages.ManageSettings,
				component: () =>
					import("@/components/pages/management/settings/ViewSettings.vue"),
				meta: {
					overview: "tournament.label",
					compSelector: true,
					managesel: Pages.ManageSettings,
					managepage: Pages.ManageSettings,
				},
			},
			{
				path: "prepare/:compId?",
				name: Pages.ManagePrepare,
				component: () =>
					import("@/components/pages/management/prepare/ViewPrepareMatches.vue"),
				meta: {
					overview: "general.overview",
					compSelector: true,
					managesel: Pages.ManagePrepare,
					managepage: Pages.ManagePrepare,
				},
				children: [
					{
						path: "editTeams",
						name: Pages.EditTeams,
						component: () =>
							import("@/components/pages/management/prepare/editTeams/ViewEditTeams.vue"),
						meta: { step: 1, reset: true },
					},
					{
						path: "assignMatches",
						name: Pages.AssignMatches,
						component: () =>
							import("@/components/pages/management/prepare/assignMatches/ViewAssignMatches.vue"),
						meta: { step: 2, reset: true },
					},
					{
						path: "scheduleMatches",
						name: Pages.ScheduleMatches,
						component: () =>
							import("@/components/pages/management/prepare/scheduleMatches/ViewScheduleMatches.vue"),
						meta: { step: 3, reset: false },
					},
				],
			},
			{
				path: "execution",
				component: () =>
					import("@/components/pages/management/execution/ViewExecution.vue"),
				meta: {
					compSelector: false,
					managesel: Pages.ManageExecution,
					executionsel: Pages.ManageExecution,
					executionMenu: true,
				},
				children: [
					{
						path: "calendar/:compId?",
						name: Pages.ManageExecution,
						meta: {
							executionsel: Pages.ManageExecution,
						},
						component: () =>
							import("@/components/pages/management/execution/calendar/ViewExecutionCalendar.vue"),
					},
					{
						path: "plans/:compId?",
						name: Pages.ManageExecutionPlans,
						meta: {
							compSelector: true,
							executionsel: Pages.ManageExecutionPlans,
							managepage: Pages.ManageExecutionPlans,
						},
						component: () =>
							import("@/components/pages/management/execution/ViewExecutionPlans.vue"),
					},
				],
			},
		],
	},
	{
		path: "/player/registration",
		name: Pages.CreatePlayer,
		component: () => import("@/components/pages/player/ViewCreatePlayer.vue"),
	},
	{
		path: "/player/update/:playerId",
		name: Pages.UpdatePlayer,
		component: () => import("@/components/pages/player/ViewPlayerUpdate.vue"),
	},
	{
		path: "/verification",
		name: Pages.PlayerVerified,
		component: () => import("@/components/pages/player/ViewVerification.vue"),
	},
	{
		path: "/player/overview/:playerId",
		name: Pages.PlayerOverview,
		component: () => import("@/components/pages/player/ViewPlayerOverview.vue"),
	},
]
