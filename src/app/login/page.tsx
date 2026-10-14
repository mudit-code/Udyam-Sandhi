import { cookies } from "next/headers";
import LoginClient from "./LoginClient";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const cookieStore = await cookies();
  const isLoggedIn = Boolean(cookieStore.get("simulation_user")?.value);

  return <LoginClient isLoggedIn={isLoggedIn} />;
}

