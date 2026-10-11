"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function loginSimulationUser(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set("simulation_user", userId, { path: "/" });
  revalidatePath("/");
  redirect("/dashboard");
}

export async function loginWithCredentials(formData: FormData) {
  const email = formData.get("email") as string;
  const roleName = formData.get("role") as string;
  const password = formData.get("password") as string;

  if (!email || !roleName || !password) {
    return { error: "Missing credentials" };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { roles: { include: { role: true } } }
    });

    if (user) {
      if (user.password) {
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return { error: "Invalid email or password" };
        }
      }

      const hasRole = user.roles.some((r: any) => r.role.name === roleName);
      if (!hasRole) {
        return { error: `User does not have the selected role: ${roleName.replace(/_/g, ' ')}` };
      }

      const cookieStore = await cookies();
      cookieStore.set("simulation_user", user.id, { path: "/" });
      revalidatePath("/");
      redirect("/dashboard");
    }
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    // DB offline - fallback to demo simulated login
  }

  // Fallback demo logins when DB is offline or for demo simulation
  let demoUserId = "admin-user";
  if (email.includes("startup") || roleName === "STARTUP") {
    demoUserId = "startup-user";
  } else if (email.includes("owner") || roleName === "CHALLENGE_OWNER") {
    demoUserId = "owner-user";
  } else if (email.includes("pilot") || roleName === "PILOT_MANAGER") {
    demoUserId = "pilot-user";
  } else if (email.includes("procurement") || roleName === "PROCUREMENT_OFFICER") {
    demoUserId = "procurement-user";
  }

  const cookieStore = await cookies();
  cookieStore.set("simulation_user", demoUserId, { path: "/" });
  revalidatePath("/");
  redirect("/dashboard");
}

export async function registerStartupUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const startupName = formData.get("startupName") as string;

  if (!name || !email || !password || !startupName) {
    return { error: "Missing required fields" };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Email is already registered" };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  let role = await prisma.role.findUnique({ where: { name: 'STARTUP' } });
  if (!role) {
    role = await prisma.role.create({ data: { name: 'STARTUP' } });
  }

  const startup = await prisma.startup.create({
    data: {
      name: startupName,
      seededFromReal: false
    }
  });

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      startupId: startup.id,
      roles: {
        create: [{ roleId: role.id }]
      }
    }
  });

  const cookieStore = await cookies();
  cookieStore.set("simulation_user", user.id, { path: "/" });
  revalidatePath("/");
  redirect("/dashboard");
}

export async function logoutSimulationUser() {
  const cookieStore = await cookies();
  cookieStore.set("simulation_user", "", { path: "/", maxAge: 0, expires: new Date(0) });
  cookieStore.delete({ name: "simulation_user", path: "/" });
  
  cookieStore.set("sim_user_id", "", { path: "/", maxAge: 0, expires: new Date(0) });
  cookieStore.delete({ name: "sim_user_id", path: "/" });
  
  revalidatePath("/");
  redirect("/");
}
