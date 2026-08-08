"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { memo } from "react";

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


const TemplateCard = memo(function TemplateCard({ template }: { template: Template }) {
  return (
    <motion.div
      key={template._id}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      layout
    >
      <Link
        href={`/templates/${template._id}`}
        className="group relative block overflow-hidden rounded-md shadow-lg hover:shadow-2xl transition-all duration-300"
        prefetch={false} // Disable prefetching for better performance
      >
        <div className="relative rounded-md shadow-md overflow-hidden hover:shadow-xl transition cursor-pointer bg-white shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:-translate-y-1">
          <span className="price font-semibold">₹ {template.price}</span>
          <div className="aspect-[2.5/4] relative bg-gray-50 flex items-center justify-center overflow-hidden ">
            <Image
              src={template.thumbnailUrl}
              alt={template.title}
              fill

              className="object-contain object-center transition-transform duration-500 group-hover:scale-110"
            />
          </div>

          <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-200 transition-opacity duration-300">
            <span className="search-bt px-6 py-2 rounded-full shadow-lg text-black font-medium">
              View Template
            </span>
          </div>
          {/* Card Content */}
          <div className="p-4 text-center border-t border-gray-100">
            <h3 className="text-base font-semibold text-gray-800 truncate group-hover:text-indigo-600 transition-colors">
              {template.title}
            </h3>
            <h3 className="text-sm text-gray-500 mt-1">{template.category}</h3>
          </div>
        </div>
      </Link>
    </motion.div>
  );
});

export default TemplateCard;
