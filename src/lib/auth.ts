import { cookies } from "next/headers";
import { cache } from "react";
import { prisma } from "./prisma";
import type { Prisma } from "@prisma/client";

export type SimulationUser = Prisma.UserGetPayload<{
  include: {
    roles: {
      include: {
        role: true;
      };
    };
    department: true;
    startup: true;
  };
}>;

export const MOCK_USERS: Record<string, any> = {
  "startup-user": {
    id: "startup-user",
    name: "Astra Robotics",
    email: "startup@example.com",
    roles: [{ roleId: "r-startup", role: { name: "STARTUP" } }],
    department: null,
    startupId: "demo-startup-id",
    startup: {
      id: "demo-startup-id",
      name: "Astra Robotics Pvt Ltd",
      trlLevel: 7,
      sector: "DEFENCE_AND_AEROSPACE",
    },
  },
  "admin-user": {
    id: "admin-user",
    name: "Dr. Rajesh Sharma",
    email: "admin@gov.in",
    roles: [
      { roleId: "r-admin", role: { name: "DEPARTMENT_ADMIN" } },
    ],
    department: { id: "demo-dept-id", name: "Ministry of Electronics & IT" },
    startup: null,
  },
  "owner-user": {
    id: "owner-user",
    name: "Sanjay Kumar",
    email: "owner@gov.in",
    roles: [{ roleId: "r-owner", role: { name: "CHALLENGE_OWNER" } }],
    department: { id: "demo-dept-id", name: "Ministry of Electronics & IT" },
    startup: null,
  },
  "pilot-user": {
    id: "pilot-user",
    name: "Vikram Malhotra",
    email: "pilot@gov.in",
    roles: [{ roleId: "r-pilot", role: { name: "PILOT_MANAGER" } }],
    department: { id: "demo-dept-id", name: "Ministry of Electronics & IT" },
    startup: null,
  },
  "procurement-user": {
    id: "procurement-user",
    name: "Ananya Iyer",
    email: "procurement@gov.in",
    roles: [{ roleId: "r-procurement", role: { name: "PROCUREMENT_OFFICER" } }],
    department: { id: "demo-dept-id", name: "Ministry of Electronics & IT" },
    startup: null,
  },
};

export const getSimulationUser = cache(async (): Promise<SimulationUser | null> => {
  const cookieStore = await cookies();
  const userId = cookieStore.get("simulation_user")?.value;

  if (!userId) {
    return null;
  }

  // Fast-path for simulated demo personas (instant resolution, 0ms DB latency)
  if (MOCK_USERS[userId]) {
    return MOCK_USERS[userId] as unknown as SimulationUser;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
        department: true,
        startup: true,
      },
    });

    if (user) return user;
  } catch (error) {
    // Database offline or query error - fallback to simulation mock
  }

  return (
    (MOCK_USERS[userId] ||
    Object.values(MOCK_USERS).find((u) => u.email === userId) ||
    MOCK_USERS["admin-user"]) as unknown as SimulationUser
  );
});
