import { checkCuttOffTime } from "@/actions/services/order";
import { auth_options } from "@/lib/auth-options";
import { getServerSession } from "next-auth";
import ClosedPantry from "../_components/closed-pantry";
import PageClient from "./page.client";

export default async function Employee() {
  const session = await getServerSession(auth_options);

  const isPantryOpen = await checkCuttOffTime();

  if (!isPantryOpen) {
    return <ClosedPantry />;
  }

  return (
    <main className="pb-14">
      <div className="px-5 sm:px-16 py-10">
        <h1 className="text-4xl">Good morning, {session?.user.first_name}!</h1>
        <p className="text-lg">What&apos;s your food mood today?</p>
      </div>

      <PageClient />
    </main>
  );
}
