"use client";

// Port of the legacy `timeLine` + `trackItem` directives (catalog.js): a 30-min
// window (TIMELINE_RESOLUTION) of track blocks over a canvas tick ruler with a
// red center "now" marker. Widths are computed in ms and multiplied by
// rate = containerWidth / RESOLUTION; the first visible block gets a left margin
// aligning the window start. Client-only (canvas + Date math).

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Schedule, ScheduleTrack } from "@/lib/schemas/schedule";
import { morTooltip } from "@/components/ui/attrs";

const TIMELINE_RESOLUTION = 1800000; // 30 min, legacy TIMELINE_RESOLUTION

type Block = {
  key: string;
  caption: string;
  current: boolean;
  width: number;
  marginLeft: number | null;
  hidden: boolean;
};

function computeBlocks(schedule: Schedule, rate: number, containerWidth: number): Block[] {
  const leftRange = schedule.position - (TIMELINE_RESOLUTION >> 1);
  const rightRange = schedule.position + (TIMELINE_RESOLUTION >> 1);
  const marginSize = (TIMELINE_RESOLUTION >> 1) - schedule.position;

  let firstVisibleAssigned = false;

  return schedule.tracks.map((track: ScheduleTrack, index: number) => {
    const start = track.time_offset;
    const end = track.time_offset + track.duration;

    const isOutside = end < leftRange || start > rightRange;
    const isFirst = start <= leftRange && end > leftRange;
    const isInside = start >= leftRange && end <= rightRange;
    const isLast = start < rightRange && end >= rightRange;
    const isFull = start < leftRange && end > rightRange;

    let width = 0;
    let marginLeft: number | null = null;

    if (isFull) {
      width = containerWidth / rate;
    } else if (isFirst && isLast) {
      width = Math.min(containerWidth / rate, track.duration);
      marginLeft = Math.max(0, marginSize * rate);
    } else if (isFirst) {
      width = Math.max(0, track.duration - (leftRange - start));
    } else if (isLast) {
      width = Math.min(track.duration - (end - rightRange), track.duration);
    } else if (isInside) {
      width = track.duration;
      if (index === 0 && !firstVisibleAssigned) {
        marginLeft = Math.max(0, marginSize * rate);
      }
    }
    if (!isOutside) firstVisibleAssigned = true;

    return {
      key: track.unique_id,
      caption: track.caption ?? `${track.artist} - ${track.title}`,
      current: schedule.current === index,
      width: width * rate,
      marginLeft,
      hidden: isOutside,
    };
  });
}

export function TimelineStrip({ schedule }: { schedule: Schedule | null }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  // rate depends on rendered width — measure after layout + on resize.
  useLayoutEffect(() => {
    const measure = () => {
      setContainerWidth(containerRef.current?.offsetWidth ?? 0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const drawGrid = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !schedule) return;

    const leftEdgeTime = schedule.time - (TIMELINE_RESOLUTION >> 1);
    const cut = leftEdgeTime % 60000;

    canvas.height = canvas.clientHeight;
    canvas.width = canvas.clientWidth;

    const resolution = canvas.width / TIMELINE_RESOLUTION;
    const context = canvas.getContext("2d");
    if (!context) return;

    context.font = "10px sans-serif";
    context.translate(0.5, 0.5);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.globalAlpha = 1;
    context.strokeStyle = "#000000";
    context.beginPath();
    for (let n = -cut; n < TIMELINE_RESOLUTION; n += 30000) {
      const thisDate = new Date(leftEdgeTime + n);
      const fix = Math.trunc(n * resolution);
      context.moveTo(fix, 0);

      if (thisDate.getMinutes() % 5 === 0 && thisDate.getSeconds() === 0) {
        context.lineTo(fix, 6);
        const time = thisDate.toTimeString().replace(/.*(\d{2}:\d{2}):\d{2}.*/, "$1");
        context.fillText(time, fix - 12, 16);
      } else if (thisDate.getSeconds() === 0) {
        context.lineTo(fix, 4);
      } else {
        context.lineTo(fix, 2);
      }
    }
    context.stroke();
    context.globalAlpha = 0.5;
    context.fillStyle = "#FF0000";
    context.beginPath();
    context.moveTo(canvas.width / 2, 0);
    context.lineTo(canvas.width / 2 + 5, 10);
    context.lineTo(canvas.width / 2 - 5, 10);
    context.lineTo(canvas.width / 2, 0);
    context.fill();
  }, [schedule]);

  useEffect(() => {
    drawGrid();
  }, [drawGrid, containerWidth]);

  const rate = containerWidth > 0 ? containerWidth / TIMELINE_RESOLUTION : 0;
  const blocks = schedule && rate > 0 ? computeBlocks(schedule, rate, containerWidth) : [];

  return (
    <div className="timeline">
      <div className="timeline-container" ref={containerRef}>
        <div className="timeline-wrap">
          {blocks.map((block) => (
            <div
              key={block.key}
              className={block.current ? "timeline-track current" : "timeline-track"}
              style={{
                width: block.width,
                marginLeft: block.marginLeft ?? undefined,
                display: block.hidden ? "none" : undefined,
              }}
              {...morTooltip(block.caption)}
            >
              <div className="track-title">{block.caption}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="canvas-wrap">
        <canvas id="grid" ref={canvasRef}></canvas>
      </div>
    </div>
  );
}
