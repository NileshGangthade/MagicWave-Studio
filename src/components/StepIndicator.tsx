"use client";

import { motion, AnimatePresence } from "framer-motion";

interface StepIndicatorProps {
     steps: string[];
     currentStep: number; // 1-based
}

export default function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
     return (
          <div className="overflow-x-auto w-full scrollbar-hide mb-10">
               <div className="flex items-center justify-center gap-4 min-w-max px-2">
                    {steps.map((label, idx) => (
                         <div key={idx} className="flex items-center  gap-2 relative">
                              {/* Step circle */}
                              <div
                                   className="flex items-center justify-center rounded-full font-bold text-xs sm:text-sm md:text-base flex-shrink-0 transition"
                                   style={{
                                        width: currentStep > idx + 1 ? 20 : currentStep === idx + 1 ? 35 : 20,
                                        height: currentStep > idx + 1 ? 32 : currentStep === idx + 1 ? 35 : 32,

                                        background: currentStep > idx ? "linear-gradient(150deg, #ff0073, rgb(255,0,0))" : "#fff",
                                        color: currentStep > idx ? "#fff" : "#374151",
                                        boxShadow: currentStep > idx ? "0 6px 18px rgba(255,0,115,0.12)" : undefined,
                                        border: currentStep > idx ? "#fff" : "linear-gradient(150deg, #ff0073, rgb(255,0,0))",

                                   }}
                              >
                                   {idx + 1}
                              </div>

                              {/* Step label */}
                              <AnimatePresence mode="wait">
                                   {(currentStep === idx + 1 || typeof window !== "undefined" && window.innerWidth >= 768) && (
                                        <motion.span
                                             key={idx}
                                             initial={{ opacity: 0, x: -10 }}
                                             animate={{ opacity: 1, x: 0 }}
                                             exit={{ opacity: 0, x: 10 }}
                                             transition={{ duration: 0.2 }}
                                             className={`${currentStep === idx + 1 ? "bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-red-500 font-semibold" : "text-gray-500"} truncate text-xs sm:text-sm md:text-base`}
                                        >
                                             {label}
                                        </motion.span>
                                   )}
                              </AnimatePresence>

                              {/* Connector line */}
                              {idx < steps.length - 1 && (
                                   <div className="relative flex items-center flex-shrink-0">
                                        <div className="h-[3px] w-5 sm:w-5 md:w-10 lg:w-15 rounded-full bg-gray-300 overflow-hidden">
                                             {currentStep > idx + 1 && (
                                                  <motion.div
                                                       initial={{ width: 0 }}
                                                       animate={{ width: "100%" }}
                                                       transition={{ duration: 0.5 }}
                                                       className="h-full bg-gradient-to-r from-pink-600 to-red-500"
                                                  />
                                             )}
                                        </div>
                                   </div>
                              )}
                         </div>
                    ))}
               </div>
          </div>
     );
}
