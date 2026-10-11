import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const role = searchParams.get("role") || "startup";
  const cookieStore = await cookies();
  const userId = role === "startup" ? "startup-user" : "admin-user";
  cookieStore.set("simulation_user", userId, { path: "/" });
  redirect("/dashboard");
}
