"use client";

import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import StepIndicator from "@/components/StepIndicator";
import Loader from "@/components/Loader";
import React from 'react';
import { User, Heart, UploadCloud, X } from 'lucide-react';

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


type FloatingInputProps = {
     label: string;
     name: string;
     value: string;
     onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
     placeholder?: string;
};

const FloatingInput = ({ label, name, value, onChange, placeholder }: FloatingInputProps) => {
     return (
          <div>
               <label className="block font-semibold text-gray-700">
                    {label}
               </label>
               <input
                    type="text"
                    name={name}
                    value={value}
                    onChange={onChange}
                    id={name}
                    placeholder={placeholder}
                    className={`mt-2 w-full p-3 border rounded-xl ${value ? "border-green-500" : "border-gray-300"}`}
               />
          </div>
     );
};

const FloatingDateTimeInput = ({ label, name, value, onChange, placeholder }: FloatingInputProps) => {
     return (
          <div>
               <label className="block font-semibold text-gray-700">
                    {label}
               </label>
               <input
                    type="datetime-local"
                    name={name}
                    value={value}
                    onChange={onChange}
                    id={name}
                    className={`mt-2 w-full p-3 border rounded-xl ${value ? "border-green-500" : "border-gray-300"}`}
               />
               {placeholder && (
                    <p className="mt-1 text-xs text-gray-500">
                         {placeholder}
                    </p>
               )}
          </div>
     );
};

const FloatingTextArea = ({ label, name, value, onChange, placeholder }: { label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; placeholder?: string }) => {
     return (
          <div>
               <label className="block font-semibold text-gray-700">
                    {label}
               </label>
               <textarea
                    name={name}
                    value={value}
                    onChange={onChange}
                    id={name}
                    placeholder={placeholder}
                    rows={4}
                    className={`mt-2 w-full p-3 border rounded-xl ${value ? "border-green-500" : "border-gray-300"}`}
               />
          </div>
     );
};

export default function CustomizePage() {
     const { id } = useParams();
     const [template, setTemplate] = useState<Template | null>(null);
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState<string | null>(null);
     const [message, setMessage] = useState<string | null>(null);
     const [currentStep, setCurrentStep] = useState(1);

     const [formData, setFormData] = useState({
          fromSide: "",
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

     // Fetch template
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
          const all = [template.thumbnailUrl, ...samples];
          return all.filter(Boolean);
     }, [template]);

     const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
          setFormData({ ...formData, [e.target.name]: e.target.value });
     };

     const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: "bride" | "groom") => {
          const file = e.target.files?.[0];
          if (file) {
               setFormData({ ...formData, [`${type}Image`]: file });
          }
     };

     const handleImageRemove = (type: "bride" | "groom") => {
          setFormData({ ...formData, [`${type}Image`]: null });
     };

     const handleNext = () => {
          const validationErrors = validateStep(currentStep);
          if (validationErrors.length > 0) {
               setMessage(`कृपया सर्व आवश्यक माहिती भरा: ${validationErrors.join(", ")}`);
               return;
          }
          setMessage(null);
          if (currentStep < 7) setCurrentStep(currentStep + 1);
     };

     const handlePrev = () => {
          if (currentStep > 1) setCurrentStep(currentStep - 1);
     };

     const handleSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          const validationErrors = validateStep(7);
          if (validationErrors.length > 0) {
               setMessage(`कृपया सर्व आवश्यक माहिती भरा: ${validationErrors.join(", ")}`);
               return;
          }

          sessionStorage.setItem("weddingFormData", JSON.stringify(formData));
          window.location.href = `/order-flow/${id}`;
     };

     const validateStep = (step: number): string[] => {
          const requiredFieldsByStep: Record<number, (keyof typeof formData)[]> = {
               1: ["fromSide", "groomSurname", "brideSurname"],
               2: ["groomName", "groomFather"],
               3: ["brideName", "brideFather"],
               4: ["muhurat"],
               5: ["haldiDate"],
               6: ["venue"],
               7: ["inviter"],
          };

          const requiredFields = requiredFieldsByStep[step] || [];
          return requiredFields.filter((f) => !formData[f]);
     };

     if (loading) {
          return (
               <div className="mt-10">
                    <Loader />
               </div>
          );
     }

     if (error || !template) {
          return <p className="text-center mt-20">Template not found.</p>;
     }

     // Map step → image index
     const imageForStep =
          currentStep === 1
               ? template.thumbnailUrl
               : previewImages[currentStep - 1] || template.thumbnailUrl;

     const stepTransition = {
          initial: { opacity: 0, x: 50 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: -50 },
          transition: { duration: 0.4 },
     };

     return (
          <section className="min-h-screen">
               <div className="container mt-15 mb-20 mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                    <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center">
                         Customize Your <span className="grad-cl">Wedding Invitation</span>
                    </h1>


                    {/* Step indicator */}
                    <StepIndicator
                         steps={["Side", "Groom Info", "Bride Info", "Muhurat", "Haldi", "Venue", "Inviter"]}
                         currentStep={currentStep}
                    />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                         {/* Left Side - Image */}
                         <motion.div
                              key={currentStep}
                              {...stepTransition}
                              className="relative rounded-md shadow-xl overflow-hidden bg-gray-100 h-auto max-h-[90vh]"
                         >
                              <div className="relative w-full aspect-[3/4]">
                                   <Image
                                        src={imageForStep}
                                        alt={`Step ${currentStep}`}
                                        fill
                                        className="object-contain py-1"
                                   />
                              </div>
                         </motion.div>

                         {/* Right Side - Form Step */}
                         <motion.div
                              key={`form-${currentStep}`}
                              {...stepTransition}
                              className="rounded-md shadow-xl p-8 bg-gray-100"
                         >
                              <div className="mb-8 text-center">
                                   <h2 className="text-2xl font-bold text-pink-700 tracking-wide mb-2">
                                        ✨ शुभ विवाह - प्राथमिक तपशील ✨
                                   </h2>
                                   <p className="text-sm text-gray-500 font-medium">
                                        निमंत्रण पत्रिकेसाठी खालील माहिती अचूक भरा
                                   </p>
                              </div>


                              {message && (
                                   <div className="mb-4 px-4 py-2 rounded-md border border-red-400 text-red-600 bg-red-50">
                                        {message}
                                   </div>
                              )}

                              <form onSubmit={handleSubmit} className="space-y-5">
                                   <AnimatePresence mode="wait">
                                        <motion.div
                                             key={currentStep} // ✅ unique key per step
                                             {...stepTransition}
                                             className="space-y-4"
                                        >
                                             {currentStep === 1 && (
                                                  <div className="max-w-xl mx-auto p-8 bg-white rounded-xl shadow-xl border border-pink-100/50">

                                                       {/* SECTION 1: SIDE SELECTION */}
                                                       <div className="mb-10">
                                                            <label className="block text-base font-semibold text-gray-800 mb-4 pl-1">
                                                                 निमंत्रक (Inviter Side)
                                                            </label>

                                                            <div className="grid grid-cols-2 gap-5">
                                                                 {[
                                                                      { value: "Var Paksha", label: "वर पक्ष", subLabel: "(Groom's Side)", icon: <User size={20} /> },
                                                                      { value: "Vadhu Paksha", label: "वधू पक्ष", subLabel: "(Bride's Side)", icon: <Heart size={20} /> }
                                                                 ].map((item) => {
                                                                      const isSelected = formData.fromSide === item.value;
                                                                      return (
                                                                           <label
                                                                                key={item.value}
                                                                                className={`
                relative flex flex-col items-center justify-center gap-2 p-4 cursor-pointer rounded-md border transition-all duration-300
                ${isSelected
                                                                                          ? "border-pink-500 bg-pink-50 text-pink-700 shadow-md ring-1 ring-pink-500"
                                                                                          : "border-gray-200 text-gray-600 hover:border-pink-300 hover:bg-gray-50"}
              `}
                                                                           >
                                                                                <input
                                                                                     type="radio"
                                                                                     name="fromSide"
                                                                                     value={item.value}
                                                                                     checked={isSelected}
                                                                                     onChange={handleChange}
                                                                                     className="hidden"
                                                                                />

                                                                                <div className={isSelected ? "text-pink-600" : "text-gray-400"}>
                                                                                     {item.icon}
                                                                                </div>

                                                                                <div className="text-center">
                                                                                     <span className="block text-lg font-bold tracking-wide">{item.label}</span>
                                                                                     <span className="block text-xs font-normal opacity-70">{item.subLabel}</span>
                                                                                </div>
                                                                           </label>
                                                                      );
                                                                 })}
                                                            </div>
                                                       </div>

                                                       {/* SECTION 2: INPUT FIELDS (Using FloatingInput) */}
                                                       <div className="space-y-6">
                                                            <FloatingInput
                                                                 label="वराचे आडनाव (Groom's Surname)"
                                                                 name="groomSurname"
                                                                 value={formData.groomSurname}
                                                                 onChange={handleChange}
                                                                 placeholder="ex- Patil"
                                                            />
                                                            <FloatingInput
                                                                 label="वधूचे आडनाव (Bride's Surname)"
                                                                 name="brideSurname"
                                                                 value={formData.brideSurname}
                                                                 onChange={handleChange}
                                                                 placeholder="ex- Patil"
                                                            />
                                                       </div>
                                                  </div>
                                             )}

                                             {currentStep === 2 && (
                                                  <div className="max-w-xl mx-auto p-8 bg-white rounded-xl shadow-xl border border-pink-100/50">
                                                       <div className="space-y-6">
                                                            <FloatingInput
                                                            label="मुलाचे नाव"
                                                            name="groomName"
                                                            value={formData.groomName}
                                                            onChange={handleChange}
                                                                 placeholder="ex- Rajesh"
                                                       />
                                                            <FloatingInput
                                                            label="मुलाच्या वडिलांचे नाव"
                                                            name="groomFather"
                                                            value={formData.groomFather}
                                                            onChange={handleChange}
                                                                 placeholder="ex- Shri. Suresh"
                                                       />
                                                       <FileInput
                                                            label="मुलीचा फोटो"
                                                            file={formData.brideImage}
                                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                                                 handleImageChange(e, "bride")
                                                            }
                                                            onRemove={() => handleImageRemove("bride")}
                                                       />
                                                       </div>
                                                  </div>
                                             )}

                                             {currentStep === 3 && (
                                                  <div className="max-w-xl mx-auto p-8 bg-white rounded-xl shadow-xl border border-pink-100/50">
                                                       <div className="space-y-6">
                                                            <FloatingInput
                                                            label="मुलीचे नाव"
                                                            name="brideName"
                                                            value={formData.brideName}
                                                            onChange={handleChange}
                                                                 placeholder="ex- Sonali"
                                                       />
                                                            <FloatingInput
                                                            label="मुलीच्या वडिलांचे नाव"
                                                            name="brideFather"
                                                            value={formData.brideFather}
                                                            onChange={handleChange}
                                                                 placeholder="ex- Shri. Rajendra"
                                                       />
                                                       <FileInput
                                                            label="मुलाचा फोटो"
                                                            file={formData.groomImage}
                                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleImageChange(e, "groom")}
                                                            onRemove={() => handleImageRemove("groom")}
                                                       />
                                                       </div>
                                                  </div>
                                             )}

                                             {currentStep === 4 && (
                                                  <div className="max-w-xl mx-auto p-8 bg-white rounded-xl shadow-xl border border-pink-100/50">
                                                       <div className="space-y-6">
                                                            <FloatingDateTimeInput
                                                       label="मुहूर्त"
                                                       name="muhurat"
                                                       value={formData.muhurat}
                                                       onChange={handleChange}
                                                                 placeholder="ex- 2024-12-25 10:00"
                                                  />
                                                       </div>
                                                  </div>
                                             )}

                                             {currentStep === 5 && (
                                                  <div className="max-w-xl mx-auto p-8 bg-white rounded-xl shadow-xl border border-pink-100/50">
                                                       <div className="space-y-6">
                                                            <FloatingDateTimeInput
                                                       label="हळदी समारंभ"
                                                       name="haldiDate"
                                                       value={formData.haldiDate}
                                                       onChange={handleChange}
                                                                 placeholder="ex- 2024-12-24 08:00"
                                                  />
                                                       </div>
                                                  </div>
                                             )}

                                             {currentStep === 6 && (
                                                  <div className="max-w-xl mx-auto p-8 bg-white rounded-xl shadow-xl border border-pink-100/50">
                                                       <div className="space-y-6">
                                                            <FloatingTextArea
                                                       label="स्थळ"
                                                       name="venue"
                                                       value={formData.venue}
                                                       onChange={handleChange}
                                                                 placeholder="ex- Hotel Grand, Pune"
                                                  />
                                                       </div>
                                                  </div>
                                             )}

                                             {currentStep === 7 && (
                                                  <div className="max-w-xl mx-auto p-8 bg-white rounded-xl shadow-xl border border-pink-100/50">
                                                       <div className="space-y-6">
                                                            <FloatingTextArea
                                                       label="निमंत्रक"
                                                       name="inviter"
                                                       value={formData.inviter}
                                                       onChange={handleChange}
                                                                 placeholder="ex- Aaple Kutumbiy"
                                                  />
                                                       </div>
                                                  </div>
                                             )}
                                        </motion.div>
                                   </AnimatePresence>


                                   {/* Navigation Buttons */}
                                   <div className="flex justify-between pt-6">
                                        <Button
                                             type="button"
                                             onClick={handlePrev}
                                             disabled={currentStep === 1}
                                             // className="bg-gray-300 text-gray-700 hover:bg-gray-400 "
                                             variant="outline"
                                             className="px-10 py-4 mr-2 text-sm rounded-full disabled:opacity-50"
                                        >
                                             ← Back
                                        </Button>

                                        {currentStep < 7 ? (
                                             <Button
                                                  type="button"
                                                  onClick={handleNext}
                                                  className="search-bt  text-white py-4 px-10 text-lg rounded-full shadow-lg"
                                             >
                                                  Next →
                                             </Button>
                                        ) : (
                                             <Button
                                                  type="submit"
                                                  className="search-bt px-10 text-white py-3 text-lg rounded-full shadow-lg"
                                             >
                                                  Proceed to Order
                                             </Button>
                                        )}
                                   </div>
                              </form>
                         </motion.div>
                    </div>
               </div>
          </section>
     );
}

// Reusable field components
function FileInput({
     label,
     file,
     onChange,
     onRemove,
}: {
     label: string;
     file: File | null;
     onChange: React.ChangeEventHandler<HTMLInputElement>;
     onRemove?: () => void;
}) {
     return (
          <div>
               <label className="block font-semibold text-gray-700 mb-2">
                    {label}
               </label>
               <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-pink-400 rounded-xl cursor-pointer hover:bg-pink-50">
                    <UploadCloud className="w-6 h-6 text-pink-500 mb-2" />
                    <span className="text-sm text-gray-600">Upload Image</span>
                    <input
                         type="file"
                         accept="image/*"
                         onChange={onChange}
                         className="hidden"
                    />
               </label>
               {file && (
                    <div className="relative mt-2 w-20 h-20 group">
                         <Image
                              src={URL.createObjectURL(file)}
                              alt="Preview"
                              width={80}
                              height={80}
                              className="w-full h-full object-cover rounded-lg border cursor-pointer"
                         />
                         <button
                              type="button"
                              onClick={(e) => {
                                   e.preventDefault();
                                   if (onRemove) {
                                        onRemove();
                                   }
                              }}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition"
                         >
                              <X className="w-4 h-4" />
                         </button>
                    </div>
               )}
          </div>
     );
}

