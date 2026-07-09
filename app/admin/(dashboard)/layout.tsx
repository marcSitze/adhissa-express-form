import { getAdminSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import logoImg from "@/public/logo.png";
import LogoutButton from "./LogoutButton";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen flex flex-col w-full text-white bg-transparent">
      {/* Header Bar */}
      <header className="w-full bg-[#001c0c]/90 backdrop-blur-md border-b border-[#166a45]/30 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto h-16 px-4 md:px-6 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8 bg-[#004927] rounded-full flex items-center justify-center overflow-hidden border border-[#166a45]/60 shadow-sm">
              <Image
                src={logoImg}
                alt="Adhissa Express Logo"
                fill
                sizes="32px"
                className="object-cover p-0.5"
                priority
              />
            </div>
            <div>
              <Link href="/admin" className="font-bold text-sm md:text-base tracking-wide hover:text-green-300 transition-colors">
                Adhissa Express NextGen Scholars
              </Link>
              <div className="text-[10px] text-green-200/50 -mt-0.5">Admin Management Dashboard</div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-4">
            <Link 
              href="/" 
              target="_blank" 
              className="text-xs font-medium text-green-200/60 hover:text-white transition-colors"
            >
              View Public Form
            </Link>
            <div className="w-px h-4 bg-[#166a45]/40" />
            <LogoutButton />
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
