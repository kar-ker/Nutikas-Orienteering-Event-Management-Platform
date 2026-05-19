import Link from "next/link";
import { getContests } from "@/lib/api/contestsService";
import { colors, patterns } from "@/lib/styleConfig";
import type { ContestListItem } from "@/types/api";

async function ContestsList() {
  let contests: ContestListItem[] = [];
  let error: string | null = null;

  try {
    contests = await getContests();
  } catch (err) {
    error = err instanceof Error ? err.message : "Failed to load contests";
  }

  const now = new Date();

  // Filter contests that are visible and not finished
  const visibleContests = contests.filter((contest) => {
    const visibleFromDate = new Date(contest.visibleFrom);
    const openToDate = new Date(contest.openTo);
    return visibleFromDate <= now;
  });

  // Separate ongoing and past contests
  const ongoingContests = visibleContests.filter((contest) => {
    const openFromDate = new Date(contest.openFrom);
    const openToDate = new Date(contest.openTo);
    return openFromDate <= now && now <= openToDate;
  });

  const upcomingContests = visibleContests.filter((contest) => {
    const openFromDate = new Date(contest.openFrom);
    return openFromDate > now;
  });

  const pastContests = visibleContests.filter((contest) => {
    const openToDate = new Date(contest.openTo);
    return openToDate < now;
  });

  const ContestCard = ({ contest, status }: { contest: ContestListItem; status: "ongoing" | "upcoming" | "past" }) => {
    const statusConfig = {
      ongoing: colors.status.ongoing,
      upcoming: colors.status.upcoming,
      past: colors.status.past,
    };

    const statusLabels = {
      ongoing: "Ongoing",
      upcoming: "Upcoming",
      past: "Finished",
    };

    const config = statusConfig[status];
    return (
      <Link href={`/contests/${contest.id}`}>
        <div
          className={`border rounded-lg p-6 transition-all hover:shadow-lg cursor-pointer ${config.background} ${config.border} ${config.text}`}
        >
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-xl font-semibold flex-1 pr-4">{contest.name}</h3>
            <span className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap ${config.badge}`}>
              {statusLabels[status]}
            </span>
          </div>

          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium">Opens:</span> {new Date(contest.openFrom).toLocaleDateString()}
            </div>
            <div>
              <span className="font-medium">Closes:</span> {new Date(contest.openTo).toLocaleDateString()}
            </div>
            {contest.isOpenForParticipation && (
              <div className="mt-4 pt-4 border-t border-current border-opacity-20">
                <span className="inline-block px-2 py-1 text-xs font-semibold bg-opacity-20 rounded">
                  Open for Registration
                </span>
              </div>
            )}
          </div>
        </div>
      </Link>
    );
  };

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-12">
        <div className={`${colors.alert.error.background} border ${colors.alert.error.border} rounded-lg p-6 ${colors.alert.error.text}`}>
          <p>Error loading contests: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-12">
      <h1 className={`text-4xl font-bold ${colors.text.primary} mb-12 text-center`}>Contests</h1>

      {ongoingContests.length > 0 && (
        <div className="mb-12">
          <h2 className={`text-2xl font-bold ${colors.status.ongoing.heading} mb-6`}>Ongoing Contests</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ongoingContests.map((contest) => (
              <ContestCard key={contest.id} contest={contest} status="ongoing" />
            ))}
          </div>
        </div>
      )}

      {upcomingContests.length > 0 && (
        <div className="mb-12">
          <h2 className={`text-2xl font-bold ${colors.status.upcoming.heading} mb-6`}>Upcoming Contests</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingContests.map((contest) => (
              <ContestCard key={contest.id} contest={contest} status="upcoming" />
            ))}
          </div>
        </div>
      )}

      {pastContests.length > 0 && (
        <div className="mb-12">
          <h2 className={`text-2xl font-bold ${colors.status.past.heading} mb-6`}>Past Contests</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pastContests.map((contest) => (
              <ContestCard key={contest.id} contest={contest} status="past" />
            ))}
          </div>
        </div>
      )}

      {contests.length === 0 && (
        <div className="text-center py-12">
          <p className={`${colors.text.secondary} text-lg`}>No contests available at the moment.</p>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <div className={`flex flex-col flex-1 ${colors.background.primary}`}>
      <main className="flex-1 w-full">
        <ContestsList />
      </main>
    </div>
  );
}
