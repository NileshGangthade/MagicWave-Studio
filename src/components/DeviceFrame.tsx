import Image from "next/image";

export default function DeviceFrame({
     frame,
     screenshot,
     type,
}: {
     frame: string;
     screenshot: string;
     type: "laptop" | "mobile";
}) {
     return (
          <div className="relative w-full max-w-[750px] mx-auto">
               {/* Device frame */}
               <Image
                    src={frame}
                    alt={`${type} frame`}
                    width={750}
                    height={350}
                    className="relative z-0 pointer-events-none select-none"
                    priority
               />

               {/* Screenshot overlay */}
               <div
                    className={`absolute z-10 overflow-hidden rounded-lg
      ${type === "laptop" ? "top-[10%] left-[14%] w-[74%] h-[75%]" : ""}
      ${type === "mobile" ? "top-[8.1%] left-[9.1%] w-[81%] h-[84.5%]" : ""}
    `}
               >
                    <Image
                         src={screenshot}
                         alt="Screenshot"
                         fill
                         className="object-fill"
                         quality={100}
                         priority
                    />
               </div>
          </div>


     );
}
