import type { ContestResultTeam } from "@/types/api";

export function getContestResultDurationMs(team: ContestResultTeam): number | null {
  if (!team.startDT || !team.finishDT) {
    return null;
  }

  return Math.max(0, new Date(team.finishDT).getTime() - new Date(team.startDT).getTime());
}

export function sortContestResultTeams(left: ContestResultTeam, right: ContestResultTeam): number {
  if (left.finalScore !== right.finalScore) {
    return right.finalScore - left.finalScore;
  }

  const leftDuration = getContestResultDurationMs(left);
  const rightDuration = getContestResultDurationMs(right);

  if (leftDuration !== null && rightDuration !== null && leftDuration !== rightDuration) {
    return leftDuration - rightDuration;
  }

  if (leftDuration === null && rightDuration !== null) {
    return 1;
  }

  if (leftDuration !== null && rightDuration === null) {
    return -1;
  }

  if (left.score !== right.score) {
    return right.score - left.score;
  }

  if (left.bonus !== right.bonus) {
    return right.bonus - left.bonus;
  }

  if (left.penalty !== right.penalty) {
    return left.penalty - right.penalty;
  }

  return left.name.localeCompare(right.name);
}