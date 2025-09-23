"use client";

import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import { Package, FileText, Upload } from "lucide-react";

type Tab = "orders" | "templates" | "upload";

type Props = {
  activeTab: Tab;
};

export default function AdminNavbar({ activeTab }: Props) {
  return (
    <div className="flex justify-between items-center mb-6 px-6 mt-6">
      {/* Tabs */}
      <div className="flex gap-2 items-center">
        <Link href="/admin?tab=orders" className={`flex items-center px-4 py-2 rounded-full border ${activeTab === "orders" ? "bg-white text-black" : "search-bt text-white"}`}>
          <Package className="h-5 w-5" />
          <span className="ml-2 hidden sm:inline">Orders</span>
        </Link>

        <Link href="/admin?tab=templates" className={`flex items-center px-4 py-2 rounded-full border ${activeTab === "templates" ? "bg-white text-black" : "search-bt text-white"}`}>
          <FileText className="h-5 w-5" />
          <span className="ml-2 hidden sm:inline">Templates</span>
        </Link>

        <Link href="/upload" className={`flex items-center px-4 py-2 rounded-full border ${activeTab === "upload" ? "bg-white text-black" : "search-bt text-white"}`}>
          <Upload className="h-5 w-5" />
          <span className="ml-2 hidden sm:inline">Upload</span>
        </Link>
      </div>

      {/* Logout */}
      <button
        onClick={() => signOut()}
        className="flex items-center space-x-2 bg-white border border-gray-300 rounded-full px-8 py-2 shadow hover:shadow-md transition"
      >
        <Image src="/images/logout.png" alt="Logout" width={20} height={20} />
        <span className="text-gray-700 font-medium hidden sm:inline">Logout</span>
      </button>
    </div>
  );
}
