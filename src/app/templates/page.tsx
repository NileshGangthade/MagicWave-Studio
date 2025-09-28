"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
     Search,
     Filter,
     ChevronDown,
     ChevronUp,
     Layers,
     Sparkles,
     Smartphone,
     Star,
     RectangleHorizontal,
     RectangleVertical,
     Clock,
} from "lucide-react";
import { MdCurrencyRupee } from "react-icons/md";
import { Input } from "@/components/ui/input";

// 🔹 Template type
type Template = {
     _id: string;
     title: string;
     description: string;
     price: number;
     category: string;
     orientation: string;
     thumbnailUrl: string;
     createdAt: string;
};

// 🔹 Filter type
type FilterItem = {
     id: string;
     label: string;
     icon: React.ElementType;
};

// 🔹 Categories
const categories: FilterItem[] = [
     { id: "all", label: "All", icon: Layers },
     { id: "traditional", label: "Traditional", icon: Sparkles },
     { id: "modern", label: "Modern", icon: Smartphone },
     { id: "minimal", label: "Minimal", icon: Star },
     { id: "luxury", label: "Luxury", icon: Sparkles },
];

// 🔹 Orientation
const orientations: FilterItem[] = [
     { id: "all", label: "All", icon: Layers },
     { id: "portrait", label: "Portrait", icon: RectangleVertical },
     { id: "landscape", label: "Landscape", icon: RectangleHorizontal },
];

// 🔹 Sort Options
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
     filters: FilterItem[];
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
     const [templates, setTemplates] = useState<Template[]>([]);
     const [loading, setLoading] = useState(true);
     const [search, setSearch] = useState("");
     const [category, setCategory] = useState("all");
     const [orientation, setOrientation] = useState("all");
     const [sort, setSort] = useState("Default");
     const [visibleCount, setVisibleCount] = useState(8);
     const [showFilters, setShowFilters] = useState(false);

     // 🔹 Fetch templates from API with better error handling
     useEffect(() => {
          async function fetchTemplates() {
               setLoading(true);
               try {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

                    const res = await fetch("/api/templates", {
                         signal: controller.signal,
                         headers: {
                              'Cache-Control': 'max-age=300', // 5 minutes
                         }
                    });

                    clearTimeout(timeoutId);

                    if (!res.ok) {
                         throw new Error(`HTTP error! status: ${res.status}`);
                    }

                    const data = await res.json();
                    setTemplates(data);
               } catch (error) {
                    console.error("Failed to fetch templates:", error);
                    // Set empty array on error to prevent crashes
                    setTemplates([]);
               } finally {
                    setLoading(false);
               }
          }
          fetchTemplates();
     }, []);

     // 🔎 Filtering
     let filtered = Array.isArray(templates) ? templates.filter((t) => {
          const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
          const matchesCategory = category === "all" || t.category.toLowerCase() === category;
          const matchesOrientation =
               orientation === "all" || t.orientation.toLowerCase() === orientation;
          return matchesSearch && matchesCategory && matchesOrientation;
     }) : [];

     // 🔽 Sorting
     if (sort === "priceLowHigh") {
          filtered = [...filtered].sort((a, b) => a.price - b.price);
     } else if (sort === "priceHighLow") {
          filtered = [...filtered].sort((a, b) => b.price - a.price);
     } else if (sort === "newest") {
          filtered = [...filtered].sort((a, b) => b.createdAt?.localeCompare(a.createdAt));
     } else if (sort === "oldest") {
          filtered = [...filtered].sort((a, b) => a.createdAt?.localeCompare(b.createdAt));
     }

     const visibleTemplates = filtered.slice(0, visibleCount);

     return (
          <section className="min-h-screen mb-10">
               <div className="container mx-auto px-6 mt-15">
                    <h1 className="text-3xl md:text-4xl font-bold mb-12 text-center">
                         Marathi <span className="grad-cl">Wedding Invitation</span> Video Templates
                    </h1>

                    {/* 🔍 Search */}
                    <div className="flex items-center w-full max-w-2xl mx-auto rounded-full shadow-md border border-gray-200 bg-white overflow-hidden h-14">
                         {/* Input */}
                         <Input
                              type="text"
                              value={search}
                              name="searchTemplates"
                              onChange={(e) => setSearch(e.target.value)}
                              placeholder="Search templates..."
                              className="flex-1 h-full px-8 text-xl text-black placeholder-gray-500 rounded-full border-none focus:ring-0 focus:outline-none shadow-none"
                         />

                         {/* Search Button */}
                         <button className="search-bt flex items-center justify-center w-11 h-11 text-white rounded-full m-2 transition">
                              <Search className="h-5 w-5" />
                         </button>
                    </div>


                    {/* 🔽 Mobile Filters */}
                    <div className="sm:hidden mb-4 mt-4">
                         <button
                              onClick={() => setShowFilters(!showFilters)}
                              className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 text-black dark:text-white rounded-lg shadow-md transition-all duration-300"
                         >
                              <span className="flex items-center gap-2 text-base font-medium">
                                   <Filter className="h-5 w-5" /> Filters
                              </span>
                              {showFilters ? (
                                   <ChevronUp className="h-5 w-5 transition-transform duration-300" />
                              ) : (
                                   <ChevronDown className="h-5 w-5 transition-transform duration-300" />
                              )}
                         </button>
                    </div>

                    <AnimatePresence>
                         {showFilters && (
                              <motion.div
                                   initial={{ opacity: 0, y: -20 }}
                                   animate={{ opacity: 1, y: 0 }}
                                   exit={{ opacity: 0, y: -20 }}
                                   transition={{ duration: 0.3 }}
                                   className="sm:hidden grid gap-4 w-full max-w-5xl mx-auto mt-4 mb-10"
                              >
                                   <FilterBar filters={categories} active={category} setActive={setCategory} />
                                   <FilterBar filters={orientations} active={orientation} setActive={setOrientation} />
                                   <FilterBar filters={sortOptions} active={sort} setActive={setSort} />
                              </motion.div>
                         )}
                    </AnimatePresence>

                    {/* 🔽 Desktop Filters */}
                    <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-6xl mx-auto mt-10 mb-10">
                         <div className="pt-3 bg-transparent dark:bg-gray-800">
                              <FilterBar filters={categories} active={category} setActive={setCategory} />
                         </div>
                         <div className="pt-3 bg-transparent dark:bg-gray-800">
                              <FilterBar filters={orientations} active={orientation} setActive={setOrientation} />
                         </div>
                         <div className="pt-3 bg-transparent dark:bg-gray-800">
                              <FilterBar filters={sortOptions} active={sort} setActive={setSort} />
                         </div>
                    </div>

                    {/* ✅ Templates Grid */}
                    {loading ? (
                         <div className=" flex items-center justify-center">
                              <div className="text-center">
                                   <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
                                   <p className="text-gray-600">Loading...</p>
                              </div>
                         </div>
                    ) : (
                         <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                              <AnimatePresence>
                                   {visibleTemplates.map((template) => (
                                        <motion.div
                                             key={template._id}
                                             initial={{ opacity: 0, y: 40 }}
                                             animate={{ opacity: 1, y: 0 }}
                                             exit={{ opacity: 0 }}
                                             transition={{ duration: 0.4 }}
                                        >
                                             <Link
                                                  href={`/templates/${template._id}`}
                                                  className="group relative block overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition"
                                             >
                                                  <div className="relative rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition cursor-pointer">
                                                       <span className="price font-semibold">₹{template.price}</span>
                                                       <div className="w-full aspect-[3/4] relative bg-gray-100 rounded-lg overflow-hidden">
                                                            <Image
                                                                 src={template.thumbnailUrl}
                                                                 alt={template.title}
                                                                 fill
                                                                 className="object-contain object-center transition-transform duration-300 group-hover:scale-105"
                                                            />
                                                       </div>

                                                       <div className="absolute inset-0 flex items-center justify-center bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                            <span className="show-bt px-6 py-2 rounded-full shadow-lg text-black font-medium">
                                                                 View Template
                                                            </span>
                                                       </div>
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
                    )}

                    {/* Load More */}
                    {!loading && visibleCount < filtered.length && (
                         <div className="load-button flex justify-center rounded-full mt-25 py-2">
                              <Button onClick={() => setVisibleCount(visibleCount + 4)}>Load More</Button>
                         </div>
                    )}
                    {!loading && filtered.length === 0 && (
                         <p className="text-center mt-10 text-gray-500">No templates found.</p>
                    )}
               </div>
          </section>
     );
}
