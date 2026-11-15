import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { PublicLandingPage } from "@/components/PublicLandingPage";

export const dynamic = "force-dynamic";

export default async function RootPage() {
  const user = await getCurrentUser();

  if (user) {
    if (user.role === "admin") {
      redirect("/admin");
    }

    if (user.role === "donor") {
      redirect("/donate");
    }

    redirect("/beneficiary");
  }

  return <PublicLandingPage />;
}
