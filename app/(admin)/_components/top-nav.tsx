import ProfileDropDown from "@/components/profile-dropdown";
import Timer from "@/components/timer";
import { auth_options } from "@/lib/auth-options";
import { getServerSession } from "next-auth";

export default async function TopNav() {
  const session = await getServerSession(auth_options);

  return (
    <div className="flex gap-2 pr-6">
      <Timer className="mr-2" />
      <ProfileDropDown profile={session!} />
    </div>
  );
}
