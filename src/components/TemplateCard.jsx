"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

export default function TemplateCard({ template }) {
  return (
    <motion.div
      key={template.id}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Link
        href={`/templates/${template.id}`}
        className="group relative block overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition"
      >
        <div className="relative rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition cursor-pointer">
          {/* Price Tag */}
          <span className="price font-semibold">
            ₹{template.price}
          </span>

          {/* Template Image */}
          <div className="w-full aspect-[3/4] relative bg-gray-100 rounded-lg overflow-hidden">
            <Image
              src={template.img}
              alt={template.title}
              fill
              className="object-contain object-center"
            />
          </div>

          {/* Hover Overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 opacity-0 group-hover:opacity-100 transition">
            <span className="show-bt px-6 py-2 rounded-full shadow-lg  text-black">
              Show
            </span>
          </div>

          {/* Title Below */}
          <div className="p-3 bg-white">
            <h3 className="text-md font-semibold">{template.title}</h3>
            <p className="text-xs text-gray-500">{template.category}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
