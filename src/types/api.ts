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
