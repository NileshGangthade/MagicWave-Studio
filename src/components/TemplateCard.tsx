"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { memo } from "react";

interface Template {
  _id: string;
  title: string;
  price: string | number;
  category: string;
  thumbnailUrl: string;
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
        className="group relative block overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300"
        prefetch={false} // Disable prefetching for better performance
      >
        <div className="relative rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer">
          {/* Price Tag */}
          <span className="price font-semibold">₹{template.price}</span>

          {/* Template Thumbnail */}
          <div className="w-full aspect-[3/4] relative bg-gray-100 rounded-lg overflow-hidden">
            <Image
              src={template.thumbnailUrl}
              alt={template.title}
              fill
              className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
              loading="lazy"
            />
          </div>

          {/* Hover Overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <span className="show-bt px-6 py-2 rounded-full shadow-lg text-black font-medium">
              View Template
            </span>
          </div>

          {/* Title Below */}
          <div className="p-3 bg-white">
            <h3 className="text-md font-semibold line-clamp-2">{template.title}</h3>
            <p className="text-xs text-gray-500 capitalize">{template.category}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
});

export default TemplateCard;
