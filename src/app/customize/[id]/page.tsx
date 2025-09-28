"use client";

import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";

type Template = {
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
};

export default function CustomizePage() {
     const { id } = useParams();
     const [template, setTemplate] = useState<Template | null>(null);
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState<string | null>(null);

     const [formData, setFormData] = useState({
          fromSide: "", // मुलाकडून / मुलीकडून
          groomSurname: "",
          brideSurname: "",
          groomName: "",
          groomFather: "",
          brideName: "",
          brideFather: "",
          haldiDate: "",
          muhurat: "",
          venue: "",
          inviter: "",
          brideImage: null as File | null,
          groomImage: null as File | null,
     });

     const [message, setMessage] = useState<string | null>(null);


     useEffect(() => {
          const fetchTemplate = async () => {
               try {
                    setLoading(true);
                    setError(null);
                    const res = await fetch(`/api/templates/${id}`);
                    if (!res.ok) throw new Error("Template not found");
                    const data = await res.json();
                    setTemplate(data);
               } catch (e) {
                    setError((e as Error).message);
               } finally {
                    setLoading(false);
               }
          };
          if (id) fetchTemplate();
     }, [id]);

     const previewImages = useMemo(() => {
          if (!template) return [] as string[];
          const samples = Array.isArray(template.sampleUrls) ? template.sampleUrls : [];
          // Fallback to thumbnail if no samples
          return samples.length > 0 ? samples : [template.thumbnailUrl];
     }, [template]);

     const [currentIndex, setCurrentIndex] = useState(0);
     const canSlide = previewImages.length > 1;
     const goPrev = () => setCurrentIndex((i) => (i - 1 + previewImages.length) % previewImages.length);
     const goNext = () => setCurrentIndex((i) => (i + 1) % previewImages.length);

     const handleChange = (
          e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
     ) => {
          setFormData({ ...formData, [e.target.name]: e.target.value });
     };

     const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'bride' | 'groom') => {
          const file = e.target.files?.[0];
          if (file) {
               setFormData({ ...formData, [`${type}Image`]: file });
          }
     };

     const handleFormSubmit = (e: React.FormEvent) => {
          e.preventDefault();

          // Validate required fields
          const requiredFields = [
               'fromSide', 'groomSurname', 'brideSurname', 'groomName',
               'groomFather', 'brideName', 'brideFather', 'haldiDate',
               'muhurat', 'venue', 'inviter'
          ];

          const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData]);

          if (missingFields.length > 0) {
               setMessage(`Please fill all required fields: ${missingFields.join(', ')}`);
               return;
          }

          // Save form data to sessionStorage
          sessionStorage.setItem('weddingFormData', JSON.stringify(formData));

          // Redirect to OrderFlow page
          window.location.href = `/order-flow/${id}`;
     };



     if (loading) {
          return (
               <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
                         <p className="text-gray-600">Loading...</p>
                    </div>
               </div>
          );
     }

     if (error || !template) {
          return <p className="text-center mt-20">Template not found.</p>;
     }

     return (
          <section className="min-h-screen">
               <div className="container mt-15 mb-20 mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                    <h1 className="text-3xl md:text-4xl font-bold mb-12 text-center">
                         Customize Your <span className="grad-cl">Wedding Invitation</span>
                    </h1>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                         {/* --- Left: Sample Images Slider --- */}
                         <div className="space-y-4">
                              <div className="relative rounded-2xl shadow-xl overflow-hidden bg-gray-100">
                                   <div className="relative w-full aspect-[3/4]">
                                        <Image
                                             src={previewImages[currentIndex]}
                                             alt={`Sample ${currentIndex + 1}`}
                                             fill
                                             className="object-contain"
                                        />
                                   </div>

                                   {canSlide && (
                                        <>
                                             <button
                                                  type="button"
                                                  onClick={goPrev}
                                                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full px-3 py-2 shadow"
                                             >
                                                  ‹
                                             </button>
                                             <button
                                                  type="button"
                                                  onClick={goNext}
                                                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full px-3 py-2 shadow"
                                             >
                                                  ›
                                             </button>
                                        </>
                                   )}
                              </div>

                              {previewImages.length > 1 && (
                                   <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-2">
                                        {previewImages.map((url, idx) => (
                                             <button
                                                  key={idx}
                                                  type="button"
                                                  onClick={() => setCurrentIndex(idx)}
                                                  className={`relative aspect-square rounded-lg overflow-hidden border ${currentIndex === idx ? "border-pink-500" : "border-transparent"
                                                       }`}
                                             >
                                                  <Image src={url} alt={`Thumb ${idx + 1}`} fill className="object-cover" />
                                             </button>
                                        ))}
                                   </div>
                              )}
                         </div>

                         {/* --- Right: Form --- */}
                         <div className="rounded-2xl shadow-xl p-8">
                              <h2 className="text-2xl font-bold mb-6">आपली माहिती भरा</h2>
                              <h4 className="text-2xl grad-cl mb-6">कृपया फॉर्म मराठीत भरा.</h4>

                              {message && (
                                   <div className="mb-4 px-4 py-2 rounded-lg border">
                                        {message}
                                   </div>
                              )}

                              <form onSubmit={handleFormSubmit} className="space-y-4">
                                   {/* मुलाकडून / मुलीकडून */}
                                   <div>
                                        <label className="block text-sm font-medium mb-2">
                                             मुलाकडून / मुलीकडून
                                        </label>
                                        <div className="flex gap-6">
                                             {/* मुलाकडून */}
                                             <label className="cursor-pointer">
                                                  <input
                                                       type="radio"
                                                       name="fromSide"
                                                       value="मुलाकडून"
                                                       checked={formData.fromSide === "मुलाकडून"}
                                                       onChange={handleChange}
                                                       className="hidden peer"
                                                  />
                                                  <span className="px-6 py-3 rounded-full border-2 border-pink-500 text-pink-600 font-semibold transition-all duration-300 peer-checked:bg-gradient-to-r peer-checked:from-pink-500 peer-checked:to-red-500 peer-checked:text-white peer-checked:shadow-lg peer-checked:scale-105 inline-block">
                                                       मुलाकडून
                                                  </span>
                                             </label>

                                             {/* मुलीकडून */}
                                             <label className="cursor-pointer">
                                                  <input
                                                       type="radio"
                                                       name="fromSide"
                                                       value="मुलीकडून"
                                                       checked={formData.fromSide === "मुलीकडून"}
                                                       onChange={handleChange}
                                                       className="hidden peer"
                                                  />
                                                  <span className="px-6 py-3 rounded-full border-2 border-pink-500 text-pink-600 font-semibold transition-all duration-300 peer-checked:bg-gradient-to-r peer-checked:from-pink-500 peer-checked:to-red-500 peer-checked:text-white peer-checked:shadow-lg peer-checked:scale-105 inline-block">
                                                       मुलीकडून
                                                  </span>
                                             </label>
                                        </div>
                                   </div>

                                   {/* मुलाचे surname */}
                                   <div>
                                        <label className="block text-sm font-medium mb-1">मुलाचे आडनाव</label>
                                        <input
                                             type="text"
                                             name="groomSurname"
                                             value={formData.groomSurname}
                                             onChange={handleChange}
                                             placeholder="उदा. देशमुख"
                                             className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                        />
                                   </div>

                                   {/* मुलीचे surname */}
                                   <div>
                                        <label className="block text-sm font-medium mb-1">मुलीचे आडनाव</label>
                                        <input
                                             type="text"
                                             name="brideSurname"
                                             value={formData.brideSurname}
                                             onChange={handleChange}
                                             placeholder="उदा. पाटील"
                                             className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                        />
                                   </div>

                                   {/* मुलाचे नाव */}
                                   <div>
                                        <label className="block text-sm font-medium mb-1">मुलाचे नाव</label>
                                        <input
                                             type="text"
                                             name="groomName"
                                             value={formData.groomName}
                                             onChange={handleChange}
                                             placeholder="उदा. राजेश"
                                             className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                        />
                                   </div>

                                   {/* मुलाच्या वडिलांचे नाव */}
                                   <div>
                                        <label className="block text_sm font-medium mb-1">मुलाच्या वडिलांचे नाव</label>
                                        <input
                                             type="text"
                                             name="groomFather"
                                             value={formData.groomFather}
                                             onChange={handleChange}
                                             placeholder="उदा. श्री. सुरेश ..."
                                             className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                        />
                                   </div>

                                   {/* मुलीचे नाव */}
                                   <div>
                                        <label className="block text-sm font-medium mb-1">मुलीचे नाव</label>
                                        <input
                                             type="text"
                                             name="brideName"
                                             value={formData.brideName}
                                             onChange={handleChange}
                                             placeholder="उदा. सोनाली"
                                             className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                        />
                                   </div>

                                   {/* मुलीच्या वडिलांचे नाव */}
                                   <div>
                                        <label className="block text-sm font-medium mb-1">मुलीच्या वडिलांचे नाव</label>
                                        <input
                                             type="text"
                                             name="brideFather"
                                             value={formData.brideFather}
                                             onChange={handleChange}
                                             placeholder="उदा. श्री. राजेंद्र ..."
                                             className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                        />
                                   </div>

                                   {/* हळदी समारंभ */}
                                   <div>
                                        <label className="block text-sm font-medium mb-1">हळदी समारंभ</label>
                                        <input
                                             type="text"
                                             name="haldiDate"
                                             value={formData.haldiDate}
                                             onChange={handleChange}
                                             placeholder="दिनांक व वेळ"
                                             className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                        />
                                   </div>

                                   {/* मुहूर्त */}
                                   <div>
                                        <label className="block text-sm font-medium mb-1">मुहूर्त</label>
                                        <input
                                             type="text"
                                             name="muhurat"
                                             value={formData.muhurat}
                                             onChange={handleChange}
                                             placeholder="उदा. 10:30 सकाळी"
                                             className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                        />
                                   </div>

                                   {/* स्थळ */}
                                   <div>
                                        <label className="block text-sm font-medium mb-1">स्थळ</label>
                                        <input
                                             type="text"
                                             name="venue"
                                             value={formData.venue}
                                             onChange={handleChange}
                                             placeholder="उदा. विवाह हॉलचे नाव"
                                             className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                        />
                                   </div>

                                   {/* निमंत्रक */}
                                   <div>
                                        <label className="block text-sm font-medium mb-1">निमंत्रक</label>
                                        <textarea
                                             name="inviter"
                                             value={formData.inviter}
                                             onChange={handleChange}
                                             placeholder="उदा. आपले कुटुंबिय ..."
                                             className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500 h-24"
                                        />
                                   </div>

                                   {/* Bride and Groom Images */}
                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                             <label className="block text-sm font-medium mb-1">मुलीचे फोटो</label>
                                             <input
                                                  type="file"
                                                  accept="image/*"
                                                  onChange={(e) => handleImageChange(e, 'bride')}
                                                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                             />
                                             {formData.brideImage && (
                                                  <p className="text-sm text-green-600 mt-1">✓ {formData.brideImage.name}</p>
                                             )}
                                        </div>
                                        <div>
                                             <label className="block text-sm font-medium mb-1">मुलाचे फोटो</label>
                                             <input
                                                  type="file"
                                                  accept="image/*"
                                                  onChange={(e) => handleImageChange(e, 'groom')}
                                                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                             />
                                             {formData.groomImage && (
                                                  <p className="text-sm text-green-600 mt-1">✓ {formData.groomImage.name}</p>
                                             )}
                                        </div>
                                   </div>


                                   {/* Form Submit Button */}
                                   <Button
                                        type="submit"
                                        className="search-bt w-full  text-white py-5 text-lg rounded-full shadow-lg mt-6"
                                   >
                                        Proceed to Order
                                   </Button>
                              </form>

                         </div>
                    </div>
               </div>


          </section>
     );
}
