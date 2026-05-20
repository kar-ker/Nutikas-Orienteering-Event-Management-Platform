import { getContest } from "@/lib/api/contestsService";
import ContestMapClient from "./ContestMapClient";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ContestMapPage({ params }: Props) {
  const { id } = await params;
  const contest = await getContest(id);

  return <ContestMapClient contest={contest} />;
}