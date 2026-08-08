"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useMemo, useCallback, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import OtpInput from "react-otp-input";
import Confetti from "react-confetti";
import { User, Mail, Phone, Copy, Check, Download, Shield, CreditCard, Smartphone, IndianRupee, Clock, ArrowLeft, Lock, CircleCheck } from "lucide-react";
import { Input } from "@headlessui/react";
import { QRCodeCanvas } from "qrcode.react";
import { useRef } from "react";
import Loader from "@/components/Loader";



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

const PAYMENT_CONFIG = {
  upiId: "yourupiid@upi",
  payeeName: "MagicWave Studio",
  supportPhone: "+91 98765 43210",
  supportEmail: "support@email.com",
};

const UPI_APPS = ["PhonePe", "Google Pay", "Paytm", "BHIM"];

interface PaymentPanelProps {
  templateTitle: string;
  amount: number;
  copied: boolean;
  setCopied: (val: boolean) => void;
  utr: string;
  setUtr: (val: string) => void;
  confirmed: boolean;
  onConfirmPayment: () => void;
  onPayLater: () => void;
  onBack: () => void;
}

const PaymentPanel = memo(({
  templateTitle,
  amount,
  copied,
  setCopied,
  utr,
  setUtr,
  confirmed,
  onConfirmPayment,
  onPayLater,
  onBack,
}: PaymentPanelProps) => {
  const qrRef = useRef<HTMLDivElement>(null);
  const { upiId, payeeName, supportPhone, supportEmail } = PAYMENT_CONFIG;
  const note = `Order: ${templateTitle}`;

  const upiUrl = useMemo(
    () => `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`,
    [amount, note, payeeName, upiId]
  );

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [setCopied, upiId]);

  const handleDownloadQR = useCallback(() => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = "magicwave-upi-qr.png";
    link.click();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Lock size={16} className="text-green-600" />
            <span className="text-xs font-semibold uppercase tracking-wider text-green-700">Secure Checkout</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Complete Payment</h2>
          <p className="text-sm text-gray-500 mt-1">Pay securely via UPI and confirm your transaction</p>
        </div>
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-pink-600 transition shrink-0 mt-1"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 items-start">
        {/* Left column — order details */}
        <div className="space-y-5 lg:sticky lg:top-6">
          <div className="rounded-xl border border-gray-200 bg-gray-50/80 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 bg-white">
              <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <CreditCard size={16} className="text-pink-600" />
                Order Summary
              </h3>
            </div>
            <div className="px-4 py-4 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">{templateTitle}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Digital wedding invitation video</p>
                </div>
                <p className="text-sm font-semibold text-gray-800 shrink-0">₹{amount}</p>
              </div>
              <div className="border-t border-dashed border-gray-200 pt-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">Total Amount</span>
                <span className="text-2xl font-bold text-pink-700 flex items-center gap-1">
                  <IndianRupee size={20} />
                  {amount}
                </span>
              </div>
              <p className="text-xs text-gray-400">All taxes included · One-time payment</p>
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-orange-200 bg-orange-50/50 p-4">
            <div className="flex items-start gap-3">
              <Clock size={18} className="text-orange-600 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800">Can&apos;t pay right now?</p>
                <p className="text-xs text-gray-500 mt-0.5">Place your order and complete payment later. We&apos;ll reach out to confirm.</p>
                <button
                  onClick={onPayLater}
                  className="mt-3 text-sm font-semibold text-orange-600 hover:text-orange-700 transition"
                >
                  Continue without payment →
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-4 text-center text-xs text-gray-500">
            <p className="mb-1 font-medium text-gray-700">Need help with payment?</p>
            <p className="font-medium text-gray-800">{supportPhone}</p>
            <p className="font-medium text-pink-600">{supportEmail}</p>
          </div>
        </div>

        {/* Right column — payment & confirmation */}
        <div className="space-y-5">
          <div className="rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 bg-white flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <Smartphone size={16} className="text-pink-600" />
                Pay with UPI
              </h3>
              <div className="flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full">
                <Shield size={12} />
                Encrypted
              </div>
            </div>

            <div className="p-4 space-y-4">
              <div className="flex flex-wrap gap-2">
                {UPI_APPS.map((app) => (
                  <span
                    key={app}
                    className="text-xs font-medium text-gray-600 bg-gray-100 px-2.5 py-1 rounded-full border border-gray-200"
                  >
                    {app}
                  </span>
                ))}
              </div>

              <div className="flex flex-col items-center">
                <div ref={qrRef} className="p-3 bg-white rounded-2xl border-2 border-gray-100 shadow-sm">
                  <QRCodeCanvas
                    value={upiUrl}
                    size={180}
                    bgColor="#ffffff"
                    fgColor="#111827"
                    level="M"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-3 text-center">Scan this QR with any UPI app on your phone</p>
              </div>

              <div className="rounded-lg bg-gray-50 border border-gray-200 p-3">
                <p className="text-xs text-gray-500 mb-1.5">Or pay manually using UPI ID</p>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-mono font-medium text-gray-900 truncate">{upiId}</p>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 text-xs font-medium text-pink-600 hover:text-pink-700 bg-pink-50 hover:bg-pink-100 px-3 py-1.5 rounded-lg transition shrink-0"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={upiUrl}
                  className="flex items-center justify-center gap-2 w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 font-semibold text-sm shadow-sm transition-colors"
                >
                  <Smartphone size={16} />
                  Open UPI App
                </a>
                <button
                  onClick={handleDownloadQR}
                  className="flex items-center justify-center gap-2 w-full bg-white text-gray-700 py-3 rounded-xl border border-gray-200 hover:bg-gray-50 font-medium text-sm transition-colors"
                >
                  <Download size={16} />
                  Download QR
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 bg-white">
              <h3 className="text-sm font-semibold text-gray-800">Confirm Your Payment</h3>
              <p className="text-xs text-gray-500 mt-0.5">Enter the UTR / Transaction ID after completing payment</p>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label htmlFor="utr" className="block text-xs font-medium text-gray-600 mb-1.5">
                  Transaction ID (UTR)
                </label>
                <input
                  id="utr"
                  type="text"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  placeholder="e.g. 123456789012"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500 transition"
                />
              </div>

              <button
                onClick={onConfirmPayment}
                disabled={confirmed}
                className="w-full search-bt text-white py-3 rounded-xl font-semibold text-sm shadow-md transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {confirmed ? (
                  <>
                    <CircleCheck size={18} />
                    Payment Confirmed
                  </>
                ) : (
                  "Confirm Payment"
                )}
              </button>

              {confirmed && (
                <p className="text-center text-sm text-green-600 font-medium flex items-center justify-center gap-1.5">
                  <Check size={16} />
                  Payment confirmation submitted successfully
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

PaymentPanel.displayName = "PaymentPanel";



interface OrderState {
  template: Template | null;
  formData: FormData | null;
  loading: boolean;
  error: string | null;
  step: number;
  userDetails: {
    name: string;
    email: string;
    phone: string;
    otp: string;
  };
  ui: {
    submitting: boolean;
    message: string | null;
    copied: boolean;
    utr: string;
    confirmed: boolean;
    showUTRConfetti: boolean;
  };
  windowSize: { width: number; height: number };
}

const initialState: OrderState = {
  template: null,
  formData: null,
  loading: true,
  error: null,
  step: 0,
  userDetails: {
    name: "",
    email: "",
    phone: "",
    otp: "",
  },
  ui: {
    submitting: false,
    message: null,
    copied: false,
    utr: "",
    confirmed: false,
    showUTRConfetti: false,
  },
  windowSize: { width: 0, height: 0 },
};

const OrderFlowPage = memo(() => {
  const { id } = useParams();
  const router = useRouter();
  const [state, setState] = useState<OrderState>(initialState);


  const steps = useMemo(() => ["Details", "Verify", "Payment", "Done"], []);

  const next = useCallback(() => {
    setState(prev => ({ ...prev, step: Math.min(prev.step + 1, steps.length - 1) }));
  }, [steps.length]);

  const prev = useCallback(() => {
    setState(prev => ({ ...prev, step: Math.max(prev.step - 1, 0) }));
  }, []);

  // Auto-scroll to top on step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [state.step]);

  const handleResize = useCallback(() => {
    setState(prev => ({
      ...prev,
      windowSize: {
        width: window.innerWidth,
        height: window.innerHeight,
      }
    }));
  }, []);

  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [handleResize]);

  const fetchData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      const [templateRes, savedFormData] = await Promise.all([
        fetch(`/api/templates/${id}`),
        Promise.resolve(sessionStorage.getItem('weddingFormData'))
      ]);

      if (!templateRes.ok) throw new Error("Template not found");
      if (!savedFormData) throw new Error("Form data not found. Please fill the form first.");

      const [templateData, formData] = await Promise.all([
        templateRes.json(),
        Promise.resolve(JSON.parse(savedFormData))
      ]);

      setState(prev => ({
        ...prev,
        template: templateData,
        formData,
        loading: false
      }));
    } catch (e) {
      setState(prev => ({
        ...prev,
        error: (e as Error).message,
        loading: false
      }));
    }
  }, [id]);

  useEffect(() => {
    if (id) fetchData();
  }, [id, fetchData]);


  const handleMobileVerification = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, ui: { ...prev.ui, submitting: true, message: null } }));

      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: state.template?._id,
          templateTitle: state.template?.title,
          amount: state.template?.price ? Number(state.template.price) : 0,
          currency: "INR",
          userEmail: state.userDetails.email,
          userName: state.userDetails.name,
          userMobile: state.userDetails.phone,
          paymentMethod: 'pending',
          details: {
            ...state.formData,
            language: "mr"
          },
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData?.error || "Order failed");

      setState(prev => ({
        ...prev,
        ui: { ...prev.ui, message: "Form data saved successfully!", submitting: false },
        step: Math.min(prev.step + 1, steps.length - 1)
      }));
    } catch {
      setState(prev => ({
        ...prev,
        ui: {
          ...prev.ui,
          message: "Failed to save form data. Please try again.",
          submitting: false
        }
      }));
    }
  }, [state.template, state.formData, state.userDetails, steps.length]);

  const updateUserDetails = (field: keyof typeof state.userDetails, value: string) => {
    setState(prev => ({
      ...prev,
      userDetails: { ...prev.userDetails, [field]: value }
    }));
  };

  const updateUI = (field: keyof typeof state.ui, value: string | boolean) => {
    setState(prev => ({
      ...prev,
      ui: { ...prev.ui, [field]: value }
    }));
  };

  const handleConfirmPayment = useCallback(() => {
    if (state.ui.utr.trim().length < 6) {
      setState(prev => ({
        ...prev,
        ui: { ...prev.ui, message: 'Please enter a valid Transaction ID (UTR).' },
      }));
      return;
    }
    setState(prev => ({
      ...prev,
      ui: { ...prev.ui, message: null, confirmed: true, showUTRConfetti: true },
    }));
    setTimeout(() => {
      setState(prev => ({
        ...prev,
        ui: { ...prev.ui, showUTRConfetti: false },
      }));
    }, 3000);
    setTimeout(() => next(), 2000);
  }, [state.ui.utr, next]);

  if (state.loading) {
    return (
      <div className="mt-10">
        <Loader />
      </div>


    );
  }

  if (state.error || !state.template || !state.formData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-red-50">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Something went wrong</h1>
          <p className="text-gray-600 mb-6">{state.error}</p>
          <button
            onClick={() => router.push(`/customize/${id}`)}
            className="bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700 transition-colors font-medium"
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
        <h1 className="text-3xl font-bold grad-cl mb-2">Finalize Your Order</h1>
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
                width: state.step > idx ? "1.5rem"     // completed steps
                  : state.step === idx ? "2rem" // active step
                    : "1.5rem",                         // upcoming steps
                height: state.step > idx ? "2rem"    // completed steps
                  : state.step === idx ? "2rem" // active step
                    : "2rem",                            // upcoming steps

                background:
                  state.step >= idx
                    ? "linear-gradient(150deg, #ff0073, rgb(255, 0, 0) 100%)"
                    : "white",
                color: state.step >= idx ? "white" : "rgb(55,65,81)",
              }}
            >
              {idx + 1}
            </div>

            {/* Step title */}
            <AnimatePresence mode="wait">
              {(state.step === idx || window.innerWidth >= 768) && (
                <motion.span
                  key={idx === state.step ? `active-${idx}` : `inactive-${idx}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.3 }}
                  className={`
              truncate text-xs sm:text-sm md:text-base 
              ${state.step === idx ? "grad-cl font-semibold" : "text-gray-500"}
              ${state.step === idx ? "block" : "hidden sm:block"}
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
                  {state.step > idx && (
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
      <div className={`w-full ${state.step === 2 ? "max-w-4xl" : "max-w-md"}`}>
        <AnimatePresence mode="wait">

          {state.step === 0 && (
            <motion.div
              key="details"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="rounded-2xl p-[2px] bg-gradient-to-r from-pink-600 via-red-500 to-yellow-500 shadow-xl"
            >
              <div className="bg-white rounded-2xl p-8">
                {/* Title */}
                <h2 className="text-2xl font-bold grad-cl bg-clip-text text-transparent mb-6 text-center">
                  Contact Information
                </h2>

                <form onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    updateUI('submitting', true);
                    const res = await fetch('/api/otp/send', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ phone: state.userDetails.phone })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data?.error || 'Failed to send OTP');
                    const devHint = data.devCode ? ` Dev OTP: ${data.devCode}` : '';
                    updateUI('message', `OTP sent to your phone.${devHint}`);
                    next();
                  } catch (err) {
                    updateUI('message', (err as Error).message || 'Failed to send OTP');
                  } finally {
                    updateUI('submitting', false);
                  }
                }}>

                  {/* Input Fields */}
                  <div className="space-y-6">

                    {/* Full Name */}
                    <div className="w-full max-w-sm min-w-[200px] mx-auto">
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 peer-focus:text-pink-500 transition" size={18} />
                        <input
                          type="text"
                          id="name"
                          value={state.userDetails.name}
                          onChange={(e) => updateUserDetails('name', e.target.value)}
                          placeholder=" "
                          required
                          className="peer w-full bg-transparent placeholder-transparent text-slate-700 text-sm border border-slate-200 rounded-full pl-10 pr-3 py-3 transition duration-300 ease focus:outline-none focus:border-pink-500 hover:border-slate-300 shadow-sm focus:shadow"
                        />
                        <label htmlFor="name" className="absolute cursor-text bg-white px-1 left-10 top-3 text-slate-400 text-sm transition-all transform origin-left    
                      peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-400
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
                          value={state.userDetails.email}
                          onChange={(e) => updateUserDetails('email', e.target.value)}
                          placeholder=" "
                          required
                          className="peer w-full bg-transparent placeholder-transparent text-slate-700 text-sm border border-slate-200 rounded-full pl-10 pr-3 py-3 transition duration-300 ease focus:outline-none focus:border-pink-500 hover:border-slate-300 shadow-sm focus:shadow"
                        />
                        <label htmlFor="email" className="absolute cursor-text bg-white px-1 left-10 top-3 text-slate-400 text-sm transition-all transform origin-left    
                      peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-400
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
                          value={state.userDetails.phone}
                          onChange={(e) => {
                            const val = e.target.value;
                            // Allow only digits, max 10, and restrict first digit to 6-9
                            if (/^[6-9]\d{0,9}$/.test(val) || val === "") {
                              updateUserDetails('phone', val);
                            }
                          }}
                          placeholder=" "
                          required
                          pattern="^[6-9]\d{9}$"
                          maxLength={10}
                          className="peer w-full bg-transparent placeholder-transparent text-slate-700 text-sm border border-slate-200 rounded-full pl-10 pr-3 py-3 transition duration-300 ease focus:outline-none focus:border-pink-500 hover:border-slate-300 shadow-sm focus:shadow"
                        />

                        <label htmlFor="phone" className="absolute cursor-text bg-white px-1 left-10 top-3 text-slate-400 text-sm transition-all transform origin-left    
                      peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-400
                      peer-focus:-top-2 peer-focus:text-xs peer-focus:text-pink-500 peer-focus:scale-90
                      peer-not-placeholder-shown:-top-2 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-slate-500 peer-not-placeholder-shown:scale-90">
                          Phone Number
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Button */}
                  <button
                    type="submit"
                    disabled={!state.userDetails.name || !state.userDetails.email || !state.userDetails.phone}
                    className="w-full text-lg search-bt text-white py-2 rounded-full mt-6 shadow-md  transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue
                  </button>
                </form>
              </div>
            </motion.div>
          )}


          {state.step === 1 && (
            <motion.div
              key="verify"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="rounded-2xl p-[2px] bg-gradient-to-r from-pink-600 via-red-500 to-yellow-500 shadow-xl"
            >
              <div className="bg-white rounded-2xl p-8 text-center">
                {/* Title */}
                <h2 className="text-2xl font-bold grad-cl bg-clip-text text-transparent mb-3">
                  Verify Phone Number
                </h2>
                <p className="text-gray-600 mb-6 text-sm">
                  We&apos;ve sent a <span className="font-semibold">4-digit OTP</span> to
                  <span className="text-green-600 font-medium"> {state.userDetails.phone}</span>
                </p>

                {/* OTP Inputs using react-otp-input */}
                <div className="flex justify-center mb-2">

                  <OtpInput
                    value={state.userDetails.otp}
                    onChange={(otp) => updateUserDetails('otp', otp)}
                    numInputs={4}
                    shouldAutoFocus
                    containerStyle="flex justify-center gap-2"
                    inputStyle={{
                      width: "3rem",
                      height: "3rem",
                    }}
                    renderInput={(props, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: idx * 0.1, type: "spring", stiffness: 300 }}
                      >
                        <input
                          {...props}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={1}
                          onInput={(e: React.FormEvent<HTMLInputElement>) => {
                            const input = e.currentTarget; // ✅ Type-safe access
                            input.value = input.value.replace(/[^0-9]/g, ""); // Only digits allowed
                          }}
                          className="w-12 h-12 text-xl font-semibold text-gray-800 text-center border border-gray-300 rounded-full focus:border-pink-500 focus:ring-2 focus:ring-pink-300 outline-none transition hover:border-pink-400"
                        />
                      </motion.div>
                    )}
                  />

                </div>

                {/* Buttons */}
                <div className="mt-8 flex justify-between items-center">
                  <button
                    onClick={prev}
                    className="text-sm font-medium text-gray-500 hover:text-pink-600 transition"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        updateUI('submitting', true);
                        // verify OTP first
                        const verifyRes = await fetch('/api/otp/verify', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ phone: state.userDetails.phone, code: state.userDetails.otp })
                        });
                        const verifyData = await verifyRes.json();
                        if (!verifyRes.ok) throw new Error(verifyData?.error || 'OTP verification failed');
                        // then proceed to create order
                        await handleMobileVerification();
                      } catch (err) {
                        updateUI('message', (err as Error).message || 'OTP verification failed');
                      } finally {
                        updateUI('submitting', false);
                      }
                    }}
                    disabled={state.userDetails.otp.length !== 4 || state.ui.submitting}
                    className="px-6 py-2 rounded-full search-bt text-white font-semibold shadow-md hover:shadow-lg transform hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {state.ui.submitting ? "Verifying..." : "Verify"}
                  </button>
                </div>
              </div>
            </motion.div>

          )}


          {state.step === 2 && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="rounded-2xl p-[2px] bg-gradient-to-r from-pink-600 via-red-500 to-yellow-500 shadow-xl"
            >
              <div className="bg-white rounded-2xl p-6 sm:p-8">
                <PaymentPanel
                  templateTitle={state.template.title}
                  amount={state.template.price}
                  copied={state.ui.copied}
                  setCopied={(val) => updateUI('copied', val)}
                  utr={state.ui.utr}
                  setUtr={(val) => updateUI('utr', val)}
                  confirmed={state.ui.confirmed}
                  onConfirmPayment={handleConfirmPayment}
                  onPayLater={next}
                  onBack={prev}
                />

                {state.ui.showUTRConfetti && (
                  <Confetti
                    width={state.windowSize.width}
                    height={state.windowSize.height}
                    numberOfPieces={120}
                    recycle={false}
                    gravity={0.4}
                    friction={0.99}
                    tweenDuration={3000}
                  />
                )}
              </div>
            </motion.div>
          )}




          {state.step === 3 && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="rounded-2xl p-[2px] bg-gradient-to-r from-pink-600 via-red-500 to-yellow-500 shadow-xl text-center"
            >
              <div className="bg-white rounded-2xl p-6">

                {/* 🎊 Confetti animation */}
                <Confetti width={state.windowSize.width} height={state.windowSize.height} />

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
                <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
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
      {state.ui.message && (
        <div className="mt-4 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 text-center">
          {state.ui.message}
        </div>
      )}
    </div>
  );

});

OrderFlowPage.displayName = 'OrderFlowPage';

export default OrderFlowPage;

