"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null); // 👈 ref for the mobile menu

  const menuVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { staggerChildren: 0.1, when: "beforeChildren" },
    },
    exit: { opacity: 0, y: -20, transition: { duration: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: { opacity: 1, y: 0 },
  };

  // ✅ Close menu on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    // cleanup
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <header className="header-area header-sticky relative z-12">
      <div className="max-w-7xl mx-auto px-4">
        <nav className="main-nav flex justify-between items-center mt-8">
          {/* Logo */}
          <Link
            href="/#top"
            className="logo text-6xl"
            style={{ fontFamily: "var(--font-tangerine)", fontWeight: 700 }}
            onClick={() => setMenuOpen(false)} // ✅ closes on logo click
          >
            MagicWave
          </Link>

          {/* Desktop Nav */}
          <ul className="desk hidden md:flex items-center space-x-5">
            <li><Link href="/#top">Home</Link></li>
            <li><Link href="/#about">About</Link></li>
            <li><Link href="/#services">Services</Link></li>
            <li><Link href="/#templates">Templates</Link></li>
            <li><Link href="/#contactus">Contact Us</Link></li>
            <li>
              <div className="gradient-button">
                <Link href="/templates">
                  <i className="fa fa-sign-in-alt"></i> Get Started
                </Link>
              </div>
            </li>
          </ul>

          {/* Mobile Menu Trigger */}
          <a
            className={`menu-trigger ${menuOpen ? "active" : ""} md:hidden`}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span></span>
          </a>
        </nav>

        {/* Mobile Nav */}
        <AnimatePresence>
          {menuOpen && (
            <motion.ul
              ref={menuRef} // 👈 attached ref
              className="nav flex flex-col bg-white shadow-lg rounded-md mt-2 md:hidden"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={menuVariants}
            >
              {["Home", "About", "Services", "Templates", "Contact Us"].map(
                (item, i) => {
                  const href =
                    item === "Home"
                      ? "/#top"
                      : `/#${item.toLowerCase().replace(" ", "")}`;

                  return (
                    <motion.li
                      key={i}
                      variants={itemVariants}
                      className="border-b border-gray-200"
                    >
                      <Link
                        href={href}
                        className="block px-4 py-3"
                        onClick={() => setMenuOpen(false)} // ✅ closes on link click
                      >
                        {item}
                      </Link>
                    </motion.li>
                  );
                }
              )}

              <motion.li variants={itemVariants} className="px-4 py-3">
                <div className="gradient-button">
                  <Link href="/templates" onClick={() => setMenuOpen(false)}>
                    <i className="fa fa-sign-in-alt"></i> Get Started
                  </Link>
                </div>
              </motion.li>
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
