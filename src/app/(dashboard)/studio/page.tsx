import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { DepartmentAdminApprovalsClient } from "@/components/studio/DepartmentAdminApprovalsClient";
import { ChallengeStudioClient } from "@/components/studio/ChallengeStudioClient";

export const dynamic = "force-dynamic";

export default async function StudioDashboard({
  searchParams
}: {
  searchParams?: Promise<{ notice?: string }>;
}) {
  const user = await getSimulationUser();
  if (!user) redirect("/");

  const { notice } = (await searchParams) || {};

  const challenges = await prisma.challenge.findMany({
    where: { departmentId: user.departmentId || undefined },
    select: {
      id: true,
      title: true,
      domain: true,
      status: true,
      returnRemarks: true,
      createdAt: true,
      owner: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' }
  });

  const isDeptAdmin = user.roles.some((r: any) => ['DEPARTMENT_ADMIN', 'ADMIN'].includes(r.role?.name));
  const isOwner = !isDeptAdmin && user.roles.some((r: any) => r.role?.name === 'CHALLENGE_OWNER');

  // =========================================================================
  // VIEW FOR DEPARTMENT ADMIN (Approver / Statutory Oversight)
  // =========================================================================
  if (isDeptAdmin) {
    return (
      <DepartmentAdminApprovalsClient 
        challenges={challenges} 
        notice={notice} 
      />
    );
  }

  // =========================================================================
  // VIEW FOR CHALLENGE OWNER (Authoring Studio - Tabular Layout)
  // =========================================================================
  return (
    <ChallengeStudioClient 
      challenges={challenges}
      isOwner={isOwner}
    />
  );
}
