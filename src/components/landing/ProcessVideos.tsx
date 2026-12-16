"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../ui/tooltip";
import { youtubeEmbedUrl, type ProcessVideo } from "./processContent";

/** Flip to true when process section videos are ready to play. */
const PROCESS_VIDEOS_ENABLED = false;

const buttonClassName =
  "inline-flex items-center gap-2 border-2 border-text bg-neutralOne px-4 py-2 text-left font-title text-body text-text transition-colors hover:bg-text hover:text-base";

export default function ProcessVideos({
  videos,
}: Readonly<{ videos: ProcessVideo[] }>) {
  const [active, setActive] = useState<ProcessVideo | null>(null);

  return (
    <>
      <div className="flex w-full flex-wrap gap-3 pr-4">
        {videos.map((video) =>
          PROCESS_VIDEOS_ENABLED ? (
            <button
              key={video.title}
              type="button"
              onClick={() => setActive(video)}
              className={buttonClassName}
            >
              <Play
                className="size-4 shrink-0 fill-current"
                aria-hidden="true"
              />
              {video.title}
            </button>
          ) : (
            <Tooltip key={video.title}>
              <TooltipTrigger asChild>
                <button type="button" className={buttonClassName}>
                  <Play
                    className="size-4 shrink-0 fill-current"
                    aria-hidden="true"
                  />
                  {video.title}
                </button>
              </TooltipTrigger>
              <TooltipContent
                side="top"
                sideOffset={6}
                className="z-[80] rounded-none border border-text bg-text px-3 py-1.5 text-xs text-base"
              >
                Video Coming Soon
              </TooltipContent>
            </Tooltip>
          ),
        )}
      </div>

      {PROCESS_VIDEOS_ENABLED ? (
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
      ) : null}
    </>
  );
}
