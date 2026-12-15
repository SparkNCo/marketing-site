"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { youtubeEmbedUrl, type ProcessVideo } from "./processContent";

export default function ProcessVideos({
  videos,
}: Readonly<{ videos: ProcessVideo[] }>) {
  const [active, setActive] = useState<ProcessVideo | null>(null);

  return (
    <>
      <div className="flex w-full flex-wrap gap-3 pr-4">
        {videos.map((video) => (
          <button
            key={video.title}
            type="button"
            onClick={() => setActive(video)}
            className="inline-flex items-center gap-2 border-2 border-text bg-neutralOne px-4 py-2 text-left font-title text-body text-text transition-colors hover:bg-text hover:text-base"
          >
            <Play className="size-4 shrink-0 fill-current" aria-hidden="true" />
            {video.title}
          </button>
        ))}
      </div>

      <Dialog
        open={active !== null}
        onOpenChange={(open) => {
          if (!open) setActive(null);
        }}
      >
        <DialogContent className="z-[80] max-w-3xl rounded-none border-2 border-text bg-base p-4 sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="pr-8 text-left font-title text-heading2 text-text">
              {active?.title}
            </DialogTitle>
          </DialogHeader>
          {active ? (
            <div className="aspect-video w-full bg-text">
              <iframe
                src={youtubeEmbedUrl(active.href)}
                title={active.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
