import { getSimulationUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import RegisterClient from "./RegisterClient";

export default async function RegisterPage() {
  const user = await getSimulationUser();
  
  if (user) {
    redirect("/dashboard");
  }

  return <RegisterClient />;
}
