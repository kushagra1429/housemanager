import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { LayoutDashboard, Users, UsersRound, CalendarDays, Wallet, Settings, Bell, Search } from "lucide-react";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Household Manager - Prime",
  description: "Modern dashboard to manage household helpers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[var(--color-background)] min-h-screen text-gray-800`}>
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <aside className="w-64 bg-white/60 backdrop-blur-md border-r border-[var(--color-border)] hidden md:flex flex-col py-6">
            <div className="px-6 flex items-center gap-2 mb-10">
              <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)] flex items-center justify-center text-white font-bold">
                H
              </div>
              <span className="text-xl font-bold tracking-tight text-gray-900">HouseManage</span>
            </div>

            <nav className="flex-1 px-4 space-y-1">
              <Link href="/" className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[var(--color-primary)]/10 text-[var(--color-primary)] font-medium">
                <LayoutDashboard size={18} />
                Dashboard
              </Link>
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 cursor-pointer transition-colors">
                <Users size={18} />
                Helpers
              </div>
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 cursor-pointer transition-colors">
                <CalendarDays size={18} />
                Attendance
              </div>
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 cursor-pointer transition-colors">
                <Wallet size={18} />
                Payments
              </div>
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 cursor-pointer transition-colors">
                <Settings size={18} />
                Settings
              </div>
            </nav>
          </aside>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col h-screen overflow-hidden">
            {/* Top Navigation */}
            <header className="h-20 bg-white/60 backdrop-blur-md border-b border-[var(--color-border)] flex items-center justify-between px-8 shrink-0">
              <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 w-96 relative focus-within:ring-2 focus-within:ring-primary/20">
                <Search size={18} className="text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Search..." 
                  className="bg-transparent border-none outline-none ml-2 text-sm w-full"
                />
              </div>
              
              <div className="flex items-center gap-4">
                <button className="text-gray-400 hover:text-gray-600 transition-colors">
                  <Bell size={20} />
                </button>
                <div className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden cursor-pointer shadow-sm border border-white">
                  <img src="https://api.dicebear.com/7.x/notionists/svg?seed=admin" alt="Admin" className="w-full h-full object-cover bg-white" />
                </div>
              </div>
            </header>

            {/* Scrollable Content */}
            <main className="flex-1 overflow-y-auto p-8">
              <div className="max-w-6xl mx-auto">
                {children}
              </div>
            </main>
          </div>
        </div>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
