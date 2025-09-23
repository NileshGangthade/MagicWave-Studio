// src/components/TemplatesShowcase.tsx
"use client";


import Link from "next/link";

import templates from "../../data/templates";
import TemplateCard from "../../components/TemplateCard";


export default function TemplatesShowcase() {
     const featuredTemplates = templates.slice(0, 4);
     return (

          <section id="templates" className="py-16 md:py-24 ">
               <div className="container mx-auto px-6 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">
                         Featured <span className="grad-cl">Wedding Invitation</span> Video Templates
                    </h2>
                    <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-12">
                         Choose from our professionally designed Marathi wedding invitation
                         video templates. Customize with your details & make it unforgettable.
                    </p>

                    {/* Grid */}
                    <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
                         {featuredTemplates.map((template) => (
                              <TemplateCard key={template.id} template={template} />
                         ))}
                    </div>

                    <div className="explore-button mt-15">
                         <Link href="/templates">
                              <i className="fa fa-sign-in-alt"></i> Explore All Templates
                         </Link>
                    </div>
               </div>
          </section>
     );
}
