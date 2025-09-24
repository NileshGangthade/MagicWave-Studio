import Link from "next/link";
import {
     FaInstagram,
     FaFacebook,
     FaTelegram,
     FaLinkedin,
     FaYoutube,
     FaWhatsapp,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

export default function Footer() {
     return (
          <footer id="contactus" className="relative py-10 pb-5 overflow-hidden z-12">
             
               <div className="relative  max-w-7xl mx-auto px-4">
                    {/* Branding */}
                    <div className="text-center mb-6 brand">
                         <Link
                              href="/"
                              className="flex items-center justify-center gap-2 mb-2"
                         >
                              <h4
                                   className="text-6xl font-semibold grad-cl"
                                   style={{
                                        fontFamily: "var(--font-tangerine)",
                                        fontWeight: 700,
                                   }}
                              >
                                   MagicWave Studio
                              </h4>
                         </Link>
                         <p className="text-sm text-black lg:mt-8">
                              Beautifully crafted <br /> Marathi Wedding Invitation Video
                              Templates
                         </p>
                    </div>

                    {/* Newsletter Form */}
                    <div className="mb-10 mt-10 lg:mt-20 lg:mb-20">
                         <form
                              id="search"
                              action="#"
                              method="GET"
                              className="max-w-lg mx-auto"
                         >
                              <div className="flex flex-col sm:flex-row gap-5">
                                   <input
                                        type="email"
                                        name="address"
                                        className="px-2 py-2"
                                        placeholder="Email Address..."
                                        required
                                       
                                   />
                                   <button type="submit" className="px-6 py-2 search-bt">
                                        Get Updates →
                                   </button>
                              </div>
                         </form>
                    </div>

                    {/* Links & Contact */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-center mb-10">
                         {/* Quick Links */}
                         <div >
                              <h4 className="grad-cl font-semibold mb-4">Quick Links</h4>
                              <ul className="space-y-2">
                                   <li>
                                        <Link href="/#top" className="hover:text-red-500">
                                             Home
                                        </Link>
                                   </li>
                                   <li>
                                        <Link href="/#services" className="hover:text-red-500">
                                             Services
                                        </Link>
                                   </li>
                                   <li>
                                        <Link href="/#about" className="hover:text-red-500">
                                             About
                                        </Link>
                                   </li>
                                   <li>
                                        <Link href="/#templates" className="hover:text-red-500">
                                             Templates
                                        </Link>
                                   </li>
                              </ul>
                         </div>

                         {/* Social Links */}
                         <div className="flex flex-col items-center justify-center">
                              <h4 className="grad-cl font-semibold mb-4">Follow Us</h4>
                              <div className="flex space-x-6 ">
                                   <a
                                        href="https://instagram.com"
                                        target="_blank"
                                        className="hover:text-pink-500"
                                   >
                                        <FaInstagram size={25} />
                                   </a>
                                   <a
                                        href="https://youtube.com"
                                        target="_blank"
                                        className="hover:text-red-600"
                                   >
                                        <FaYoutube size={30} />
                                   </a>
                                   <a
                                        href="https://wa.me/919876543210"
                                        target="_blank"
                                        className="hover:text-green-500"
                                   >
                                        <FaWhatsapp size={25} />
                                   </a>
                                   <a
                                        href="https://facebook.com"
                                        target="_blank"
                                        className="hover:text-blue-600"
                                   >
                                        <FaFacebook size={25} />
                                   </a>
                                   <a
                                        href="https://twitter.com"
                                        target="_blank"
                                        className="hover:text-sky-500"
                                   >
                                        <FaXTwitter size={25} />
                                   </a>
                                   <a
                                        href="https://linkedin.com"
                                        target="_blank"
                                        className="hover:text-blue-700"
                                   >
                                        <FaLinkedin size={25} />
                                   </a>
                                   <a
                                        href="https://t.me"
                                        target="_blank"
                                        className="hover:text-sky-400"
                                   >
                                        <FaTelegram size={25} />
                                   </a>
                              </div>

                         </div>

                         {/* Contact Info */}
                         <div>
                              <h4 className="grad-cl font-semibold mb-4">Contact</h4>
                              <ul className="space-y-2 text-sm">
                                   <li>
                                        Email:{" "}
                                        <a
                                             href="mailto:support@magicwave.in"
                                             className="hover:text-red-500"
                                        >
                                             support@magicwave.in
                                        </a>
                                   </li>
                                   <li>
                                        Phone:{" "}
                                        <a href="tel:+919876543210" className="hover:text-red-500">
                                             +91 98765 43210
                                        </a>
                                   </li>
                                   <li>
                                        WhatsApp:{" "}
                                        <a
                                             href="https://wa.me/919876543210"
                                             target="_blank"
                                             className="hover:text-red-500"
                                        >
                                             Chat with us
                                        </a>
                                   </li>
                              </ul>
                         </div>
                    </div>

                    {/* Copyright */}
                    <div className="text-center border-t border-black pt-6">
                         <p className="text-gray-600 text-sm">
                              &copy; {new Date().getFullYear()} MagicWave Studio. All Rights
                              Reserved.
                         </p>
                    </div>
               </div>
          </footer>
     );
}
