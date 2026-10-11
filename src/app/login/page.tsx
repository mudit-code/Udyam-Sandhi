import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import LoginClient from "./LoginClient";

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: Promise<{ switch?: string }>;
}) {
  const resolved = searchParams ? await searchParams : undefined;
  const user = await getSimulationUser();
  
  if (user && !resolved?.switch) {
    redirect("/dashboard");
  }

  return <LoginClient />;
}
