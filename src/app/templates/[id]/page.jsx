"use client";

import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import allTemplates from "@/data/templates";

export default function TemplateDetails() {
  const router = useRouter();
  const { id } = useParams();
  const template = allTemplates.find((t) => t.id.toString() === id);

  if (!template) {
    return <p className="text-center mt-20">Template not found.</p>;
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

          {/* --- Left: Video Preview --- */}

          <div className="rounded-2xl shadow-xl flex justify-center items-center overflow-hidden relative w-full">
            <video
              src={template.video}
              controls
              className="w-full h-auto max-h-[70vh] object-contain"
            />


          </div>



          {/* --- Right: Template Info --- */}
          <div className=" rounded-2xl shadow-xl p-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">
              {template.title}
            </h1>
            <p className="text-sm grad-cl font-medium uppercase tracking-wide mb-6">
              {template.category}
            </p>

            <p className="text-lg text-gray-700 dark:text-gray-300 mb-8 leading-relaxed">
              Elegant {template.category.toLowerCase()} wedding invitation template.
              Fully customizable with your details, colors, and theme.
            </p>

            {/* Price */}
            <div className="flex items-center mb-8">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">
                ₹{template.price}
              </span>
              <span className="ml-3 text-sm text-gray-500">One-time license</span>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button className="search-bt px-8 py-3 text-lg rounded-xl shadow-lg"
              onClick={() => router.push(`/customize/${template.id}`)}
              >
                Use This Template
              </Button>

            </div>

            {/* Extra Info */}
            <div className="mt-10 border-t border-gray-200 dark:border-gray-700 pt-6">
              <h3 className="font-semibold text-lg mb-2">What’s Included</h3>
              <ul className="list-disc pl-5 space-y-2 text-gray-600 dark:text-gray-300">
                <li>Editable text & images</li>
                <li>Supports multiple fonts (including Marathi)</li>
                <li>High-quality design assets (flowers, borders, etc.)</li>
                <li>Easy export to video formats (MP4, MOV)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
