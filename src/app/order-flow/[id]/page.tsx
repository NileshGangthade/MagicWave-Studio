"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import OtpInput from "react-otp-input";
import Confetti from "react-confetti";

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

  const steps = ["Details", "Verify", "Payment", "Done"];

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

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
        <h1 className="text-3xl font-bold text-pink-700 mb-2">Complete Your Order</h1>
        <p className="text-gray-600">Template: {template.title}</p>
      </div>

      {/* Stepper */}
      <div className="flex justify-center items-center gap-4 mb-10">
        {steps.map((s, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 flex items-center justify-center rounded-full font-bold ${
                step >= idx
                  ? "bg-pink-600 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {idx + 1}
            </div>
            <span
              className={`${
                step >= idx ? "text-pink-600 font-semibold" : "text-gray-500"
              }`}
            >
              {s}
            </span>
            {idx < steps.length - 1 && (
              <div className="w-12 h-[2px] bg-gray-300" />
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
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h2 className="text-xl font-bold text-pink-700 mb-4">
                Enter Your Contact Details
              </h2>
              <div className="space-y-4">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full border rounded-lg px-4 py-2"
                  required
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full border rounded-lg px-4 py-2"
                  required
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full border rounded-lg px-4 py-2"
                  required
                />
              </div>
              <button
                onClick={next}
                disabled={!name || !email || !phone}
                className="w-full bg-pink-600 text-white py-2 rounded-lg hover:bg-pink-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed mt-4"
              >
                Continue
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="verify"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="bg-white rounded-2xl shadow-lg p-6 text-center"
            >
              <h2 className="text-xl font-bold text-pink-700 mb-4">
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
                  className="px-4 py-2 rounded-lg border text-gray-600"
                >
                  Back
                </button>
                <button
                  onClick={handleMobileVerification}
                  disabled={otp.length !== 4 || submitting}
                  className="px-4 py-2 rounded-lg bg-pink-600 text-white hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {submitting ? "Saving..." : "Verify"}
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="bg-white rounded-2xl shadow-lg p-6 text-center"
            >
              <h2 className="text-xl font-bold text-pink-700 mb-4">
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
                  className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                >
                  Pay Now
                </button>
                <button
                  onClick={next}
                  className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700"
                >
                  Pay Later
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="bg-white rounded-2xl shadow-lg p-6 text-center relative"
            >
              <Confetti width={400} height={400} />
              <h2 className="text-2xl font-bold text-green-600 mb-4">
                🎉 Order Confirmed!
              </h2>
              <p className="text-gray-600 mb-4">
                Thank you for your order. We&apos;ll send your video soon!
              </p>
              <div className="space-y-4">
                <button
                  onClick={() => router.push('/templates')}
                  className="w-full bg-pink-600 text-white py-2 rounded-lg hover:bg-pink-700"
                >
                  Browse More Templates
                </button>
                <button
                  onClick={() => router.push('/')}
                  className="w-full border border-pink-600 text-pink-600 py-2 rounded-lg hover:bg-pink-50"
                >
                  Go to Home
                </button>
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
