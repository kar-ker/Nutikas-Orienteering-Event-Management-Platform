import { OrganiserContestDetailsClient } from "./OrganiserContestDetailsClient";

export default async function OrganiserContestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <OrganiserContestDetailsClient contestId={id} />;
}
