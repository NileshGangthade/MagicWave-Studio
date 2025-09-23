"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import allTemplates from "@/data/templates";
import Link from "next/link";
import {
     Search,
     Filter,
     ChevronDown,
     ChevronUp,
     Image as ImageIcon,
     Star,
     Sparkles,
     Layers,
     Smartphone,
     RectangleHorizontal,
     RectangleVertical,
     Clock,
} from "lucide-react";
import { MdCurrencyRupee } from "react-icons/md";
import { Input } from "@/components/ui/input";


// Define the type for a filter item
type FilterItem = {
     id: string;
     label: string;
     icon: React.ElementType;
};



const categories: FilterItem[] = [
     { id: "all", label: "All", icon: Layers },
     { id: "traditional", label: "Traditional", icon: Sparkles },
     { id: "modern", label: "Modern", icon: Smartphone },
     { id: "minimal", label: "Minimal", icon: Star },
     { id: "luxury", label: "Luxury", icon: Sparkles },
];

const orientations: FilterItem[] = [
     { id: "all", label: "All", icon: Layers },
     { id: "portrait", label: "Portrait", icon: RectangleVertical },
     { id: "landscape", label: "Landscape", icon: RectangleHorizontal },
];

const sortOptions: FilterItem[] = [
     { id: "newest", label: "Newest", icon: Clock },
     { id: "oldest", label: "Oldest", icon: Clock },
     { id: "priceLowHigh", label: "Low → High", icon: MdCurrencyRupee },
     { id: "priceHighLow", label: "High → Low", icon: MdCurrencyRupee },
];

// 🔹 Reusable FilterBar
function FilterBar({
     filters,
     active,
     setActive,
}: {
     filters: { id: string; label: string; icon: React.ElementType }[];
     active: string;
     setActive: (id: string) => void;
}) {
     return (
          <div className="flex gap-6 mb-6 flex-shrink-0 justify-center">
               {filters.map((f) => (
                    <button
                         key={f.id}
                         onClick={() => setActive(f.id)}
                         className={`flex flex-col items-center text-sm transition ${active === f.id ? "text-blue-600" : "text-gray-600 dark:text-gray-300"
                              }`}
                    >
                         <f.icon
                              className={`h-6 w-6 mb-1 ${active === f.id ? "text-blue-600" : "text-gray-400"
                                   }`}
                         />
                         {f.label}
                    </button>
               ))}
          </div>
     );
}
export default function TemplatesPage() {
     const [search, setSearch] = useState("");
     const [category, setCategory] = useState("all");
     const [orientation, setOrientation] = useState("all");
     const [sort, setSort] = useState("Default");
     const [visibleCount, setVisibleCount] = useState(8);
     const [showFilters, setShowFilters] = useState(false);

     // 🔎 Filtering Logic
     let filtered = allTemplates.filter((t) => {
          const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
          const matchesCategory = category === "all" || t.category.toLowerCase() === category;
          const matchesOrientation =
               orientation === "all" || t.orientation.toLowerCase() === orientation;
          return matchesSearch && matchesCategory && matchesOrientation;
     });

     // 🔽 Sorting Logic
     if (sort === "priceLowHigh") {
          filtered = [...filtered].sort((a, b) => a.price - b.price);
     } else if (sort === "priceHighLow") {
          filtered = [...filtered].sort((a, b) => b.price - a.price);
     } else if (sort === "newest") {
          filtered = [...filtered].sort((a, b) => b.id - a.id); // newest by id
     } else if (sort === "oldest") {
          filtered = [...filtered].sort((a, b) => a.id - b.id);
     }

     const visibleTemplates = filtered.slice(0, visibleCount);

     return (
          <section className="min-h-screen mb-10">
               <div className="container mx-auto px-6 mt-15">
                    <h1 className="text-3xl md:text-4xl font-bold mb-12 text-center">
                         Marathi <span className="grad-cl">Wedding Invitation</span> Video Templates
                    </h1>

                    {/* 🔍 Search */}
                    <div className="flex items-center w-full max-w-2xl mx-auto 
                rounded-full shadow-md border border-gray-200 
                bg-white overflow-hidden h-14">

                         {/* Input */}
                         <input
                              type="text"
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                              placeholder="Search templates..."
                              className="flex-1 h-full px-8  text-lg text-gray-800 
                     placeholder-gray-500 focus:outline-none"
                         />

                         {/* Search Button */}
                         <button className="search-bt flex items-center justify-center w-11 h-11 
                        bg-pink-500 text-white rounded-full m-2 
                        hover:bg-pink-600 transition">
                              <Search className="h-5 w-5" />
                         </button>
                    </div>


                    {/* Mobile Toggle Button */}
                    <div className="sm:hidden mb-4 mt-4 ">
                         <button
                              onClick={() => setShowFilters(!showFilters)}
                              className="w-full flex items-center justify-between px-4 py-3 
               bg-white dark:bg-gray-900 text-black dark:text-white 
               rounded-lg shadow-md transition-all duration-300"
                         >
                              {/* Left: Filter Icon + Label */}
                              <span className="flex  items-center gap-2 text-base font-medium">
                                   <Filter className="h-5 w-5" />
                                   Filters
                              </span>

                              {/* Right: Dropdown Icon */}
                              {showFilters ? (
                                   <ChevronUp className="h-5 w-5 transition-transform duration-300" />
                              ) : (
                                   <ChevronDown className="h-5 w-5 transition-transform duration-300" />
                              )}
                         </button>
                    </div>

                    {/* Filters Container */}
                    {/* Mobile + Desktop Filters */}
                    <AnimatePresence>
                         {/* Mobile */}
                         {showFilters && (
                              <motion.div
                                   initial={{ opacity: 0, y: -20 }}
                                   animate={{ opacity: 1, y: 0 }}
                                   exit={{ opacity: 0, y: -20 }}
                                   transition={{ duration: 0.3 }}
                                   className="sm:hidden grid gap-4 w-full max-w-6xl mx-auto mt-4 mb-10"
                              >
                                   <FilterBar filters={categories} active={category} setActive={setCategory} />
                                   <FilterBar filters={orientations} active={orientation} setActive={setOrientation} />
                                   <FilterBar filters={sortOptions} active={sort} setActive={setSort} />
                              </motion.div>
                         )}
                    </AnimatePresence>


                    <div  className={`hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-6xl mx-auto mt-10 mb-10`}>
                         <div className="pt-3 bg-transparent dark:bg-gray-800"> <FilterBar filters={categories} active={category} setActive={setCategory} />
                         </div>
                         <div className="pt-3 bg-transparent dark:bg-gray-800"> <FilterBar filters={orientations} active={orientation} setActive={setOrientation} />
                         </div>
                         <div className="pt-3 bg-transparent dark:bg-gray-800"> <FilterBar filters={sortOptions} active={sort} setActive={setSort} />
                         </div>
                    </div>



                    {/* ✅ Templates Grid */}
                    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                         <AnimatePresence>
                              {visibleTemplates.map((template) => (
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
                                                  <span className="price font-semibold  ">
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
                                                  <div className=" absolute inset-0 flex items-center justify-center bg-black/70 opacity-0 group-hover:opacity-100 transition">
                                                       <span className="show-bt px-6 py-2 rounded-full shadow-lg">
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
                              ))}
                         </AnimatePresence>
                    </div>

                    {/* Load More */}
                    {visibleCount < filtered.length && (
                         <div className="load-button flex justify-center mt-25 py-2">
                              <Button onClick={() => setVisibleCount(visibleCount + 4)}>
                                   Load More
                              </Button>
                         </div>
                    )}
                    {filtered.length === 0 && (
                         <p className="text-center mt-10 text-gray-500">No templates found.</p>
                    )}
               </div>
          </section>
     );
}
