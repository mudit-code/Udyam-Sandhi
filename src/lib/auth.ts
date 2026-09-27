import { cookies } from "next/headers";
import { prisma } from "./prisma";

export async function getSimulationUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("simulation_user")?.value;

  if (!userId) {
    return null;
  }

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

  return user;
}
