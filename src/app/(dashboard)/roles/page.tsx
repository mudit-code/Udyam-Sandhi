import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { RolesManagementClient } from "./RolesManagementClient";

export default async function RolesPage() {
  const user = await getSimulationUser();
  if (!user) redirect("/login");

  const isDeptAdmin = user.roles.some((r: any) => r.role.name === 'DEPARTMENT_ADMIN');
  if (!isDeptAdmin) {
    redirect("/dashboard");
  }

  // Load department and its officers
  const department = user.departmentId 
    ? await prisma.department.findUnique({
        where: { id: user.departmentId }
      })
    : null;

  // Fetch users in this department (or all gov users if department not set)
  const users = await prisma.user.findMany({
    where: user.departmentId ? { departmentId: user.departmentId } : {},
    include: {
      roles: {
        include: { role: true }
      }
    },
    orderBy: { name: 'asc' }
  });

  const formattedUsers = users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    roles: u.roles.map(r => r.role.name)
  }));

  return (
    <RolesManagementClient
      departmentName={department?.name || "Department Administration"}
      users={formattedUsers}
      currentUserId={user.id}
    />
  );
}
