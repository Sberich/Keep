import { ArrowRight, ExternalLink, FileArchive, Play } from 'lucide-react';
import { formatBytes } from '../../lib/format';
import type { Board, Item } from '../../lib/types';

interface BoardCoverProps {
  board: Board;
  items: Item[];
}

function getHostname(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

function faviconUrl(host?: string): string | undefined {
  if (!host) return undefined;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
}

export function BoardCover({ board, items }: BoardCoverProps) {
  const images = items.filter((i) => i.type === 'image' && (i.thumbUrl || i.url));
  const videos = items.filter((i) => i.type === 'video');
  const files = items.filter((i) => i.type === 'file');
  const links = items.filter((i) => i.type === 'link');
  const featuredLink = links.find((i) => i.thumbUrl) ?? links[0];

  // Case 1: Mixed media + file (like Media Collection)
  if (files.length > 0 && (videos.length > 0 || images.length > 0)) {
    const leadMedia = videos[0] ?? images[0];
    const extraImage = images.find((img) => img.id !== leadMedia?.id);
    const file = files[0];
    return (
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          {leadMedia && (
            <div className="relative h-28 overflow-hidden rounded-xl bg-[#F3F0FC]">
              <img
                src={leadMedia.thumbUrl || leadMedia.url}
                alt={leadMedia.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              {leadMedia.duration && (
                <span className="tabular-nums absolute right-2 bottom-2 rounded-md bg-[#1E1B2E]/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {leadMedia.duration}
                </span>
              )}
            </div>
          )}
          <div className="flex h-28 flex-col items-center justify-center rounded-xl border border-[#E4E8DC] bg-[#FAFBF7] p-3 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF1E4] text-[#4A6B41]">
              <FileArchive className="h-5 w-5" strokeWidth={1.9} />
            </span>
            <span className="mt-2 w-full truncate text-xs font-semibold text-[#1D261C]">
              {file.title}
            </span>
            <span className="tabular-nums mt-0.5 text-[11px] text-[#6E7C6B]">
              {formatBytes(file.sizeBytes ?? 0)}
            </span>
          </div>
        </div>
        {extraImage && (
          <div className="h-24 overflow-hidden rounded-xl bg-[#F3F0FC]">
            <img
              src={extraImage.thumbUrl || extraImage.url}
              alt={extraImage.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        )}
      </div>
    );
  }

  // Case 2: 2x2 or 3-tile Image Collage (like Travel Bucket List / Ideas & Inspiration)
  if (images.length >= 2) {
    const shown = images.slice(0, 4);
    const overflow = images.length - shown.length;
    return (
      <div className="grid grid-cols-2 gap-2">
        {shown.map((img, idx) => {
          const isLastWithMore = idx === shown.length - 1 && overflow > 0;
          const spanClass =
            shown.length === 3 && idx === 0 ? 'row-span-2 h-full min-h-[176px]' : 'h-[86px]';
          return (
            <div
              key={img.id}
              className={`relative overflow-hidden rounded-xl bg-[#F4F7F0] ${spanClass}`}
            >
              <img
                src={img.thumbUrl || img.url}
                alt={img.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
              {isLastWithMore && (
                <div className="tabular-nums absolute inset-0 flex items-center justify-center bg-[#1D261C]/50 text-sm font-bold text-white">
                  +{overflow}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Case 3: Featured Video (YouTube, Vimeo, Facebook Reel/Watch, TikTok)
  if (videos.length > 0) {
    const video = videos[0];
    const host = getHostname(video.url);
    const fav = faviconUrl(host);
    return (
      <div className="overflow-hidden rounded-xl border border-[#E4E8DC] bg-[#FAFBF7]">
        <div className="relative h-40 overflow-hidden bg-[#1D261C]">
          {(video.thumbUrl || board.coverUrl) && (
            <img
              src={video.thumbUrl || board.coverUrl}
              alt={video.title}
              loading="lazy"
              className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-[1.03]"
            />
          )}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/90 bg-[#1D261C]/55 text-white backdrop-blur-xs transition group-hover:scale-105">
              <Play className="ml-0.5 h-5 w-5 fill-white" />
            </span>
          </div>
          {video.duration && (
            <span className="tabular-nums absolute right-2.5 bottom-2.5 rounded-md bg-[#1D261C]/80 px-2 py-0.5 text-[11px] font-semibold text-white">
              {video.duration}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          {fav && (
            <img
              src={fav}
              alt=""
              className="h-5 w-5 shrink-0 rounded-md bg-white object-contain p-0.5"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-[#1D261C]">{video.title}</div>
            {host && <div className="truncate text-[11px] text-[#6E7C6B]">{host}</div>}
          </div>
        </div>
      </div>
    );
  }

  // Case 4: Board has explicit coverUrl or single image
  const cover = board.coverUrl || images[0]?.thumbUrl || images[0]?.url;
  if (cover) {
    return (
      <div className="relative h-40 overflow-hidden rounded-xl bg-[#F4F7F0]">
        <img
          src={cover}
          alt={board.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        {featuredLink && (
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#1D261C]/85 via-[#1D261C]/40 to-transparent p-3.5 text-white">
            <div className="min-w-0 pr-2">
              <div className="truncate text-sm font-bold leading-snug">
                {featuredLink.title.split('—')[0].trim()}
              </div>
              {featuredLink.content && (
                <div className="truncate text-[11px] text-white/80">{featuredLink.content}</div>
              )}
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/60 bg-white/15 backdrop-blur-xs">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        )}
      </div>
    );
  }

  // Case 5: Rich Link Preview Card (Messenger/Notion style — thumbnail + favicon + title + domain)
  if (featuredLink) {
    const host = getHostname(featuredLink.url);
    const fav = faviconUrl(host);
    return (
      <div className="overflow-hidden rounded-xl border border-[#E4E8DC] bg-[#FAFBF7] transition group-hover:border-[#C9D6BE]">
        {featuredLink.thumbUrl && (
          <div className="relative h-36 overflow-hidden bg-[#EAF1E4]">
            <img
              src={featuredLink.thumbUrl}
              alt={featuredLink.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          </div>
        )}
        <div className="flex items-start gap-2.5 p-3">
          {fav ? (
            <img
              src={fav}
              alt=""
              className="mt-0.5 h-6 w-6 shrink-0 rounded-lg border border-[#E4E8DC] bg-white object-contain p-0.5"
            />
          ) : (
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EAF1E4] text-[#4A6B41]">
              <ExternalLink className="h-3.5 w-3.5" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="line-clamp-2 text-[13px] font-semibold leading-snug text-[#1D261C]">
              {featuredLink.title}
            </div>
            {featuredLink.content && (
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-[#5D6B5A]">
                {featuredLink.content}
              </p>
            )}
            {host && (
              <div className="mt-1 truncate text-[11px] font-medium text-[#7B8877]">{host}</div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Case 6: File-only board preview
  if (files.length > 0) {
    const file = files[0];
    return (
      <div className="flex items-center gap-3 rounded-xl border border-[#E4E8DC] bg-[#FAFBF7] p-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF1E4] text-[#4A6B41]">
          <FileArchive className="h-5 w-5" strokeWidth={1.9} />
        </span>
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-[#1D261C]">{file.title}</div>
          <div className="tabular-nums mt-0.5 text-[11px] text-[#6E7C6B]">
            {formatBytes(file.sizeBytes ?? 0)}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
