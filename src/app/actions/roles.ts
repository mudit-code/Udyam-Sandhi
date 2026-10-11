"use server";

import { prisma } from "@/lib/prisma";
import { getSimulationUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

/**
 * Assign or update a role for a department member.
 * Enforces Segregation of Duties (SoD):
 * A user cannot simultaneously be Pilot Manager and Procurement Officer.
 */
export async function assignDepartmentRole(targetUserId: string, roleName: 'CHALLENGE_OWNER' | 'PILOT_MANAGER' | 'PROCUREMENT_OFFICER', action: 'add' | 'remove') {
  const currentUser = await getSimulationUser();
  if (!currentUser || !currentUser.roles.some((r: any) => r.role.name === 'DEPARTMENT_ADMIN')) {
    return { success: false, error: "Unauthorized: Only Department Admins can assign roles." };
  }

  const targetUser = await prisma.user.findUnique({
    where: { id: targetUserId },
    include: { roles: { include: { role: true } } }
  });

  if (!targetUser) {
    return { success: false, error: "User not found." };
  }

  // Ensure target user belongs to same department (or current admin has authority)
  if (currentUser.departmentId && targetUser.departmentId && currentUser.departmentId !== targetUser.departmentId) {
    return { success: false, error: "Cannot modify users from another department." };
  }

  const role = await prisma.role.findUnique({
    where: { name: roleName }
  });

  if (!role) {
    return { success: false, error: `Role ${roleName} does not exist.` };
  }

  if (action === 'add') {
    const existingRoles = targetUser.roles.map(r => r.role.name);

    // Segregation of Duties (SoD) Rule:
    // A Pilot Manager cannot simultaneously be a Procurement Officer (approver cannot authorize payments)
    if (roleName === 'PILOT_MANAGER' && existingRoles.includes('PROCUREMENT_OFFICER')) {
      return { 
        success: false, 
        error: "SoD Violation: An officer cannot simultaneously hold Pilot Manager and Procurement Officer roles." 
      };
    }
    if (roleName === 'PROCUREMENT_OFFICER' && existingRoles.includes('PILOT_MANAGER')) {
      return { 
        success: false, 
        error: "SoD Violation: A Pilot Manager cannot be assigned Procurement Officer role without first revoking Pilot Manager." 
      };
    }

    // Check if already assigned
    const alreadyHas = targetUser.roles.some(r => r.roleId === role.id);
    if (!alreadyHas) {
      await prisma.userRole.create({
        data: {
          userId: targetUserId,
          roleId: role.id
        }
      });
    }
  } else {
    // Action is remove
    await prisma.userRole.deleteMany({
      where: {
        userId: targetUserId,
        roleId: role.id
      }
    });
  }

  revalidatePath("/roles");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function getCurrentUserRolesAction() {
  const currentUser = await getSimulationUser();
  if (!currentUser) return [];
  return currentUser.roles.map((r: any) => r.role.name);
}
