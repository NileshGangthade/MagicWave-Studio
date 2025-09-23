"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { Loader2, UploadCloud, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { Listbox, ListboxButton, ListboxOptions, ListboxOption, Transition, } from "@headlessui/react";
import { ChevronDown, Check } from "lucide-react";
import { Fragment } from "react";
import AdminNavbar from "@/components/admin/AdminNavbar";

const categories = ["Traditional", "Modern", "Minimal", "Luxury"];

export default function UploadPage() {
     const { data: session, status } = useSession();
     const router = useRouter();
     const [activeTab, setActiveTab] = useState<"orders" | "templates" | "upload">("upload");

     // ⏳ While loading session
     useEffect(() => {
          if (status === "loading") return; // wait until session is checked

          if (!session) {
               router.push("/admin"); // redirect to login page
          } else if (!session?.isAdmin) {
               router.push("/admin"); // redirect if not admin
          }
     }, [session, status, router]);

     // ⏳ Show loader until redirect or content
     if (status === "loading" || !session) {
          return (
               <div className="flex items-center justify-center h-screen">
                    <Loader2 className="animate-spin w-6 h-6 text-gray-600" />
               </div>
          );
     }

     // 🚫 If wrong Gmail
     if (!session?.isAdmin) {
          return (
               <div className="flex flex-col items-center justify-center h-screen">
                    <h2 className="text-xl font-semibold mb-4 text-red-600">
                         Access Denied
                    </h2>
                    <p className="mb-4">You are not authorized to view this page.</p>
                    <button
                         onClick={() => signOut()}
                         className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                    >
                         Logout
                    </button>
               </div>
          );
     }

     // ✅ Render Tabs + Form
     return (
          <div className="p-6">
               <AdminNavbar activeTab="upload" />
               <UploadForm />
          </div>
     );
}


// 🔹 Reusable Tabs component
// function AdminTabs({ active }: { active: string }) {
//      return (
//           <div className="flex justify-between items-center mb-6 px-6 mt-6">
//                <div className="flex gap-2 items-center">
//                     {/* Orders */}
//                     <Link href="/admin?tab=orders">
//                          <span
//                               className={`px-4 py-1 rounded-full border flex items-center gap-2 transition ${active === "orders"
//                                         ? "bg-white text-black shadow-md"
//                                         : "search-bt text-white"
//                                    }`}
//                          >
//                               <Package className="h-5 w-5" />
//                               <span
//                                    className={`${active === "orders" ? "hidden md:inline-block" : "inline-block"
//                                         }`}
//                               >
//                                    Orders
//                               </span>
//                          </span>
//                     </Link>


//                     {/* Templates */}
//                     <Link href="/admin?tab=templates">
//                          <span
//                               className={`px-4 py-1 rounded-full border flex items-center gap-2 transition ${active === "templates"
//                                         ? "bg-white text-black shadow-md"
//                                         : "search-bt text-white"
//                                    }`}
//                          >
//                               <FileText className="h-5 w-5" />
//                               <span
//                                    className={`${active === "templates"
//                                              ? "hidden md:inline-block"
//                                              : "inline-block"
//                                         }`}
//                               >
//                                    Templates
//                               </span>
//                          </span>
//                     </Link>

//                     {/* Upload */}
//                     <Link href="/admin?tab=upload">
//                          <span
//                               className={`px-4 py-1 rounded-full border flex items-center gap-2 transition ${active === "upload"
//                                         ? "bg-white text-black shadow-md"
//                                         : "search-bt text-white"
//                                    }`}
//                          >
//                               <Upload className="h-5 w-5" />
//                               <span
//                                    className={`${active === "upload"
//                                              ? "hidden md:inline-block"
//                                              : "inline-block"
//                                         }`}
//                               >
//                                    Upload
//                               </span>
//                          </span>
//                     </Link>
//                </div>
//           </div>
//      );
// }



function UploadForm() {
     const [video, setVideo] = useState<File | null>(null);
     const [thumbnail, setThumbnail] = useState<File | null>(null);
     const [xml, setXml] = useState<File | null>(null);
     const [sampleImages, setSampleImages] = useState<File[]>([]);
     const [title, setTitle] = useState("");
     const [description, setDescription] = useState("");
     const [price, setPrice] = useState("");
     const [popular, setPopular] = useState(false);
     const [orientation, setOrientation] = useState("landscape");
     const [loading, setLoading] = useState(false);
     const [uploadProgress, setUploadProgress] = useState("");
     const [category, setCategory] = useState(categories[0]);


     // ✅ Preview Modal state (url + type)
     const [preview, setPreview] = useState<{ url: string; type: string } | null>(
          null
     );

     // Upload handler
     const handleUpload = async (e?: React.FormEvent) => {
          e?.preventDefault();

          // Validate form before proceeding
          if (!validateForm()) {
               return;
          }

          const formData = new FormData();
          formData.append("title", title.trim());
          formData.append("description", description.trim());
          formData.append("price", price.trim());
          formData.append("category", category.trim());
          formData.append("orientation", orientation.trim());
          formData.append("popular", popular.toString());
          formData.append("video", video!);
          formData.append("thumbnail", thumbnail!);
          formData.append("xml", xml!);
          sampleImages.forEach((img) => formData.append("samples", img));

          // Debug logging
          console.log("Form data being sent:");
          console.log("Title:", title.trim());
          console.log("Category:", category.trim());
          console.log("Orientation:", orientation.trim());
          console.log("Sample images count:", sampleImages.length);

          try {
               setLoading(true);
               setUploadProgress("Preparing upload...");

               // Add timeout to the fetch request
               const controller = new AbortController();
               const timeoutId = setTimeout(() => controller.abort(), 300000); // 5 minute timeout

               setUploadProgress("Uploading files...");
               const res = await fetch("/api/upload", {
                    method: "POST",
                    body: formData,
                    signal: controller.signal,
               });

               clearTimeout(timeoutId);
               setUploadProgress("Processing...");
               const data = await res.json();

               if (!res.ok) {
                    const errorMessage = data.error || "Upload failed";
                    const errorDetails = data.details ? `\n\nDetails: ${data.details}` : "";
                    const errorHint = data.hint ? `\n\nHint: ${data.hint}` : "";
                    throw new Error(`${errorMessage}${errorDetails}${errorHint}`);
               }

               setUploadProgress("Upload completed successfully!");
               alert("🎉 Upload successful!");

               // Reset form
               setVideo(null);
               setThumbnail(null);
               setXml(null);
               setSampleImages([]);
               setTitle("");
               setDescription("");
               setPrice("");
               setCategory("traditional");
               setPopular(false);
               setOrientation("landscape");
          } catch (err) {
               console.error("Upload failed:", err);

               let errorMessage = "Upload failed";
               if (err instanceof Error) {
                    if (err.name === 'AbortError') {
                         errorMessage = "Upload timed out. Please try again with smaller files or check your internet connection.";
                    } else if (err.message.includes('timeout')) {
                         errorMessage = "Upload timed out. The files might be too large. Please try with smaller files.";
                    } else if (err.message.includes('Cloudinary')) {
                         errorMessage = "File upload service error. Please check your internet connection and try again.";
                    } else {
                         errorMessage = err.message;
                    }
               }

               alert("❌ " + errorMessage);
          } finally {
               setLoading(false);
               setUploadProgress("");
          }
     };



     // Validate form before upload
     const validateForm = () => {
          const missing: string[] = [];

          if (!title) missing.push("Title");
          if (!description) missing.push("Description");
          if (!price) missing.push("Price");
          if (!video) missing.push("Video file");
          if (!thumbnail) missing.push("Thumbnail image");
          if (!xml) missing.push("XML file");

          if (missing.length > 0) {
               alert(`Please provide the following before continuing:\n- ${missing.join("\n- ")}`);
               return false;
          }
          return true;
     };


     // Preview multiple files status
     const confirmMulti = (files: File[]) =>
          files.length > 0 ? (
               <span className="text-green-600 text-sm mt-1">✔ {files.length} files ready</span>
          ) : (
               <span className="text-gray-400 text-sm mt-1">No files chosen</span>
          );



     return (
          <div className="min-h-screen relative  flex items-center justify-center p-6">
               <div className="w-full z-3 mt-1 max-w-3xl bg-white rounded-2xl shadow-xl p-8">
                    <h1 className="text-3xl font-bold text-center grad-cl mb-6">
                         Upload Wedding Template
                    </h1>

                    <form onSubmit={handleUpload} className="space-y-6">
                         {/* Title */}
                         <div>
                              <label className="block font-semibold text-gray-700">
                                   Template Title
                              </label>
                              <input
                                   type="text"
                                   value={title}
                                   onChange={(e) => setTitle(e.target.value)}
                                   className={`mt-2 w-full p-3 border rounded-xl ${title ? "border-green-500" : "border-gray-300"
                                        }`}
                                   placeholder="e.g. Royal Wedding Intro"
                                   required
                              />
                         </div>

                         {/* Description */}
                         <div>
                              <label className="block font-semibold text-gray-700">
                                   Description
                              </label>
                              <textarea
                                   value={description}
                                   onChange={(e) => setDescription(e.target.value)}
                                   rows={3}
                                   className={`mt-2 w-full p-3 border rounded-xl ${description ? "border-green-500" : "border-gray-300"
                                        }`}
                                   placeholder="Short details about this template..."
                                   required
                              />
                         </div>

                         {/* Price + Category */}
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                   <label className="block font-semibold text-gray-700">
                                        Price (₹)
                                   </label>
                                   <input
                                        type="number"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        className={`mt-2 w-full p-3 border rounded-xl ${price ? "border-green-500" : "border-gray-300"
                                             }`}
                                        placeholder="149"
                                        required
                                   />
                              </div>
                              <div className="w-full">
                                   <label className="block font-semibold text-gray-700 mb-2">
                                        Category
                                   </label>

                                   <Listbox value={category} onChange={setCategory}>
                                        <div className="relative">
                                             {/* Button */}
                                             <ListboxButton
                                                  className={`w-full flex justify-between items-center p-3 border rounded-xl bg-white shadow-sm transition ${category ? "border-pink-500" : "border-gray-300"
                                                       }`}
                                             >
                                                  <span className="text-gray-700">{category}</span>
                                                  <ChevronDown className="h-5 w-5 text-gray-500" />
                                             </ListboxButton>

                                             {/* Options with animation */}
                                             <Transition
                                                  as={Fragment}
                                                  leave="transition ease-in duration-100"
                                                  leaveFrom="opacity-100 translate-y-0"
                                                  leaveTo="opacity-0 -translate-y-1"
                                                  enter="transition ease-out duration-150"
                                                  enterFrom="opacity-0 -translate-y-1"
                                                  enterTo="opacity-100 translate-y-0"
                                             >
                                                  <ListboxOptions className="absolute mt-2 w-full rounded-xl bg-white shadow-lg ring-1 ring-black/5 z-10">
                                                       {categories.map((cat) => (
                                                            <ListboxOption
                                                                 key={cat}
                                                                 value={cat}
                                                                 className={({ active }) =>
                                                                      `cursor-pointer select-none p-3 rounded-lg transition ${active ? "bg-pink-100 text-pink-600" : "text-gray-700"
                                                                      }`
                                                                 }
                                                            >
                                                                 {({ selected }) => (
                                                                      <span className="flex justify-between items-center">
                                                                           {cat}
                                                                           {selected && <Check className="h-5 w-5 text-pink-500" />}
                                                                      </span>
                                                                 )}
                                                            </ListboxOption>
                                                       ))}
                                                  </ListboxOptions>
                                             </Transition>
                                        </div>
                                   </Listbox>
                              </div>
                         </div>

                         {/* Popular + Orientation */}
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <label className="flex items-center gap-3 font-semibold text-gray-700">
                                   Popular:
                                   <input
                                        type="checkbox"
                                        checked={popular}
                                        onChange={(e) => setPopular(e.target.checked)}
                                        className="w-5 h-5 accent-pink-500"
                                   />
                              </label>

                              {/* ✅ Orientation inline */}
                              <div className="flex items-center gap-4">
                                   <label className="font-semibold text-gray-700">Orientation:</label>
                                   <label className="flex items-center gap-2">
                                        <input
                                             type="radio"
                                             value="landscape"
                                             checked={orientation === "landscape"}
                                             onChange={(e) => setOrientation(e.target.value)}
                                             className="accent-pink-500"
                                        />
                                        Landscape
                                   </label>
                                   <label className="flex items-center gap-2">
                                        <input
                                             type="radio"
                                             value="portrait"
                                             checked={orientation === "portrait"}
                                             onChange={(e) => setOrientation(e.target.value)}
                                             className="accent-pink-500"
                                        />
                                        Portrait
                                   </label>
                              </div>
                         </div>

                         {/* File Uploads */}
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {/* Video with preview + remove */}
                              <div>
                                   <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-pink-400 rounded-xl cursor-pointer hover:bg-pink-50">
                                        <UploadCloud className="w-6 h-6 text-pink-500 mb-2" />
                                        <span className="text-sm text-gray-600">Upload Video</span>
                                        <input
                                             type="file"
                                             accept="video/*"
                                             className="hidden"
                                             onChange={(e) => setVideo(e.target.files?.[0] || null)}
                                             required
                                        />
                                   </label>

                                   {video && (
                                        <div className="relative mt-2 w-32 h-20 group">
                                             <video
                                                  src={URL.createObjectURL(video)}
                                                  className="w-full h-full object-cover rounded-lg border cursor-pointer"
                                                  muted
                                                  loop
                                                  autoPlay
                                                  onClick={() =>
                                                       setPreview({ url: URL.createObjectURL(video), type: "video" })
                                                  }
                                             />
                                             <button
                                                  type="button"
                                                  onClick={() => setVideo(null)}
                                                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition"
                                             >
                                                  <X className="w-4 h-4" />
                                             </button>
                                        </div>
                                   )}
                              </div>

                              {/* Thumbnail with preview + remove */}
                              <div>
                                   <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-pink-400 rounded-xl cursor-pointer hover:bg-pink-50">
                                        <UploadCloud className="w-6 h-6 text-pink-500 mb-2" />
                                        <span className="text-sm text-gray-600">Upload Thumbnail</span>
                                        <input
                                             type="file"
                                             accept="image/*"
                                             className="hidden"
                                             onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
                                             required
                                        />
                                   </label>

                                   {thumbnail && (
                                        <div className="relative mt-2 w-20 h-20 group">
                                             <Image
                                                  src={URL.createObjectURL(thumbnail)}
                                                  alt="Thumbnail Preview"
                                                  width={30}
                                                  height={30}
                                                  className="w-full h-full object-cover rounded-lg border cursor-pointer"
                                                  onClick={() =>
                                                       setPreview({
                                                            url: URL.createObjectURL(thumbnail),
                                                            type: "image",
                                                       })
                                                  }
                                             />
                                             <button
                                                  type="button"
                                                  onClick={() => setThumbnail(null)}
                                                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition"
                                             >
                                                  <X className="w-4 h-4" />
                                             </button>
                                        </div>
                                   )}
                              </div>

                              {/* XML with only filename + remove */}
                              <div>
                                   <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-pink-400 rounded-xl cursor-pointer hover:bg-pink-50">
                                        <UploadCloud className="w-6 h-6 text-pink-500 mb-2" />
                                        <span className="text-sm text-gray-600">Upload XML</span>
                                        <input
                                             type="file"
                                             accept=".xml"
                                             className="hidden"
                                             onChange={(e) => setXml(e.target.files?.[0] || null)}
                                             required
                                        />
                                   </label>
                                   {/* {confirmMessage(xml)} */}
                                   {xml && (
                                        <div className="flex items-center gap-2 mt-2">
                                             <span className="text-sm text-green-600 truncate max-w-[160px]">
                                                  📄 {xml.name}
                                             </span>
                                             <button
                                                  type="button"
                                                  onClick={() => setXml(null)}
                                                  className="bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                                             >
                                                  <X className="w-4 h-4" />
                                             </button>
                                        </div>
                                   )}
                              </div>
                         </div>

                         {/* Sample Images */}
                         <div>
                              <label className="block font-semibold text-gray-700">
                                   Upload Sample Images (0–10)
                              </label>
                              <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-pink-400 rounded-xl cursor-pointer hover:bg-pink-50 mt-2">
                                   <UploadCloud className="w-6 h-6 text-pink-500 mb-2" />
                                   <span className="text-sm text-gray-600">Upload Images</span>
                                   <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        className="hidden"
                                        onChange={(e) =>
                                             setSampleImages(Array.from(e.target.files || []))
                                        }
                                   />
                              </label>
                              {confirmMulti(sampleImages)}
                              {sampleImages.length > 0 && (
                                   <div className="flex flex-wrap gap-3 mt-3">
                                        {sampleImages.map((img, idx) => (
                                             <div key={idx} className="relative w-20 h-20 group">
                                                  <Image
                                                       src={URL.createObjectURL(img)}
                                                       alt={`Sample ${idx + 1}`}
                                                       width={30}
                                                       height={30}
                                                       className="w-full h-full object-cover rounded-lg border cursor-pointer"
                                                       onClick={() =>
                                                            setPreview({
                                                                 url: URL.createObjectURL(img),
                                                                 type: "image",
                                                            })
                                                       }
                                                  />
                                                  <button
                                                       type="button"
                                                       onClick={() =>
                                                            setSampleImages(
                                                                 sampleImages.filter((_, i) => i !== idx)
                                                            )
                                                       }
                                                       className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition"
                                                  >
                                                       <X className="w-4 h-4" />
                                                  </button>
                                             </div>
                                        ))}
                                   </div>
                              )}
                         </div>

                         {/* Submit */}
                         <button
                              type="submit"
                              disabled={loading}

                              className="w-full flex items-center justify-center gap-2  py-2 rounded-full text-lg font-semibold shadow-lg transition search-bt"
                         >
                              {loading ? (
                                   <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        {uploadProgress || "Uploading..."}
                                   </>
                              ) : (
                                   "Upload Template"
                              )}
                         </button>


                    </form>
               </div>

               {/* 🔵 Preview Modal */}
               {preview && (
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-70 flex items-center justify-center z-50">
                         <div className="bg-white p-6 rounded-xl shadow-xl relative max-w-3xl w-full flex justify-center">
                              <button
                                   onClick={() => setPreview(null)}
                                   className="absolute top-2 right-2 text-gray-600 hover:text-black"
                              >
                                   <X className="w-6 h-6" />
                              </button>

                              {preview.type === "video" ? (
                                   <video
                                        src={preview.url}
                                        autoPlay
                                        controls
                                        className={`rounded-xl shadow-lg ${orientation === "landscape"
                                             ? "max-w-[800px] max-h-[450px]"
                                             : "max-w-[400px] max-h-[700px]"
                                             }`}
                                   />
                              ) : preview.type === "image" ? (
                                   <Image
                                        src={preview.url}
                                        alt="Preview"
                                        width={orientation === "landscape" ? 800 : 400}
                                        height={orientation === "landscape" ? 450 : 700}
                                        className={`rounded-xl shadow-lg ${orientation === "landscape"
                                             ? "max-w-[800px] max-h-[450px]"
                                             : "max-w-[400px] max-h-[700px]"
                                             }`}
                                   />
                              ) : null}
                         </div>
                    </div>
               )}



          </div>
     );
}
