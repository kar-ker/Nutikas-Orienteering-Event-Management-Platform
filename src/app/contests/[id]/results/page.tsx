import { getContest, getContestResults } from "@/lib/api/contestsService";
import ContestResultsClient from "./ContestResultsClient";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ContestResultsPage({ params }: Props) {
  const { id } = await params;
  const [contest, results] = await Promise.all([getContest(id), getContestResults(id)]);

  return <ContestResultsClient contest={contest} results={results} />;
}