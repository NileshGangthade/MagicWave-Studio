import Image from "next/image";
import Link from "next/link";

export default function Banner() {
  return (
    <div className="main-banner" id="top">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap -mx-4">
          <div className="w-full">
            <div className="flex flex-wrap ">
              <div className="w-full lg:w-1/2">
                <div className="left-content show-up header-text">
                  <div className="flex flex-wrap">
                    <div className="w-full">
                      <h2>Create Stunning Marathi Wedding Invitation Videos</h2>
                      <p>
                        Beautifully designed video templates to make your wedding invites memorable.
                        Easy to customize, quick to share with your loved ones.
                      </p>

                      <div className="browse-t mt-8 flex flex-wrap justify-center gap-8">
                        <Link href="/templates" className="px-3 py-2 shadow-md">
                          Browse Templates
                        </Link>

                        <a href="#services" className="pricing px-3 py-2">
                          Our Services
                        </a>
                      </div>

                    </div>

                  </div>
                </div>
              </div>
              <div className="lg:w-1/2 px-4">
                <div className="right-image">
                  <Image
                    src="/images/slider-dec-new.png"
                    alt="Banner"
                    width={710}
                    height={600}
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
