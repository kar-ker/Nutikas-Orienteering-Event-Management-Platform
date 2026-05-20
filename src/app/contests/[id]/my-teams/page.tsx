"use client";

import React from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { colors } from "@/lib/styleConfig";
import MyTeamsPageClient from "./MyTeamsPageClient";

export default async function MyTeamsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireAuth>
      <MyTeamsPageClient contestId={id} />
    </RequireAuth>
  );
}
