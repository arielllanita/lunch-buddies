import Logo from "@/components/logo";
import Timer from "@/components/timer";
import { auth_options } from "@/lib/auth_options";
import { getServerSession } from "next-auth";
import dynamic from "next/dynamic";

const UserCart = dynamic(() => import("./user_cart"), { ssr: false });
const ProfileDropDown = dynamic(() => import("./profile_dropdown"), { ssr: false });

export default async function TopNav() {
  const session = await getServerSession(auth_options);

  return (
    <header className="bg-black h-16 px-6 pt-4 pb-3 flex justify-end sm:justify-between">
      <Logo className="hidden sm:block" />

      <div className="flex gap-x-3">
        <Timer className="hidden sm:flex" />
        <ProfileDropDown profile={session!} />
        <UserCart />
      </div>
    </header>
  );
}
