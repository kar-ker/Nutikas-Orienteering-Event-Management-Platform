import { getContest } from "@/lib/api/contestsService";
import ContestDetailsClient from "./ContestDetailsClient";

type Props = { params: Promise<{ id: string }> };

export default async function ContestDetailsPage({ params }: Props) {
  const { id } = await params;
  const contest = await getContest(id);

  return <ContestDetailsClient contest={contest} />;
}