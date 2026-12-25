"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { SmartImage } from "./SmartImage";

export function HomeVideoCard() {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className="overflow-hidden shadow-xl">
        <video
          src="/wp-content/uploads/2025/09/6786779_Highdef_Digital_Animation_1280x720-1.mp4"
          autoPlay
          muted
          loop
          playsInline
          controls
          className="h-72 w-full object-cover sm:h-96"
        />
      </div>
    );
  }

  return (
    <div className="group relative h-72 overflow-hidden shadow-xl sm:h-96">
      <SmartImage
        src="/wp-content/uploads/2025/09/chef.jpg"
        alt="Indian chef preparing fresh tandoori and curry dishes at Crown Indian Cuisine Windang"
        fill
        sizes="(max-width: 1024px) 100vw, 570px"
        className="object-cover transition duration-500 group-hover:scale-[1.02]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
      <button
        type="button"
        onClick={() => setPlaying(true)}
        aria-label="Play Crown Indian Cuisine kitchen video"
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white transition"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#FF9C00] bg-[#1A2D1F]/90 text-[#FF9C00] shadow-lg transition group-hover:scale-105 group-hover:bg-[#FF9C00] group-hover:text-[#1A2D1F]">
          <Play className="ml-0.5 h-6 w-6 fill-current" />
        </span>
        <span className="rounded-full bg-black/70 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
          Watch Kitchen Highlight
        </span>
      </button>
    </div>
  );
}
