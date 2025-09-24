"use client";

import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorBoundary from "@/components/ErrorBoundary";
import Image from "next/image";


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

export default function TemplateDetails() {
  const router = useRouter();
  const { id } = useParams();
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`/api/templates/${id}`);
        if (!res.ok) {
          throw new Error(`Template not found (${res.status})`);
        }

        const data = await res.json();
        setTemplate(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load template");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchTemplate();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading template..." />
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Template Not Found</h2>
          <p className="text-gray-600 mb-6">{error || "The template you're looking for doesn't exist."}</p>
          <Button onClick={() => router.push("/templates")}>
            Browse All Templates
          </Button>
        </div>
      </div>
    );
  }

  return (
    <section className="py-2 min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-1 max-w-7xl">

        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="mb-8 mt-5 text-sm font-medium text-gray-600 hover:text-pink-600 transition"
        >
          ← Back to Templates
        </button>
        <h1 className="text-3xl md:text-4xl font-bold mb-15 text-center">
          Marathi <span className="grad-cl">Wedding Invitation</span> Video Template
        </h1>

        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* --- Left: Video Preview --- */}
          <div className="space-y-6">
            <div className="rounded-2xl shadow-xl overflow-hidden relative w-full bg-gray-100">
              <video
                src={template.videoUrl}
                controls
                className="w-full h-auto max-h-[70vh] object-contain"
                poster={template.thumbnailUrl}
                preload="metadata"
              />
            </div>

            {/* Sample Images */}
            {template.sampleUrls && template.sampleUrls.length > 0 && (
              <div className="rounded-2xl shadow-xl p-6 bg-white">
                <h3 className="text-xl font-semibold mb-4">Sample Images</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {template.sampleUrls.map((url, index) => (
                    <motion.div
                      key={index}
                      className="aspect-square rounded-lg overflow-hidden bg-gray-100"
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="relative w-full h-64">
                        <Image
                          src={url}
                          alt={`Sample ${index + 1}`}
                          fill
                          className="object-cover rounded-lg"
                        />
                      </div>

                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* --- Right: Template Info --- */}
          <div className="rounded-2xl shadow-xl p-8 bg-white">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm grad-cl font-medium uppercase tracking-wide">
                {template.category}
              </span>
              {template.popular && (
                <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-1 rounded-full">
                  Popular
                </span>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              {template.title}
            </h1>

            {template.description && (
              <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                {template.description}
              </p>
            )}

            <p className="text-gray-600 mb-8">
              Elegant {template.category.toLowerCase()} wedding invitation template.
              Fully customizable with your details, colors, and theme.
            </p>

            {/* Price */}
            <div className="flex items-center mb-8 p-4 bg-gray-50 rounded-lg">
              <span className="text-3xl font-bold text-gray-900">
                ₹{template.price}
              </span>
              <span className="ml-3 text-sm text-gray-500">One-time license</span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-5 mb-8">
              <Button
                className="search-bt px-8 py-3 text-lg rounded-full shadow-lg flex-1"
                onClick={() => router.push(`/customize/${template._id}`)}
              >
                Use This Template
              </Button>
              <Button
                variant="outline"
                className="px-8 py-3 text-lg rounded-full"
                onClick={() => router.back()}
              >
                Back to Templates
              </Button>
            </div>

            {/* Template Details */}
            <div className="space-y-6">
              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-semibold text-lg mb-4">Template Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Category:</span>
                    <span className="ml-2 font-medium capitalize">{template.category}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Orientation:</span>
                    <span className="ml-2 font-medium capitalize">{template.orientation}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-semibold text-lg mb-4">What&apos;s Included</h3>
                <ul className="list-disc pl-5 space-y-2 text-gray-600">
                  <li>Editable text & images</li>
                  <li>Supports multiple fonts (including Marathi)</li>
                  <li>High-quality design assets (flowers, borders, etc.)</li>
                  <li>Easy export to video formats (MP4, MOV)</li>
                  <li>Commercial use license</li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
