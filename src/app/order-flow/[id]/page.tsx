"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import OtpInput from "react-otp-input";
import Confetti from "react-confetti";
import { User, Mail, Phone } from "lucide-react";
import { Input } from "@headlessui/react";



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

interface FormData {
  fromSide: string;
  groomSurname: string;
  brideSurname: string;
  groomName: string;
  groomFather: string;
  brideName: string;
  brideFather: string;
  haldiDate: string;
  muhurat: string;
  venue: string;
  inviter: string;
  brideImage: File | null;
  groomImage: File | null;
}

export default function OrderFlowPage() {
  const { id } = useParams();
  const router = useRouter();
  const [template, setTemplate] = useState<Template | null>(null);
  const [formData, setFormData] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [step, setStep] = useState(0);
  const [otp, setOtp] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [windowSize, setWindowSize] = useState({
    width: 0,
    height: 0,
  });

  const steps = ["Details", "Verify", "Payment", "Done"];

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  useEffect(() => {
    // Function to update window size
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    // Set initial size
    handleResize();

    // Listen to resize
    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch template data
        const templateRes = await fetch(`/api/templates/${id}`);
        if (!templateRes.ok) throw new Error("Template not found");
        const templateData = await templateRes.json();
        setTemplate(templateData);

        // Get form data from sessionStorage
        const savedFormData = sessionStorage.getItem('weddingFormData');
        if (!savedFormData) {
          throw new Error("Form data not found. Please fill the form first.");
        }
        setFormData(JSON.parse(savedFormData));

      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchData();
  }, [id]);


  // Save form data after mobile verification (step 1 -> step 2)
  const handleMobileVerification = async () => {
    try {
      setSubmitting(true);

      // Save form data to database after mobile verification
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: template?._id,
          templateTitle: template?.title,
          amount: template?.price ? Number(template.price) : 0,
          currency: "INR",
          userEmail: email,
          userName: name,
          userMobile: phone,
          paymentMethod: 'pending',
          details: {
            ...formData,
            language: "mr"
          },
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData?.error || "Order failed");

      setMessage("Form data saved successfully!");
      next(); // Go to payment step

    } catch {
      setMessage("Failed to save form data. Please try again.");
    } finally {
      setSubmitting(false);
    }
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

  if (error || !template || !formData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push(`/customize/${id}`)}
            className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700"
          >
            Go Back to Form
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold grad-cl mb-2">Complete Your Order</h1>
        <p className="text-gray-600">Template: {template.title}</p>
      </div>



      {/* Stepper */}
      <div className="flex justify-center items-center gap-2 sm:gap-1 md:gap-2 lg:gap-4 mb-10 flex-wrap">
        {steps.map((s, idx) => (
          <div key={idx} className="flex items-center gap-1 sm:gap-1 md:gap-2 relative">
            {/* Step circle */}
            <div
              className={`flex items-center justify-center rounded-full font-bold shadow transition 
          text-white text-xs sm:text-sm md:text-base lg:text-lg`}
              style={{
                width: step >= idx ? "2rem" : "1.5rem",
                height: step >= idx ? "2rem" : "2rem",
                background:
                  step >= idx
                    ? "linear-gradient(150deg, #ff0073, rgb(255, 0, 0) 100%)"
                    : "white",
                color: step >= idx ? "white" : "rgb(55,65,81)",
              }}
            >
              {idx + 1}
            </div>

            {/* Step title */}
            <AnimatePresence mode="wait">
              {(step === idx || window.innerWidth >= 768) && (
                <motion.span
                  key={idx === step ? `active-${idx}` : `inactive-${idx}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3 }}
                  className={`
              truncate text-xs sm:text-sm md:text-base 
              ${step === idx ? "grad-cl font-semibold" : "text-gray-500"}
              ${step === idx ? "block" : "hidden sm:block"}
            `}
                >
                  {s}
                </motion.span>
              )}
            </AnimatePresence>

            {idx < steps.length - 1 && (
              <div className="relative flex items-center">
                <div
                  className="h-[3px] w-8 sm:w-12 md:w-16 lg:w-24 rounded-full bg-gray-300 overflow-hidden"
                >
                  {/* Animated fill */}
                  {step > idx && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 0.6 }}
                      className="h-full bg-gradient-to-r from-pink-600 to-red-500"
                    />
                  )}
                </div>
              </div>
            )}



          </div>
        ))}
      </div>




      {/* Step Content */}
      <div className="w-full max-w-md">
        <AnimatePresence mode="wait">

          {step === 0 && (
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="rounded-2xl p-[2px] bg-gradient-to-r from-pink-600 to-red-500 shadow-xl"
            >
              <div className="bg-white rounded-2xl p-8">
                {/* Title */}
                <h2 className="text-2xl font-bold grad-cl bg-clip-text text-transparent mb-6 text-center">
                  Enter Your Contact Details
                </h2>

                {/* Input Fields */}
                <div className="space-y-6">

                  {/* Full Name */}
                  <div className="w-full max-w-sm min-w-[200px] mx-auto">
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-pink-500 transition" size={18} />
                      <input
                        type="text"
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder=" "
                        required
                        className="peer w-full bg-transparent placeholder-transparent text-slate-700 text-sm border border-slate-200 rounded-md pl-10 pr-3 py-3 transition duration-300 ease focus:outline-none focus:border-pink-500 hover:border-slate-300 shadow-sm focus:shadow"
                      />
                      <label htmlFor="name" className="absolute cursor-text bg-white px-1 left-10 top-2.5 text-slate-400 text-sm transition-all transform origin-left    
                      peer-placeholder-shown:top-2.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-400
                      peer-focus:-top-2 peer-focus:text-xs peer-focus:text-pink-500 peer-focus:scale-90
                      peer-not-placeholder-shown:-top-2 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-slate-500 peer-not-placeholder-shown:scale-90">
                        Full Name
                      </label>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="w-full max-w-sm min-w-[200px] mx-auto">
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-pink-500 transition" size={18} />
                      <Input
                        type="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder=" "
                        required
                        className="peer w-full bg-transparent placeholder-transparent text-slate-700 text-sm border border-slate-200 rounded-md pl-10 pr-3 py-3 transition duration-300 ease focus:outline-none focus:border-pink-500 hover:border-slate-300 shadow-sm focus:shadow"
                      />
                      <label htmlFor="email" className="absolute cursor-text bg-white px-1 left-10 top-2.5 text-slate-400 text-sm transition-all transform origin-left    
                      peer-placeholder-shown:top-2.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-400
                      peer-focus:-top-2 peer-focus:text-xs peer-focus:text-pink-500 peer-focus:scale-90
                      peer-not-placeholder-shown:-top-2 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-slate-500 peer-not-placeholder-shown:scale-90">
                        Email Address
                      </label>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="w-full max-w-sm min-w-[200px] mx-auto">
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-pink-500 transition" size={18} />
                      <Input
                        type="tel"
                        id="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder=" "
                        required
                        pattern="^\+?[0-9\s\-()]{7,15}$"
                        className="peer w-full bg-transparent placeholder-transparent text-slate-700 text-sm border border-slate-200 rounded-md pl-10 pr-3 py-3 transition duration-300 ease focus:outline-none focus:border-pink-500 hover:border-slate-300 shadow-sm focus:shadow"
                      />
                      <label htmlFor="phone" className="absolute cursor-text bg-white px-1 left-10 top-2.5 text-slate-400 text-sm transition-all transform origin-left    
                      peer-placeholder-shown:top-2.5 peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-400
                      peer-focus:-top-2 peer-focus:text-xs peer-focus:text-pink-500 peer-focus:scale-90
                      peer-not-placeholder-shown:-top-2 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-slate-500 peer-not-placeholder-shown:scale-90">
                        Phone Number
                      </label>
                    </div>
                  </div>
                </div>

                {/* Button */}
                <button
                  onClick={next}
                  disabled={!name || !email || !phone}
                  className="w-full text-lg search-bt text-white py-2 rounded-full mt-6 shadow-md  transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              </div>
            </motion.div>
          )}


          {step === 1 && (
            <motion.div
              key="verify"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="rounded-2xl p-[2px] bg-gradient-to-r from-pink-600 to-red-500 shadow-lg"
            >
              <div className="bg-white rounded-2xl p-6 text-center justify-center">
                <h2 className="text-xl font-bold grad-cl mb-4 text-center">
                  Verify Your Mobile Number
                </h2>
                <p className="text-gray-600 mb-4">
                  We&apos;ve sent a 4-digit OTP to {phone}
                </p>
                <OtpInput
                  value={otp}
                  onChange={setOtp}
                  numInputs={4}
                  inputStyle={{
                    width: "3rem",
                    height: "3rem",
                    margin: "0 0.5rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #d1d5db",
                  }}
                  renderSeparator={<span>-</span>}
                  renderInput={(props) => <input {...props} />}
                />
                <p className="text-xs text-gray-500 mt-2">Demo OTP: 1234</p>
                <div className="mt-6 flex justify-between">
                  <button
                    onClick={prev}
                    className=" text-sm font-medium text-gray-600 hover:text-pink-600 transition"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={handleMobileVerification}
                    disabled={otp.length !== 4 || submitting}
                    className="px-6 py-2 rounded-full search-bt text-white disabled:cursor-not-allowed"
                  >
                    {submitting ? "Saving..." : "Verify"}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="rounded-2xl p-[2px] bg-gradient-to-r from-pink-600 to-red-500 shadow-lg"
            >
              <div className="bg-white rounded-2xl p-6">

                <h2 className="text-xl font-bold grad-cl mb-4 text-center">
                  Payment
                </h2>
                <div className="bg-pink-50 p-4 rounded-lg mb-4">
                  <p className="text-gray-600">{template.title}</p>
                  <p className="text-2xl font-bold text-pink-700">
                    ₹{template.price}
                  </p>
                </div>
                <div className="space-y-4">
                  <button
                    onClick={next}
                    className="w-full bg-green-600 text-white py-2 rounded-full hover:bg-green-700"
                  >
                    Pay Now
                  </button>
                  <button
                    onClick={next}
                    className="w-full bg-orange-600 text-white py-2 rounded-full hover:bg-orange-700"
                  >
                    Pay Later
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="rounded-2xl p-[2px] bg-gradient-to-r from-pink-600 to-red-500 shadow-lg text-center"
            >
              <div className="bg-white rounded-2xl p-6">

                {/* 🎊 Confetti animation */}
                <Confetti width={windowSize.width} height={windowSize.height} />

                {/* ✅ Gradient check icon */}
                <div className="flex justify-center mb-6">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
                    style={{
                      background: "linear-gradient(150deg, #ff0073, rgb(255, 0, 0) 100%)",
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-10 w-10 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>

                {/* Success title */}
                <h2 className="text-2xl font-bold text-slate-800 mb-2">
                  Order Successful
                </h2>

                {/* Success description */}
                <p className="text-gray-600 mb-6">
                  <span className="grad-cl font-semibold">Congratulations!!</span>{" "}
                  Your Order Has Been Successfully Placed! <br />
                  You Will Receive An Order Confirmation Email With Details Of Your Order.
                </p>

                {/* Buttons (optional, if you want to keep them) */}
                <div className="space-y-4">
                  <button
                    onClick={() => router.push('/templates')}
                    className="w-full search-bt text-white py-2 rounded-full shadow "
                  >
                    Browse More Templates
                  </button>
                  <div className="w-full p-[2px] rounded-full bg-gradient-to-r from-pink-600 to-red-500">
                    <button
                      onClick={() => router.push('/')}
                      className="w-full bg-white text-pink-600 py-2 rounded-full hover:bg-pink-50"
                    >
                      Go to Home
                    </button>
                  </div>

                </div>
              </div>
            </motion.div>
          )}


        </AnimatePresence>
      </div>

      {/* Message Display */}
      {message && (
        <div className="mt-4 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 text-center">
          {message}
        </div>
      )}
    </div>
  );

}

