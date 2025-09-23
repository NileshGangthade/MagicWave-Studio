"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import DeviceFrame from "@/components/DeviceFrame";

const steps = [
     {
          id: 1,
          title: "Choose the Invitation Type",
          description:
               "Select the type of event (e.g., Marathi wedding, birthday, baby shower) and format (digital or print).",
          desktopImage: "/images/steps/desktop/desk-sc.png",
          mobileImage: "/images/steps/mobile/mobile-sc.png",
     },
     {
          id: 2,
          title: "Provide Event Details",
          description:
               "Enter names, dates, venue, and other important details for your invitation.",
          desktopImage: "/images/steps/desktop/desk-sc.png",
          mobileImage: "/images/steps/mobile/mobile-sc.png",
     },
     {
          id: 3,
          title: "Select Design Preferences",
          description:
               "Pick your favorite template, colors, music, and style for the video.",
         desktopImage: "/images/steps/desktop/desk-sc.png",
          mobileImage: "/images/steps/mobile/mobile-sc.png",
     },
     {
          id: 4,
          title: "Review & Approval",
          description:
               "Preview your design, request revisions, and approve the final version.",
          desktopImage: "/images/steps/desktop/desk-sc.png",
          mobileImage: "/images/steps/mobile/mobile-sc.png",
     },
     {
          id: 5,
          title: "Payment & Delivery",
          description:
               "Complete your payment securely and receive your digital invite link.",
          desktopImage: "/images/steps/desktop/desk-sc.png",
          mobileImage: "/images/steps/mobile/mobile-sc.png",
     },
     {
          id: 6,
          title: "Receive Your Invitations",
          description:
               "Get your final Marathi wedding invitation video delivered instantly.",
          desktopImage: "/images/steps/desktop/desk-sc.png",
          mobileImage: "/images/steps/mobile/mobile-sc.png",
     },
];

export default function Services() {
     const [current, setCurrent] = useState(0);
     const refs = useRef<(HTMLLIElement | null)[]>([]);

     // auto step change
     useEffect(() => {
          const interval = setInterval(() => {
               setCurrent((prev) => (prev + 1) % steps.length);
          }, 7000); // change every 3s

          return () => clearInterval(interval);
     }, []);

     const itemVariants = {
          hidden: { opacity: 0, y: 28 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
     };

     const handleSelect = (idx: number) => {
          setCurrent(idx);
          const el = refs.current[idx];
          if (el) {
               el.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
     };

     return (
          <div id="services" className="services section">
               <div className="max-w-7xl mx-auto px-4">
                    <div className="flex flex-wrap -mx-4">
                         <div className="w-full lg:w-2/3 px-4 lg:ml-[16.666%]">
                              <div className="section-heading">
                                   <h4>
                                        Amazing{" "}
                                        <span className="grad-cl">
                                             <em>Services &amp; Features</em>
                                        </span>{" "}
                                        for you
                                   </h4>
                                   <img className="w-[100%]" src="/images/heading-line-dec.png" alt="" />
                                   <p>
                                        “MagicWave Studio delivers a seamless, user-friendly interface
                                        designed to help you personalize and share beautiful Marathi
                                        wedding invitation videos with ease.”
                                   </p>
                              </div>
                         </div>
                    </div>
               </div>

               <section className="py-16 ">
                    <div className="container mx-auto px-4 max-w-7xl">
                         <div className="grid md:grid-cols-[1.3fr_1fr] gap-5 items-center">
                              {/* Left: Image */}
                              <div className="flex justify-center">
                                   {/* Show laptop on desktop */}
                                   <div className="hidden min-[600px]:block">
                                        <DeviceFrame
                                             frame="/images/mac-bg.png" // device frame
                                            screenshot={steps[current].desktopImage} // step screenshot
                                             type="laptop"
                                        />
                                   </div>

                                   {/* Show mobile on small screens */}
                                   <div className="block min-[600px]:hidden">
                                        <DeviceFrame
                                             frame="/images/mobile-bg.png" // device frame
                                              screenshot={steps[current].mobileImage} // step screenshot
                                             type="mobile"
                                        />
                                   </div>

                              </div>

                              {/* Right: Steps */}
                              <div className="relative ml-6">
                                   {/* Vertical line behind numbers only */}
                                   <div aria-hidden className="absolute left-11 top-0 bottom-0 w-px border-l border-dashed border-gray-400" />

                                   <ul className="space-y-8">
                                        {steps.map((step, idx) => (
                                             <motion.li
                                                  key={step.id}
                                                  ref={(el) => {
                                                       refs.current[idx] = el;
                                                  }}
                                                  initial="hidden"
                                                  whileInView="visible"
                                                  viewport={{ amount: 0.3, once: false }}
                                                  variants={itemVariants}
                                                  className="relative pl-6"
                                             >
                                                  {/* Clickable header */}
                                                  <button
                                                       type="button"
                                                       onClick={() => handleSelect(idx)}
                                                       aria-current={current === idx ? "step" : undefined}
                                                       className="grid grid-cols-[40px_1fr] gap-4 items-start w-full text-left"
                                                  >
                                                       {/* Number circle */}
                                                       <span className={"relative z-10 flex items-center justify-center w-10 h-10 font-semibold transition"}>
                                                            {/* Outer gradient ring */}
                                                            <span className={`absolute inset-0 rounded-full p-[2px] ${current === idx ? "" : "bg-gradient-to-r from-[#ff0073] to-red-500"
                                                                 }`}>
                                                                 {/* Inner white circle */}
                                                                 <span className={`flex items-center justify-center w-full h-full rounded-full ${current === idx
                                                                      ? "text-white shadow"
                                                                      : "bg-white text-gray-700"
                                                                      }`}
                                                                      style={{
                                                                           background: current === idx
                                                                                ? "linear-gradient(150deg, #ff0073, rgb(255, 0, 0) 100%)"
                                                                                : "white",
                                                                      }}>
                                                                      {step.id}
                                                                 </span>
                                                            </span>
                                                       </span>

                                                       {/* Title */}
                                                       <span
                                                            className={`text-lg font-semibold ${current === idx ? "text-slate-900" : "text-slate-800"
                                                                 }`}
                                                       >
                                                            {step.title}
                                                       </span>
                                                  </button>

                                                  {/* Description: only active step is visible (animated open/close) */}
                                                  <motion.div
                                                       initial={false}
                                                       animate={current === idx ? "open" : "collapsed"}
                                                       variants={{
                                                            open: { height: "auto", opacity: 1, marginTop: 8 },
                                                            collapsed: { height: 0, opacity: 0, marginTop: 0 },
                                                       }}
                                                       transition={{ duration: 0.28 }}
                                                       className="overflow-hidden pl-[56px]"
                                                  >
                                                       <p className="text-gray-600 text-sm whitespace-pre-line">
                                                            {step.description}
                                                       </p>
                                                  </motion.div>
                                             </motion.li>
                                        ))}
                                   </ul>
                              </div>
                         </div>
                    </div>
               </section>
          </div>
     );
}
