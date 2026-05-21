import type {
	ContestResults,
	OrganiserCheckpoint,
	OrganiserContestClass,
	OrganiserContestDetails,
	OrganiserMarkingListItem,
	OrganiserTeamDetails,
	OrganisationItem,
} from "@/types/api";

export type OrganiserWorkspaceState = {
	organisations: OrganisationItem[];
	contests: OrganiserContestDetails[];
	selectedOrganisationId: string | null;
	selectedContestId: string | null;
	loading: boolean;
	error: string | null;
	contestDetails: OrganiserContestDetails | null;
	contestDetailsLoading: boolean;
	contestDetailsError: string | null;
	classes: OrganiserContestClass[];
	classesLoading: boolean;
	classesError: string | null;
	checkpoints: OrganiserCheckpoint[];
	checkpointsLoading: boolean;
	checkpointsError: string | null;
	teams: OrganiserTeamDetails[];
	teamsLoading: boolean;
	teamsError: string | null;
	markings: OrganiserMarkingListItem[];
	markingsLoading: boolean;
	markingsError: string | null;
	markingsPage: number;
	markingsPageSize: number;
	markingsTotalPages: number;
	results: ContestResults | null;
	resultsLoading: boolean;
	resultsError: string | null;
};

export type OrganiserWorkspaceAction =
	| { type: "workspace/loading" }
	| { type: "workspace/success"; organisations: OrganisationItem[]; contests: OrganiserContestDetails[] }
	| { type: "workspace/error"; message: string }
	| { type: "workspace/reset" }
	| { type: "workspace/selectOrganisation"; organisationId: string }
	| { type: "workspace/selectContest"; contestId: string }
	| { type: "contestDetails/loading" }
	| { type: "contestDetails/success"; contestDetails: OrganiserContestDetails }
	| { type: "contestDetails/error"; message: string }
	| { type: "contestDetails/reset" }
	| { type: "classes/loading" }
	| { type: "classes/success"; classes: OrganiserContestClass[] }
	| { type: "classes/error"; message: string }
	| { type: "classes/reset" }
	| { type: "checkpoints/loading" }
	| { type: "checkpoints/success"; checkpoints: OrganiserCheckpoint[] }
	| { type: "checkpoints/error"; message: string }
	| { type: "checkpoints/reset" }
	| { type: "teams/loading" }
	| { type: "teams/success"; teams: OrganiserTeamDetails[] }
	| { type: "teams/error"; message: string }
	| { type: "teams/reset" }
	| { type: "markings/loading" }
	| { type: "markings/success"; markings: OrganiserMarkingListItem[]; page: number; pageSize: number; totalPages: number }
	| { type: "markings/error"; message: string }
	| { type: "markings/reset" }
	| { type: "results/loading" }
	| { type: "results/success"; results: ContestResults }
	| { type: "results/error"; message: string }
	| { type: "results/reset" };

export const initialOrganiserWorkspaceState: OrganiserWorkspaceState = {
	organisations: [],
	contests: [],
	selectedOrganisationId: null,
	selectedContestId: null,
	loading: false,
	error: null,
	contestDetails: null,
	contestDetailsLoading: false,
	contestDetailsError: null,
	classes: [],
	classesLoading: false,
	classesError: null,
	checkpoints: [],
	checkpointsLoading: false,
	checkpointsError: null,
	teams: [],
	teamsLoading: false,
	teamsError: null,
	markings: [],
	markingsLoading: false,
	markingsError: null,
	markingsPage: 1,
	markingsPageSize: 25,
	markingsTotalPages: 0,
	results: null,
	resultsLoading: false,
	resultsError: null,
};

function findFirstContestForOrganisation(contests: OrganiserContestDetails[], organisationId: string | null) {
	if (!organisationId) return contests[0]?.id ?? null;
	return contests.find((contest) => contest.organisationId === organisationId)?.id ?? null;
}

export function organiserReducer(state: OrganiserWorkspaceState, action: OrganiserWorkspaceAction): OrganiserWorkspaceState {
	switch (action.type) {
		case "workspace/loading":
			return { ...state, loading: true, error: null };

		case "workspace/success": {
			const selectedOrganisationId =
				state.selectedOrganisationId && action.organisations.some((o) => o.id === state.selectedOrganisationId)
					? state.selectedOrganisationId
					: action.organisations[0]?.id ?? null;

			const selectedContestId =
				state.selectedContestId && action.contests.some((c) => c.id === state.selectedContestId)
					? state.selectedContestId
					: findFirstContestForOrganisation(action.contests, selectedOrganisationId);

			return {
				...state,
				organisations: action.organisations,
				contests: action.contests,
				selectedOrganisationId,
				selectedContestId,
				loading: false,
				error: null,
			};
		}

		case "workspace/error":
			return { ...state, loading: false, error: action.message };

		case "workspace/reset":
			return initialOrganiserWorkspaceState;

		case "workspace/selectOrganisation":
			return {
				...state,
				selectedOrganisationId: action.organisationId,
				selectedContestId: findFirstContestForOrganisation(state.contests, action.organisationId),
			};

		case "workspace/selectContest": {
			const selectedContest = state.contests.find((contest) => contest.id === action.contestId) ?? null;
			return {
				...state,
				selectedContestId: selectedContest?.id ?? null,
				selectedOrganisationId: selectedContest?.organisationId ?? state.selectedOrganisationId,
			};
		}

		case "contestDetails/loading":
			return { ...state, contestDetailsLoading: true, contestDetailsError: null };
		case "contestDetails/success":
			return { ...state, contestDetails: action.contestDetails, contestDetailsLoading: false, contestDetailsError: null };
		case "contestDetails/error":
			return { ...state, contestDetailsLoading: false, contestDetailsError: action.message };
		case "contestDetails/reset":
			return { ...state, contestDetails: null, contestDetailsLoading: false, contestDetailsError: null };

		case "classes/loading":
			return { ...state, classesLoading: true, classesError: null };
		case "classes/success":
			return { ...state, classes: action.classes, classesLoading: false, classesError: null };
		case "classes/error":
			return { ...state, classesLoading: false, classesError: action.message };
		case "classes/reset":
			return { ...state, classes: [], classesLoading: false, classesError: null };

		case "checkpoints/loading":
			return { ...state, checkpointsLoading: true, checkpointsError: null };
		case "checkpoints/success":
			return { ...state, checkpoints: action.checkpoints, checkpointsLoading: false, checkpointsError: null };
		case "checkpoints/error":
			return { ...state, checkpointsLoading: false, checkpointsError: action.message };
		case "checkpoints/reset":
			return { ...state, checkpoints: [], checkpointsLoading: false, checkpointsError: null };

		case "teams/loading":
			return { ...state, teamsLoading: true, teamsError: null };
		case "teams/success":
			return { ...state, teams: action.teams, teamsLoading: false, teamsError: null };
		case "teams/error":
			return { ...state, teamsLoading: false, teamsError: action.message };
		case "teams/reset":
			return { ...state, teams: [], teamsLoading: false, teamsError: null };

		case "markings/loading":
			return { ...state, markingsLoading: true, markingsError: null };
		case "markings/success":
			return {
				...state,
				markings: action.markings,
				markingsLoading: false,
				markingsError: null,
				markingsPage: action.page,
				markingsPageSize: action.pageSize,
				markingsTotalPages: action.totalPages,
			};
		case "markings/error":
			return { ...state, markingsLoading: false, markingsError: action.message };
		case "markings/reset":
			return { ...state, markings: [], markingsLoading: false, markingsError: null, markingsPage: 1, markingsPageSize: 25, markingsTotalPages: 0 };

		case "results/loading":
			return { ...state, resultsLoading: true, resultsError: null };
		case "results/success":
			return { ...state, results: action.results, resultsLoading: false, resultsError: null };
		case "results/error":
			return { ...state, resultsLoading: false, resultsError: action.message };
		case "results/reset":
			return { ...state, results: null, resultsLoading: false, resultsError: null };

		default:
			return state;
	}
}
