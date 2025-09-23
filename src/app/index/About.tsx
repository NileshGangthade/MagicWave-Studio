import { CheckCircle, Sparkles, Clock, Share2 } from "lucide-react";

export default function About() {
  return (
    <section id="about" className=" pt-8 md:pt-20 lg:pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
          Why Choose <span className="grad-cl">MagicWave Studio?</span>
        </h2>
        <p className="mt-4 text-lg text-gray-600">
          We make your wedding invites unforgettable with beautifully designed Marathi video templates.
        </p>

        {/* Features */}
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col items-center text-center">
            <Sparkles className="h-10 w-10 text-red-500" />
            <h3 className="mt-4 text-lg font-semibold">Unique Designs</h3>
            <p className="text-gray-600">Traditional yet modern Marathi-themed templates.</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <Clock className="h-10 w-10 text-red-500" />
            <h3 className="mt-4 text-lg font-semibold">Quick Delivery</h3>
            <p className="text-gray-600">Get your customized invite in just a few hours.</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <Share2 className="h-10 w-10 text-red-500" />
            <h3 className="mt-4 text-lg font-semibold">Easy to Share</h3>
            <p className="text-gray-600">Perfect for WhatsApp, Instagram, and YouTube.</p>
          </div>
          <div className="flex flex-col items-center text-center">
            <CheckCircle className="h-10 w-10 text-red-500" />
            <h3 className="mt-4 text-lg font-semibold">Trusted by Couples</h3>
            <p className="text-gray-600">Hundreds of happy clients across India.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
