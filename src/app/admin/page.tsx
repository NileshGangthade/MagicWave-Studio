"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";


import AdminNavbar from "@/components/admin/AdminNavbar";
import OrdersTable from "@/components/admin/OrdersTable";
import TemplatesTable from "@/components/admin/TemplatesTable";
import { Order, TemplateDoc } from "@/types/admin";


export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<"orders" | "templates">("orders");
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [templates, setTemplates] = useState<TemplateDoc[]>([]);
  const [error, setError] = useState<string | null>(null);

  

  useEffect(() => {
    const tab = searchParams?.get("tab");
    if (tab === "orders" || tab === "templates") {
      setActiveTab(tab);
    } else {
      router.replace("/admin?tab=orders"); // default
    }
  }, [searchParams, router]);


  useEffect(() => {
    if (status === "loading") return;
    if (!session) return;
    if (!session.isAdmin) {
      signOut({ redirect: false });
      router.push("/");
    }
  }, [session, status, router]);

  useEffect(() => {
    if (!session?.isAdmin) return;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        if (activeTab === "orders") {
          const res = await fetch("/api/admin/orders", { cache: "no-store" });
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error || "Failed to load orders");
          setOrders(data);
        } else {
          const res = await fetch("/api/admin/templates", { cache: "no-store" });
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error || "Failed to load templates");
          setTemplates(data);
        }
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [activeTab, session?.isAdmin]);

  if (status === "loading") {
    return <div className="text-center mt-10">Loading...</div>;
  }

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center mt-30">
        <button
          onClick={() => signIn("google")}
          className="flex items-center space-x-2 bg-white border border-gray-300 rounded-full px-6 py-2 shadow hover:shadow-md transition"
        >
          <Image
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
            width={20}
            height={20}
          />
          <span className="text-gray-700 font-medium">Sign in with Google</span>
        </button>
        <p className="text-sm text-red-600 bg-red-50 border mt-10 border-red-200 px-4 py-2 mx-2 rounded-full text-center">
          ⚠️ Only authorized admin accounts are allowed to access this panel.
        </p>
      </div>
    );
  }

  if (!session.isAdmin) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center z-50 w-[100]">
          <div className="p-6 rounded-2xl shadow-xl text-center w-full max-w-md">
            <h2 className="text-2xl font-bold text-red-600 mb-3">🚫 Access Denied</h2>
            <p className="text-gray-700 mb-5">You are not authorized to view this page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
   <AdminNavbar activeTab={activeTab} />


      {error && (
        <div className="mb-4 rounded-lg bg-red-50 text-red-700 border border-red-200 px-4 py-2">
          {error}
        </div>
        
      )}
      {activeTab === "orders" && (
        <OrdersTable
          data={orders}
          loading={loading}
          onChange={async (id, update) => {
            const prev = orders;
            setOrders((cur) => cur.map((o) => (o._id === id ? { ...o, ...update } : o)));
            try {
              const res = await fetch("/api/admin/orders", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, ...update }),
              });
              if (!res.ok) throw new Error("Update failed");
            } catch (e) {
              setOrders(prev);
              setError((e as Error).message);
            }
          }}
          onDelete={async (id) => {
            const prev = orders;
            setOrders((cur) => cur.filter((o) => o._id !== id));
            try {
              const res = await fetch(`/api/admin/orders?id=${id}`, { method: "DELETE" });
              if (!res.ok) throw new Error("Delete failed");
            } catch (e) {
              setOrders(prev);
              setError((e as Error).message);
            }
          }}
        />
      )}

      {activeTab === "templates" && (
        <TemplatesTable
          data={templates}
          loading={loading}
          onChange={async (id, update) => {
            const prev = templates;
            setTemplates((cur) => cur.map((t) => (t._id === id ? { ...t, ...update } : t)));
            try {
              const res = await fetch("/api/admin/templates", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, ...update }),
              });
              if (!res.ok) throw new Error("Update failed");
            } catch (e) {
              setTemplates(prev);
              setError((e as Error).message);
            }
          }}
          onDelete={async (id) => {
            const prev = templates;
            setTemplates((cur) => cur.filter((t) => t._id !== id));
            try {
              const res = await fetch(`/api/admin/templates?id=${id}`, { method: "DELETE" });
              if (!res.ok) throw new Error("Delete failed");
            } catch (e) {
              setTemplates(prev);
              setError((e as Error).message);
            }
          }}
        />
      )}

    </div>
  );
}

