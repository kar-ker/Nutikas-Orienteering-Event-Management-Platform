import React from "react";
import { getContest } from "@/lib/api/contestsService";
import RegisterForm from "./RegisterForm";
import { colors } from "@/lib/styleConfig";

type Props = { params: Promise<{ id: string }> };

export default async function RegisterPage({ params }: Props) {
  const { id } = await params;
  const contest = await getContest(id);

  return (
    <div className="p-6">
      <h1 className={`text-2xl font-semibold mb-4 ${colors.text.primary}`}>Register team — {contest.name}</h1>
      <RegisterForm contest={contest} />
    </div>
  );
}
