"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { 
  getOrganiserContests, 
  getOrganiserOrganisations,
  getOrganiserContest,
  createOrganiserContest,
  updateOrganiserContest,
  deleteOrganiserContest,
  getOrganiserContestClasses,
  createOrganiserContestClass,
  updateOrganiserContestClass,
  deleteOrganiserContestClass,
  getOrganiserCheckpoints,
  createOrganiserCheckpoint,
  updateOrganiserCheckpoint,
  deleteOrganiserCheckpoint,
} from "@/lib/api/organiserService";
import {
  getOrganiserTeams,
  createOrganiserTeam,
  updateOrganiserTeam,
  deleteOrganiserTeam,
  getOrganiserTeamMembers,
  addOrganiserTeamMember,
  removeOrganiserTeamMember,
  getOrganiserMarkings,
  createOrganiserMarking,
  updateOrganiserMarking,
  deleteOrganiserMarking,
} from "@/lib/api/organiserService";
import { getContestResults } from "@/lib/api/contestsService";
import {
  initialOrganiserWorkspaceState,
  organiserReducer,
  type OrganiserWorkspaceState,
} from "@/context/organiser/organiserReducer";
import type { OrganiserContestUpsertRequest, OrganiserContestClassUpsertRequest, OrganiserCheckpointUpsertRequest } from "@/types/api";
import type { 
  OrganiserTeamUpsertRequest, 
  OrganiserAddUserTeamRequest, 
  OrganiserMarkingCreateRequest, 
  OrganiserMarkingUpdateRequest 
} from "@/types/api";

type OrganiserContextValue = OrganiserWorkspaceState & {
  refresh: () => Promise<void>;
  selectOrganisation: (organisationId: string) => void;
  selectContest: (contestId: string) => void;
  loadContestDetails: (contestId: string) => Promise<void>;
  createContest: (body: OrganiserContestUpsertRequest) => Promise<void>;
  updateContest: (contestId: string, body: OrganiserContestUpsertRequest) => Promise<void>;
  deleteContest: (contestId: string) => Promise<void>;
  loadClasses: (contestId: string) => Promise<void>;
  createClass: (contestId: string, body: OrganiserContestClassUpsertRequest) => Promise<void>;
  updateClass: (contestId: string, classId: string, body: OrganiserContestClassUpsertRequest) => Promise<void>;
  deleteClass: (contestId: string, classId: string) => Promise<void>;
  loadCheckpoints: (contestId: string) => Promise<void>;
  createCheckpoint: (contestId: string, body: OrganiserCheckpointUpsertRequest) => Promise<void>;
  updateCheckpoint: (contestId: string, checkpointId: string, body: OrganiserCheckpointUpsertRequest) => Promise<void>;
  deleteCheckpoint: (contestId: string, checkpointId: string) => Promise<void>;
  loadTeams: (contestId: string) => Promise<void>;
  createTeam: (contestId: string, body: OrganiserTeamUpsertRequest) => Promise<void>;
  updateTeam: (contestId: string, teamId: string, body: OrganiserTeamUpsertRequest) => Promise<void>;
  deleteTeam: (contestId: string, teamId: string) => Promise<void>;
  loadTeamMembers: (contestId: string, teamId: string) => Promise<void>;
  addTeamMember: (contestId: string, teamId: string, body: OrganiserAddUserTeamRequest) => Promise<void>;
  removeTeamMember: (contestId: string, teamId: string, userId: string) => Promise<void>;
  loadMarkings: (contestId: string, teamId?: string, page?: number) => Promise<void>;
  createMarking: (contestId: string, body: OrganiserMarkingCreateRequest) => Promise<void>;
  updateMarking: (contestId: string, markingId: string, body: OrganiserMarkingUpdateRequest) => Promise<void>;
  deleteMarking: (contestId: string, markingId: string) => Promise<void>;
  loadResults: (contestId: string) => Promise<void>;
};

const OrganiserContext = createContext<OrganiserContextValue | null>(null);

export function OrganiserProvider({ children }: { children: React.ReactNode }) {
  const { session, status } = useAuth();
  const [state, dispatch] = useReducer(organiserReducer, initialOrganiserWorkspaceState);

  const loadWorkspace = useCallback(async () => {
    if (!session?.token) {
      dispatch({ type: "workspace/reset" });
      return;
    }

    dispatch({ type: "workspace/loading" });

    try {
      const [organisations, contests] = await Promise.all([getOrganiserOrganisations(), getOrganiserContests()]);
      dispatch({ type: "workspace/success", organisations, contests });
    } catch (error) {
      dispatch({ type: "workspace/error", message: error instanceof Error ? error.message : "Failed to load organiser workspace" });
    }
  }, [session?.token]);

  useEffect(() => {
    if (status === "authenticated") {
      void loadWorkspace();
      return;
    }

    if (status === "unauthenticated") {
      dispatch({ type: "workspace/reset" });
    }
  }, [loadWorkspace, status]);

  const selectOrganisation = useCallback((organisationId: string) => {
    dispatch({ type: "workspace/selectOrganisation", organisationId });
  }, []);

  const selectContest = useCallback((contestId: string) => {
    dispatch({ type: "workspace/selectContest", contestId });
  }, []);

  const loadContestDetails = useCallback(async (contestId: string) => {
    if (!session?.token) {
      dispatch({ type: "contestDetails/reset" });
      return;
    }

    dispatch({ type: "contestDetails/loading" });

    try {
      const contestDetails = await getOrganiserContest(contestId);
      dispatch({ type: "contestDetails/success", contestDetails });
    } catch (error) {
      dispatch({ type: "contestDetails/error", message: error instanceof Error ? error.message : "Failed to load contest details" });
    }
  }, [session?.token]);

  const createContestHandler = useCallback(async (body: OrganiserContestUpsertRequest) => {
    if (!session?.token) {
      dispatch({ type: "contestDetails/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "contestDetails/loading" });

    try {
      const contestDetails = await createOrganiserContest(body);
      dispatch({ type: "contestDetails/success", contestDetails });
      // Also refresh the workspace contests list
      await loadWorkspace();
    } catch (error) {
      dispatch({ type: "contestDetails/error", message: error instanceof Error ? error.message : "Failed to create contest" });
      throw error;
    }
  }, [session?.token, loadWorkspace]);

  const updateContestHandler = useCallback(async (contestId: string, body: OrganiserContestUpsertRequest) => {
    if (!session?.token) {
      dispatch({ type: "contestDetails/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "contestDetails/loading" });

    try {
      const contestDetails = await updateOrganiserContest(contestId, body);
      dispatch({ type: "contestDetails/success", contestDetails });
      // Also refresh the workspace contests list
      await loadWorkspace();
    } catch (error) {
      dispatch({ type: "contestDetails/error", message: error instanceof Error ? error.message : "Failed to update contest" });
      throw error;
    }
  }, [session?.token, loadWorkspace]);

  const deleteContestHandler = useCallback(async (contestId: string) => {
    if (!session?.token) {
      dispatch({ type: "contestDetails/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "contestDetails/loading" });

    try {
      await deleteOrganiserContest(contestId);
      dispatch({ type: "contestDetails/reset" });
      // Also refresh the workspace contests list
      await loadWorkspace();
    } catch (error) {
      dispatch({ type: "contestDetails/error", message: error instanceof Error ? error.message : "Failed to delete contest" });
      throw error;
    }
  }, [session?.token, loadWorkspace]);

  // Classes handlers
  const loadClassesHandler = useCallback(async (contestId: string) => {
    if (!session?.token) {
      dispatch({ type: "classes/reset" });
      return;
    }

    dispatch({ type: "classes/loading" });

    try {
      const classes = await getOrganiserContestClasses(contestId);
      dispatch({ type: "classes/success", classes });
    } catch (error) {
      dispatch({ type: "classes/error", message: error instanceof Error ? error.message : "Failed to load classes" });
    }
  }, [session?.token]);

  const createClassHandler = useCallback(async (contestId: string, body: OrganiserContestClassUpsertRequest) => {
    if (!session?.token) {
      dispatch({ type: "classes/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "classes/loading" });

    try {
      await createOrganiserContestClass(contestId, body);
      await loadClassesHandler(contestId);
    } catch (error) {
      dispatch({ type: "classes/error", message: error instanceof Error ? error.message : "Failed to create class" });
      throw error;
    }
  }, [session?.token, loadClassesHandler]);

  const updateClassHandler = useCallback(async (contestId: string, classId: string, body: OrganiserContestClassUpsertRequest) => {
    if (!session?.token) {
      dispatch({ type: "classes/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "classes/loading" });

    try {
      await updateOrganiserContestClass(contestId, classId, body);
      await loadClassesHandler(contestId);
    } catch (error) {
      dispatch({ type: "classes/error", message: error instanceof Error ? error.message : "Failed to update class" });
      throw error;
    }
  }, [session?.token, loadClassesHandler]);

  const deleteClassHandler = useCallback(async (contestId: string, classId: string) => {
    if (!session?.token) {
      dispatch({ type: "classes/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "classes/loading" });

    try {
      await deleteOrganiserContestClass(contestId, classId);
      await loadClassesHandler(contestId);
    } catch (error) {
      dispatch({ type: "classes/error", message: error instanceof Error ? error.message : "Failed to delete class" });
      throw error;
    }
  }, [session?.token, loadClassesHandler]);

  // Checkpoints handlers
  const loadCheckpointsHandler = useCallback(async (contestId: string) => {
    if (!session?.token) {
      dispatch({ type: "checkpoints/reset" });
      return;
    }

    dispatch({ type: "checkpoints/loading" });

    try {
      const checkpoints = await getOrganiserCheckpoints(contestId);
      dispatch({ type: "checkpoints/success", checkpoints });
    } catch (error) {
      dispatch({ type: "checkpoints/error", message: error instanceof Error ? error.message : "Failed to load checkpoints" });
    }
  }, [session?.token]);

  const createCheckpointHandler = useCallback(async (contestId: string, body: OrganiserCheckpointUpsertRequest) => {
    if (!session?.token) {
      dispatch({ type: "checkpoints/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "checkpoints/loading" });

    try {
      await createOrganiserCheckpoint(contestId, body);
      await loadCheckpointsHandler(contestId);
    } catch (error) {
      dispatch({ type: "checkpoints/error", message: error instanceof Error ? error.message : "Failed to create checkpoint" });
      throw error;
    }
  }, [session?.token, loadCheckpointsHandler]);

  const loadTeamsHandler = useCallback(async (contestId: string) => {
    if (!session?.token) {
      dispatch({ type: "teams/reset" });
      return;
    }

    dispatch({ type: "teams/loading" });

    try {
      const teams = await getOrganiserTeams(contestId);
      dispatch({ type: "teams/success", teams });
    } catch (error) {
      dispatch({ type: "teams/error", message: error instanceof Error ? error.message : "Failed to load teams" });
    }
  }, [session?.token]);

  const createTeamHandler = useCallback(async (contestId: string, body: OrganiserTeamUpsertRequest) => {
    if (!session?.token) {
      dispatch({ type: "teams/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "teams/loading" });

    try {
      await createOrganiserTeam(contestId, body);
      await loadTeamsHandler(contestId);
    } catch (error) {
      dispatch({ type: "teams/error", message: error instanceof Error ? error.message : "Failed to create team" });
      throw error;
    }
  }, [session?.token, loadTeamsHandler]);

  const updateTeamHandler = useCallback(async (contestId: string, teamId: string, body: OrganiserTeamUpsertRequest) => {
    if (!session?.token) {
      dispatch({ type: "teams/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "teams/loading" });

    try {
      await updateOrganiserTeam(teamId, body);
      await loadTeamsHandler(contestId);
    } catch (error) {
      dispatch({ type: "teams/error", message: error instanceof Error ? error.message : "Failed to update team" });
      throw error;
    }
  }, [session?.token, loadTeamsHandler]);

  const deleteTeamHandler = useCallback(async (contestId: string, teamId: string) => {
    if (!session?.token) {
      dispatch({ type: "teams/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "teams/loading" });

    try {
      await deleteOrganiserTeam(teamId);
      await loadTeamsHandler(contestId);
    } catch (error) {
      dispatch({ type: "teams/error", message: error instanceof Error ? error.message : "Failed to delete team" });
      throw error;
    }
  }, [session?.token, loadTeamsHandler]);

  const loadTeamMembersHandler = useCallback(async (contestId: string, teamId: string) => {
    // Team members are typically loaded as part of team details
    // This can be used to refresh members for a specific team if needed
    try {
      await getOrganiserTeamMembers(teamId);
    } catch (error) {
      // Members loading is non-critical, log but don't dispatch error
      console.error("Failed to load team members:", error);
    }
  }, []);

  const addTeamMemberHandler = useCallback(async (contestId: string, teamId: string, body: OrganiserAddUserTeamRequest) => {
    if (!session?.token) {
      dispatch({ type: "teams/error", message: "Not authenticated" });
      return;
    }

    try {
      await addOrganiserTeamMember(teamId, body);
      await loadTeamsHandler(contestId);
    } catch (error) {
      dispatch({ type: "teams/error", message: error instanceof Error ? error.message : "Failed to add team member" });
      throw error;
    }
  }, [session?.token, loadTeamsHandler]);

  const removeTeamMemberHandler = useCallback(async (contestId: string, teamId: string, userId: string) => {
    if (!session?.token) {
      dispatch({ type: "teams/error", message: "Not authenticated" });
      return;
    }

    try {
      await removeOrganiserTeamMember(userId);
      await loadTeamsHandler(contestId);
    } catch (error) {
      dispatch({ type: "teams/error", message: error instanceof Error ? error.message : "Failed to remove team member" });
      throw error;
    }
  }, [session?.token, loadTeamsHandler]);

  const loadMarkingsHandler = useCallback(async (contestId: string, teamId?: string, page?: number) => {
    if (!session?.token) {
      dispatch({ type: "markings/reset" });
      return;
    }

    dispatch({ type: "markings/loading" });

    try {
      const response = await getOrganiserMarkings(contestId, teamId, page);
      dispatch({
        type: "markings/success",
        markings: response.items,
        page: response.page,
        pageSize: response.pageSize,
        totalPages: response.totalPages,
      });
    } catch (error) {
      dispatch({ type: "markings/error", message: error instanceof Error ? error.message : "Failed to load markings" });
    }
  }, [session?.token]);

  const createMarkingHandler = useCallback(async (contestId: string, body: OrganiserMarkingCreateRequest) => {
    if (!session?.token) {
      dispatch({ type: "markings/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "markings/loading" });

    try {
      await createOrganiserMarking(contestId, body);
      // Reload markings after creation
      const response = await getOrganiserMarkings(contestId);
      dispatch({
        type: "markings/success",
        markings: response.items,
        page: response.page,
        pageSize: response.pageSize,
        totalPages: response.totalPages,
      });
    } catch (error) {
      dispatch({ type: "markings/error", message: error instanceof Error ? error.message : "Failed to create marking" });
      throw error;
    }
  }, [session?.token]);

  const updateMarkingHandler = useCallback(async (contestId: string, markingId: string, body: OrganiserMarkingUpdateRequest) => {
    if (!session?.token) {
      dispatch({ type: "markings/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "markings/loading" });

    try {
      await updateOrganiserMarking(markingId, body);
      // Reload markings after update
      const response = await getOrganiserMarkings(contestId);
      dispatch({
        type: "markings/success",
        markings: response.items,
        page: response.page,
        pageSize: response.pageSize,
        totalPages: response.totalPages,
      });
    } catch (error) {
      dispatch({ type: "markings/error", message: error instanceof Error ? error.message : "Failed to update marking" });
      throw error;
    }
  }, [session?.token]);

  const deleteMarkingHandler = useCallback(async (contestId: string, markingId: string) => {
    if (!session?.token) {
      dispatch({ type: "markings/error", message: "Not authenticated" });
      return;
    }

    try {
      await deleteOrganiserMarking(markingId);
      // Reload markings after deletion
      const response = await getOrganiserMarkings(contestId);
      dispatch({
        type: "markings/success",
        markings: response.items,
        page: response.page,
        pageSize: response.pageSize,
        totalPages: response.totalPages,
      });
    } catch (error) {
      dispatch({ type: "markings/error", message: error instanceof Error ? error.message : "Failed to delete marking" });
      throw error;
    }
  }, [session?.token]);

  const loadResultsHandler = useCallback(async (contestId: string) => {
    if (!session?.token) {
      dispatch({ type: "results/reset" });
      return;
    }

    dispatch({ type: "results/loading" });

    try {
      const results = await getContestResults(contestId);
      dispatch({ type: "results/success", results });
    } catch (error) {
      dispatch({ type: "results/error", message: error instanceof Error ? error.message : "Failed to load results" });
    }
  }, [session?.token]);
  const updateCheckpointHandler = useCallback(async (contestId: string, checkpointId: string, body: OrganiserCheckpointUpsertRequest) => {
    if (!session?.token) {
      dispatch({ type: "checkpoints/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "checkpoints/loading" });

    try {
      await updateOrganiserCheckpoint(contestId, checkpointId, body);
      await loadCheckpointsHandler(contestId);
    } catch (error) {
      dispatch({ type: "checkpoints/error", message: error instanceof Error ? error.message : "Failed to update checkpoint" });
      throw error;
    }
  }, [session?.token, loadCheckpointsHandler]);

  const deleteCheckpointHandler = useCallback(async (contestId: string, checkpointId: string) => {
    if (!session?.token) {
      dispatch({ type: "checkpoints/error", message: "Not authenticated" });
      return;
    }

    dispatch({ type: "checkpoints/loading" });

    try {
      await deleteOrganiserCheckpoint(contestId, checkpointId);
      await loadCheckpointsHandler(contestId);
    } catch (error) {
      dispatch({ type: "checkpoints/error", message: error instanceof Error ? error.message : "Failed to delete checkpoint" });
      throw error;
    }
  }, [session?.token, loadCheckpointsHandler]);

  const value = useMemo<OrganiserContextValue>(
    () => ({
      ...state,
      refresh: loadWorkspace,
      selectOrganisation,
      selectContest,
      loadContestDetails,
      createContest: createContestHandler,
      updateContest: updateContestHandler,
      deleteContest: deleteContestHandler,
      loadClasses: loadClassesHandler,
      createClass: createClassHandler,
      updateClass: updateClassHandler,
      deleteClass: deleteClassHandler,
      loadCheckpoints: loadCheckpointsHandler,
      createCheckpoint: createCheckpointHandler,
      updateCheckpoint: updateCheckpointHandler,
      deleteCheckpoint: deleteCheckpointHandler,
      loadTeams: loadTeamsHandler,
      createTeam: createTeamHandler,
      updateTeam: updateTeamHandler,
      deleteTeam: deleteTeamHandler,
      loadTeamMembers: loadTeamMembersHandler,
      addTeamMember: addTeamMemberHandler,
      removeTeamMember: removeTeamMemberHandler,
      loadMarkings: loadMarkingsHandler,
      createMarking: createMarkingHandler,
      updateMarking: updateMarkingHandler,
      deleteMarking: deleteMarkingHandler,
      loadResults: loadResultsHandler,
    }),
    [
      loadWorkspace,
      selectContest,
      selectOrganisation,
      state,
      loadContestDetails,
      createContestHandler,
      updateContestHandler,
      deleteContestHandler,
      loadClassesHandler,
      createClassHandler,
      updateClassHandler,
      deleteClassHandler,
      loadCheckpointsHandler,
      createCheckpointHandler,
      updateCheckpointHandler,
      deleteCheckpointHandler,
      loadTeamsHandler,
      createTeamHandler,
      updateTeamHandler,
      deleteTeamHandler,
      loadTeamMembersHandler,
      addTeamMemberHandler,
      removeTeamMemberHandler,
      loadMarkingsHandler,
      createMarkingHandler,
      updateMarkingHandler,
      deleteMarkingHandler,
      loadResultsHandler,
    ],
  );

  return <OrganiserContext.Provider value={value}>{children}</OrganiserContext.Provider>;
}

export function useOrganiserWorkspace() {
  const context = useContext(OrganiserContext);

  if (!context) {
    throw new Error("useOrganiserWorkspace must be used within OrganiserProvider");
  }

  return context;
}

export { OrganiserContext };
export default OrganiserProvider;