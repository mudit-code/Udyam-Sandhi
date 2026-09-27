import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import LoginClient from "./LoginClient";

export default async function LoginPage() {
  const user = await getSimulationUser();
  
  if (user) {
    redirect("/dashboard");
  }

  return <LoginClient />;
}
