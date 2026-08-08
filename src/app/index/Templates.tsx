"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import TemplateCard from "../../components/TemplateCard";
import Loader from "@/components/Loader";


interface Template {
  _id: string;
  title: string;
  description?: string;
  price: number;
  category: string;
  orientation: string;
  popular: boolean;
  thumbnailUrl: string;
  videoUrl: string;
  sampleUrls: string[];
  createdAt: string;
}

export default function TemplatesShowcase() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        setLoading(true);
        setError(null);

        // Use public API for templates - no authentication required
        const res = await fetch("/api/templates", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Failed to load templates");

        setTemplates(data);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    };

    loadTemplates();
  }, []);

  const featuredTemplates = templates.slice(0, 4);

  return (
    <section id="templates" className="py-16 md:py-24">
      <div className="container mx-auto px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-6">
          Featured <span className="grad-cl">Wedding Invitation</span> Video Templates
        </h2>
        <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-12">
          Choose from our professionally designed Marathi wedding invitation
          video templates. Customize with your details & make it unforgettable.
        </p>

        {loading &&
          <Loader />
          }
        {error && (
          <p className="text-red-600 bg-red-50 border border-red-200 px-4 py-2 rounded-lg">
            {error}
          </p>
        )}

        {!loading && !error && (
          <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {featuredTemplates.map((template) => (
              <TemplateCard key={template._id} template={template} />
            ))}
          </div>
        )}

        <div className="explore-button mt-15">
          <Link href="/templates">
            <i className="fa fa-sign-in-alt"></i> Explore All Templates
          </Link>
        </div>
      </div>
    </section>
  );
}
