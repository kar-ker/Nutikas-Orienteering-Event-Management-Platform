export type ApiMessage = {
  messages?: string[] | null;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  email: string;
  password: string;
  firstname?: string | null;
  lastname?: string | null;
};

export type RefreshTokenInput = {
  jwt: string;
  refreshToken: string;
};

export type LogoutInput = {
  refreshToken: string;
};

export type JwtResponse = {
  token: string;
  refreshToken: string;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
};

// --- Student contest types ---
export type ContestListItem = {
  id: string;
  name: string;
  visibleFrom: string;
  openFrom: string;
  openTo: string;
  isOpenForParticipation: boolean;
  hasResults: boolean;
};

export type ContestClass = {
  id: string;
  name: string;
  orderNr: number;
  duration: number; // seconds
  maxDuration?: number | null; // seconds
};

export type ContestDetails = {
  id: string;
  name: string;
  openFrom: string;
  openTo: string;
  contestClasses: ContestClass[];
};

export type ContestResultTeam = {
  id: string;
  name: string;
  memberNames: string;
  contestClassId: string;
  contestClassName: string;
  contestClassOrderNr: number;
  startDT: string | null;
  finishDT: string | null;
  score: number;
  bonus: number;
  penalty: number;
  finalScore: number;
};

export type ContestResults = {
  contest: ContestListItem;
  teams: ContestResultTeam[];
};

export type OrganisationItem = {
  id: string;
  organisationName: string | null;
};

export type OrganiserContestDetails = {
  id: string;
  name: string | null;
  visibleFrom: string;
  openFrom: string;
  openTo: string;
  bonusTimeStart?: string | null;
  bonusTimeEnd?: string | null;
  bonusPerMarking: number;
  organisationId: string;
  organisationName: string | null;
};

export type OrganiserContestUpsertRequest = {
  name: string;
  visibleFrom: string;
  openFrom: string;
  openTo: string;
  bonusTimeStart?: string | null;
  bonusTimeEnd?: string | null;
  bonusPerMarking: number;
  organisationId: string;
};

export type OrganiserContestClass = {
  id: string;
  contestId: string;
  name: string;
  orderNr: number;
  duration: number; // seconds
  maxDuration?: number | null; // seconds
  overDurationUnit: number;
  overDurationPenalty: number;
};

export type OrganiserContestClassUpsertRequest = {
  name: string;
  orderNr: number;
  duration: number;
  maxDuration?: number | null;
  overDurationUnit: number;
  overDurationPenalty: number;
};

export type OrganiserCheckpoint = {
  id: string;
  contestId: string;
  cpid: string;
  cpCode: string;
  checkPointType: number;
  score: number;
  lat?: string | null;
  lon?: string | null;
};

export type OrganiserCheckpointUpsertRequest = {
  cpid: string;
  cpCode: string;
  checkPointType: number;
  score: number;
  lat?: string | null;
  lon?: string | null;
};

// Organiser related types
export type OrganiserTeamMember = {
  userTeamId: string;
  userId: string;
  email: string | null;
};

export type OrganiserTeamDetails = {
  id: string;
  name: string | null;
  memberNames: string | null;
  contestId: string;
  contestClassId: string;
  contestClassName: string | null;
  createdDT: string;
  startDT: string | null;
  finishDT: string | null;
  score: number;
  bonus: number;
  penalty: number;
  finalScore: number;
  members: OrganiserTeamMember[];
};

export type OrganiserTeamUpsertRequest = {
  name: string;
  memberNames: string;
  contestClassId: string;
  startDT?: string | null;
  finishDT?: string | null;
  score: number;
  bonus: number;
  penalty: number;
  finalScore: number;
};

export type OrganiserUserTeamItem = {
  id: string;
  userId: string;
  email: string | null;
  teamId: string;
};

export type OrganiserAddUserTeamRequest = {
  email: string;
};

export type OrganiserMarkingListItem = {
  id: string;
  dt: string;
  markingType: number;
  score: number;
  lat: string | null;
  lon: string | null;
  checkPointId: string;
  checkPointCPID: string | null;
  checkPointCPCode: string | null;
  checkPointType: number;
  userTeamId: string;
  teamId: string;
  teamName: string | null;
};

export type OrganiserMarkingDetails = {
  id: string;
  dt: string;
  markingType: number;
  score: number;
  lat: string | null;
  lon: string | null;
  checkPointId: string;
  checkPointCPID: string | null;
  checkPointCPCode: string | null;
  checkPointType: number;
  userTeamId: string;
  teamId: string;
  teamName: string | null;
  contestId: string;
  contestName: string | null;
};

export type OrganiserMarkingCreateRequest = {
  checkPointId: string;
  dt?: string;
  lat?: string | null;
  lon?: string | null;
};

export type OrganiserMarkingUpdateRequest = {
  dt: string;
  lat?: string | null;
  lon?: string | null;
  markingType: number;
  score: number;
  checkPointId: string;
  userTeamId: string;
};

export type PagedResponse<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type UserTeamListItem = {
  id: string; // userTeam id
  teamId: string;
  teamName: string;
  memberNames: string;
  contestClassId: string;
  contestClassName: string;
  startDT: string | null;
  finishDT: string | null;
  finalScore: number;
};

export type MarkingListItem = {
  id: string;
  dt: string;
  checkPointId: string;
  checkPointCPID: string;
  checkPointCPCode: string;
  checkPointType: number;
  score: number;
  lat?: string | null;
  lon?: string | null;
};

export type UserTeamActivation = {
  userTeamId: string;
  teamName: string;
  contestId: string;
  contestName: string;
  contestClassName: string;
  startDT: string | null;
  finishDT: string | null;
  score: number;
  bonus: number;
  penalty: number;
  finalScore: number;
  markings: MarkingListItem[];
};

export type MarkingResponse = {
  statusOk: boolean;
  statusCode: number;
  message?: string | null;
  result?: UserTeamActivation | null;
};

export type TeamRegistrationRequest = {
  teamName: string;
  teamMembers: string;
  contestClassId: string;
};

export type OrganizerCheckPointDetails = {
  id: string;
  contestId: string;
  cpid: string;
  cpCode: string;
  checkPointType: number;
  score: number;
  lat?: string | null;
  lon?: string | null;
};

export type MarkingRequest = {
  checkPointId: string;
  userTeamId: string;
  lat?: string | null;
  lon?: string | null;
  dt?: string | null;
};
