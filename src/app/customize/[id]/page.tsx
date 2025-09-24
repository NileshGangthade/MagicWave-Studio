"use client";

import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
// import allTemplates from "@/data/templates";
import { useState } from "react";
import Image from "next/image";

export default function CustomizePage() {
     const { id } = useParams();
     const template = allTemplates.find((t) => t.id.toString() === id);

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
     });

     // Contact info for the order (not displayed in UI snippet earlier)
     const [userEmail, setUserEmail] = useState("");
     const [userName, setUserName] = useState("");
     const [submitting, setSubmitting] = useState(false);
     const [message, setMessage] = useState<string | null>(null);

     if (!template) {
          return <p className="text-center mt-20">Template not found.</p>;
     }

     const handleChange = (
          e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
     ) => {
          setFormData({ ...formData, [e.target.name]: e.target.value });
     };

     const handleSubmit = async (e: React.FormEvent) => {
          e.preventDefault();
          setMessage(null);
          try {
               setSubmitting(true);
               const res = await fetch("/api/orders", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                         templateId: template.id,
                         templateTitle: template.title,
                         amount: template.price ? Number(template.price) : 0,
                         currency: "INR",
                         userEmail,
                         userName,
                         details: { ...formData, language: "mr" },
                    }),
               });
               const data = await res.json();
               if (!res.ok) throw new Error(data?.error || "Order failed");
               setMessage("आपला ऑर्डर यशस्वीरित्या नोंदवला गेला आहे.");
               // TODO: redirect to payment or confirmation page if needed
          } catch {
               setMessage("ऑर्डर रजिस्टर करण्यात अडचण आली. पुन्हा प्रयत्न करा.");
          } finally {
               setSubmitting(false);
          }
     };

     return (
          <section className="min-h-screen">
               <div className="container mt-15 mb-20 mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                    <h1 className="text-3xl md:text-4xl font-bold mb-12 text-center">
                         Customize Your <span className="grad-cl">Wedding Invitation</span>
                    </h1>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                         {/* --- Left: Preview Image --- */}
                         <div className="flex justify-center items-start">
                              <Image
                                   src={""} // 👉 template.preview
                                   alt="Template Preview"
                                   width={500}
                                   height={700}
                                   className="rounded-2xl shadow-xl max-w-full h-auto"
                              />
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

                              <form onSubmit={handleSubmit} className="space-y-4">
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

                                   {/* Contact details */}
                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                             <label className="block text-sm font-medium mb-1">आपला ईमेल</label>
                                             <input
                                                  type="email"
                                                  value={userEmail}
                                                  onChange={(e) => setUserEmail(e.target.value)}
                                                  placeholder="उदा. you@example.com"
                                                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                                  required
                                             />
                                        </div>
                                        <div>
                                             <label className="block text-sm font-medium mb-1">आपले नाव</label>
                                             <input
                                                  type="text"
                                                  value={userName}
                                                  onChange={(e) => setUserName(e.target.value)}
                                                  placeholder="उदा. अमित पाटील"
                                                  className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
                                             />
                                        </div>
                                   </div>

                                   {/* Payment Button */}
                                   <Button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-pink-600 hover:bg-pink-700 text-white py-3 text-lg rounded-xl shadow-lg mt-6"
                                   >
                                        {submitting ? "Processing..." : "Proceed to Payment"}
                                   </Button>
                              </form>
                         </div>
                    </div>
               </div>
          </section>
     );
}
