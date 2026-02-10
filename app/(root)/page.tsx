import Footer from "@/components/footer";
import LoginForm from "./_components/login-form";
import Image from "next/image";
import { getServerSession } from "next-auth";
import { auth_options } from "@/lib/auth-options";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getServerSession(auth_options);

  if (session) {
    redirect("/homepage");
  }

  return (
    <div className="h-screen relative">
      <Image
        src="/images/bowl-noodles-with-green-leaf.png"
        fill
        priority
        className="object-cover sm:object-fill"
        quality={75}
        alt="Background"
      />
      <div className="relative h-full flex flex-col justify-center items-center gap-2">
        <div className="relative h-[82px] w-full sm:w-[440px]">
          <Image
            src="/images/logo-lunch-buddies.png"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-contain"
            alt="Logo"
          />
        </div>
        <LoginForm />
      </div>
      <Footer className="fixed bottom-0 w-full" />
    </div>
  );
}
