"use client";

import { useEffect, useRef } from "react";

type Props = {
  frameCount: number;
  startFrame: number;
  onFirstFrameReady: () => void;
  onProgress?: (progress: number) => void;
};

type FrameEdges = {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
};

type FrameBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function ImageSequenceCanvas({ frameCount, startFrame, onFirstFrameReady, onProgress }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const cache = new Map<number, HTMLImageElement>();
    const inFlight = new Map<number, Promise<HTMLImageElement>>();
    const inFlightImages = new Map<number, HTMLImageElement>();
    const breakpoint = window.matchMedia("(max-width: 768px)");
    const tabletBreakpoint = window.matchMedia("(max-width: 1024px)");
    let mobile = breakpoint.matches;
    let tablet = tabletBreakpoint.matches;
    let cacheLimit = mobile ? 8 : 14;
    const referenceFrameIndex = Math.min(15, frameCount - 1);
    const collectionFrameIndex = Math.min(frameCount - 1, Math.round((frameCount - 1) * 0.955));
    const edgeProbe = document.createElement("canvas");
    edgeProbe.width = 256;
    edgeProbe.height = 144;
    const edgeProbeContext = edgeProbe.getContext("2d", { willReadFrequently: true });
    let disposed = false;
    let raf = 0;
    let lastRendered = -1;
    let lastFocus = -1;
    let lastTransitionFrame = -1;
    let lastTransitionProgress = -1;
    let lastDpr = 0;
    let lastMobile = mobile;
    let lastTablet = tablet;
    let renderFrame: (() => void) | undefined;

    const frameUrl = (index: number) =>
      `/frames/kahava-alpha/ezgif-frame-${String(startFrame + index).padStart(3, "0")}.png`;
    const frameEdges = new Map<number, FrameEdges>();
    const frameBounds = new Map<number, FrameBounds>();
    let collectionFrame: HTMLImageElement | undefined;

    const inspectFrame = (image: HTMLImageElement, index: number) => {
      if (!edgeProbeContext) {
        throw new Error("Unable to create the frame transparency probe canvas.");
      }
      edgeProbeContext.clearRect(0, 0, edgeProbe.width, edgeProbe.height);
      edgeProbeContext.drawImage(image, 0, 0, edgeProbe.width, edgeProbe.height);
      const { data } = edgeProbeContext.getImageData(0, 0, edgeProbe.width, edgeProbe.height);
      const counts = { top: 0, right: 0, bottom: 0, left: 0 };
      let minX = edgeProbe.width;
      let minY = edgeProbe.height;
      let maxX = -1;
      let maxY = -1;
      for (let y = 0; y < edgeProbe.height; y += 1) {
        for (let x = 0; x < edgeProbe.width; x += 1) {
          if (data[(y * edgeProbe.width + x) * 4 + 3] <= 16) continue;
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
      for (let x = 0; x < edgeProbe.width; x += 1) {
        if (data[x * 4 + 3] > 16) counts.top += 1;
        if (data[((edgeProbe.height - 1) * edgeProbe.width + x) * 4 + 3] > 16) counts.bottom += 1;
      }
      for (let y = 0; y < edgeProbe.height; y += 1) {
        if (data[(y * edgeProbe.width) * 4 + 3] > 16) counts.left += 1;
        if (data[(y * edgeProbe.width + edgeProbe.width - 1) * 4 + 3] > 16) counts.right += 1;
      }
      if (maxX >= minX && maxY >= minY) {
        const scaleX = image.naturalWidth / edgeProbe.width;
        const scaleY = image.naturalHeight / edgeProbe.height;
        const padX = image.naturalWidth * 0.015;
        const padY = image.naturalHeight * 0.015;
        const x = Math.max(0, minX * scaleX - padX);
        const y = Math.max(0, minY * scaleY - padY);
        frameBounds.set(index, {
          x,
          y,
          width: Math.min(image.naturalWidth - x, (maxX + 1) * scaleX - x + padX),
          height: Math.min(image.naturalHeight - y, (maxY + 1) * scaleY - y + padY),
        });
      }
      return {
        top: counts.top >= edgeProbe.width * 0.02,
        right: counts.right >= edgeProbe.height * 0.02,
        bottom: counts.bottom >= edgeProbe.width * 0.02,
        left: counts.left >= edgeProbe.height * 0.02,
      };
    };

    const loadFrame = (index: number, priority: "high" | "low" = "high") => {
      if (index === collectionFrameIndex && collectionFrame) return Promise.resolve(collectionFrame);
      const cachedImage = cache.get(index);
      if (cachedImage) {
        if (index === collectionFrameIndex) {
          collectionFrame = cachedImage;
          lastRendered = -1;
          if (renderFrame && !raf) raf = window.requestAnimationFrame(renderFrame);
        }
        return Promise.resolve(cachedImage);
      }
      if (inFlight.has(index)) {
        if (priority === "high") {
          const image = inFlightImages.get(index);
          if (image) image.fetchPriority = "high";
        }
        return inFlight.get(index)!;
      }
      const promise = new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.decoding = "async";
        image.fetchPriority = priority;
        image.onload = async () => {
          try {
            await image.decode();
          } catch {}
          if (!disposed) {
            frameEdges.set(index, inspectFrame(image, index));
            if (index === collectionFrameIndex) collectionFrame = image;
            cache.set(index, image);
            if (cache.size > cacheLimit) {
              const oldest = cache.keys().next().value as number | undefined;
              if (oldest !== undefined) cache.delete(oldest);
            }
            lastRendered = -1;
            if (renderFrame && !raf) raf = window.requestAnimationFrame(renderFrame);
          }
          resolve(image);
        };
        image.onerror = () => reject(new Error(`Unable to load animation frame ${index + startFrame}.`));
        image.src = frameUrl(index);
        inFlightImages.set(index, image);
      });
      inFlight.set(index, promise);
      void promise.finally(() => {
        inFlight.delete(index);
        inFlightImages.delete(index);
      }).catch(() => undefined);
      return promise;
    };

    const resize = () => {
      mobile = breakpoint.matches;
      tablet = tabletBreakpoint.matches;
      cacheLimit = mobile ? 8 : 14;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const pixelWidth = Math.max(1, Math.round(rect.width * dpr));
      const pixelHeight = Math.max(1, Math.round(rect.height * dpr));
      const sizeChanged = canvas.width !== pixelWidth || canvas.height !== pixelHeight;
      if (!sizeChanged && dpr === lastDpr && mobile === lastMobile && tablet === lastTablet) return;
      if (sizeChanged) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      lastDpr = dpr;
      lastMobile = mobile;
      lastTablet = tablet;
      lastRendered = -1;
      if (renderFrame && !raf) raf = window.requestAnimationFrame(renderFrame);
    };
    const resizeObserver = new ResizeObserver(resize);

    const render = () => {
      raf = 0;
      const progress = progressRef.current;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const frameProgress = progress * (frameCount - 1);
      let current = Math.min(frameCount - 1, Math.max(0, Math.round(frameProgress)));
      let transitionFrame = -1;
      let transitionProgress = 0;
      if (progress < 0.12) {
        current = 0;
      } else if (progress < 0.16) {
        current = 0;
        transitionFrame = referenceFrameIndex;
        transitionProgress = (progress - 0.12) / 0.04;
      } else {
        current = Math.max(referenceFrameIndex, current);
      }
      const beanFocusIn = Math.min(1, Math.max(0, (progress - 0.12) / 0.04));
      const beanFocusOut = 1 - Math.min(1, Math.max(0, (progress - 0.28) / 0.04));
      const beanFocus = Math.min(beanFocusIn, beanFocusOut);
      const transformFocusIn = Math.min(1, Math.max(0, (progress - 0.32) / 0.04));
      const transformFocusOut = 1 - Math.min(1, Math.max(0, (progress - 0.48) / 0.04));
      const transformFocus = Math.min(transformFocusIn, transformFocusOut);
      const ritualFocusIn = Math.min(1, Math.max(0, (progress - 0.48) / 0.04));
      const ritualFocusOut = 1 - Math.min(1, Math.max(0, (progress - 0.60) / 0.04));
      const ritualFocus = Math.min(ritualFocusIn, ritualFocusOut);
      const collectionFocusIn = Math.min(1, Math.max(0, (progress - 0.82) / 0.04));
      const collectionFocus = collectionFocusIn;
      const collectionOverlayOut = 1 - Math.min(1, Math.max(0, (progress - 0.96) / 0.04));
      const collectionOverlayAlpha = collectionFocus * collectionOverlayOut;
      const pourFocusIn = Math.min(1, Math.max(0, (progress - 0.64) / 0.04));
      const pourFocusOut = 1 - Math.min(1, Math.max(0, (progress - 0.78) / 0.04));
      const pourFocus = Math.min(pourFocusIn, pourFocusOut);
      const compactCenterY =
        height *
        (height < 600
          ? 0.5 - beanFocus * 0.08 + transformFocus * 0.17 + ritualFocus * 0.22 +
            collectionFocus * 0.18 - pourFocus * 0.08
          : 0.5 - beanFocus * 0.08 + transformFocus * 0.04 + ritualFocus * 0.05 +
            collectionFocus * 0.08 - pourFocus * 0.06);
      const introBeanFocus = mobile
        ? 1 - Math.min(1, Math.max(0, progress / 0.16))
        : 0;
      const focus = Math.max(beanFocus, transformFocus, ritualFocus, collectionFocus, pourFocus);
      const collectionImage = collectionFrame;
      const image = cache.get(current);
      const transitionImage = transitionFrame >= 0 ? cache.get(transitionFrame) : undefined;
      if (!image && !(current === collectionFrameIndex && collectionImage)) {
        void loadFrame(current, "high").catch(() => undefined);
      }
      if (collectionOverlayAlpha > 0 && !collectionImage) {
        void loadFrame(collectionFrameIndex, "high").catch((error: unknown) => {
          console.error("Unable to load the featured coffee frame.", error);
        });
      }
      if (transitionFrame >= 0 && !transitionImage) {
        void loadFrame(transitionFrame, "high").catch(() => undefined);
      }
      const baseImage = image ?? (collectionOverlayAlpha > 0 ? collectionImage : undefined);
      const baseIndex = image ? current : collectionFrameIndex;
      if (baseImage && (transitionFrame < 0 || transitionImage)) {
        if (
          baseIndex === lastRendered &&
          transitionFrame === lastTransitionFrame &&
          transitionProgress === lastTransitionProgress &&
          focus === lastFocus
        ) {
          return;
        }
        lastRendered = baseIndex;
        lastFocus = focus;
        lastTransitionFrame = transitionFrame;
        lastTransitionProgress = transitionProgress;
        context.clearRect(0, 0, width, height);
        const fitScale = Math.min(width / baseImage.naturalWidth, height / baseImage.naturalHeight);
        const bounds = frameBounds.get(baseIndex);
        const textFrameFocus = Math.max(transformFocus, pourFocus);
        const compactSubjectScale =
          tablet && bounds
            ? Math.min(
                (width * (height < 600 ? 0.64 : 0.68)) / bounds.width,
                (height * (height < 600 ? 0.58 : 0.64)) / bounds.height,
              ) *
              (mobile ? 1.1 : 1) *
              (1 - introBeanFocus * (1 - (height < 600 ? 0.5 : 0.64)))
            : fitScale;
        const desktopSubjectScale = Math.min(
          fitScale,
          (width * (1 - 0.06 * textFrameFocus)) / baseImage.naturalWidth,
          (height * (1 - 0.06 * textFrameFocus)) / baseImage.naturalHeight,
        );
        const compact = tablet;
        const scale = compact
          ? compactSubjectScale
          : desktopSubjectScale * (1 - 0.2 * collectionFocus);
        const drawWidth = baseImage.naturalWidth * scale;
        const drawHeight = baseImage.naturalHeight * scale;
        const horizontalShift = compact
          ? -width * (0.12 * beanFocus + 0.06 * transformFocus + 0.12 * pourFocus)
          : width * (-0.16 * beanFocus - 0.025 * transformFocus - 0.04 * pourFocus);
        const centeredX = (width - drawWidth) / 2 + horizontalShift;
        const centeredY = (height - drawHeight) / 2 - (compact ? height * 0.18 * beanFocus : 0);
        const focusedX = compact && bounds
          ? width / 2 - (bounds.x + bounds.width / 2) * scale + horizontalShift
          : centeredX;
        const introBeanCenterY = height * 0.75;
        const compactImageCenterY =
          compactCenterY + (introBeanCenterY - compactCenterY) * introBeanFocus;
        const focusedY = compact && bounds
          ? compactImageCenterY - (bounds.y + bounds.height / 2) * scale
          : centeredY;
        const preferredX = compact ? focusedX : centeredX + (focusedX - centeredX) * beanFocus;
        const tabletIntroFocus = tablet && !mobile
          ? 1 - Math.min(1, Math.max(0, progress / 0.12))
          : 0;
        const preferredY = compact
          ? focusedY + height * 0.03 * tabletIntroFocus
          : centeredY +
            (focusedY - centeredY) * beanFocus +
            height * 0.15 * collectionFocus;
        const compactPadding = Math.min(width, height) * 0.025;
        const x = compact && bounds
          ? Math.max(
              compactPadding - bounds.x * scale,
              Math.min(width - compactPadding - (bounds.x + bounds.width) * scale, preferredX),
            )
            : Math.min(Math.max(-width * 0.06 * beanFocus, preferredX), width - drawWidth);
        const y = compact && bounds
          ? Math.max(
              compactPadding - bounds.y * scale,
              Math.min(height - compactPadding - (bounds.y + bounds.height) * scale, preferredY),
            )
          : Math.min(Math.max(0, preferredY), height - drawHeight);
        context.globalAlpha =
          (transitionFrame >= 0 ? 1 - transitionProgress : 1) *
          (image && collectionOverlayAlpha > 0 ? 1 - collectionOverlayAlpha : 1);
        context.drawImage(baseImage, x, y, drawWidth, drawHeight);
        if (transitionImage) {
          context.globalAlpha = transitionProgress;
          context.drawImage(transitionImage, x, y, drawWidth, drawHeight);
        }
        context.globalAlpha = 1;

        const currentEdges = frameEdges.get(baseIndex);
        const transitionEdges = transitionFrame >= 0 ? frameEdges.get(transitionFrame) : undefined;
        const edges: FrameEdges = {
          top: Boolean(currentEdges?.top || transitionEdges?.top),
          right: Boolean(currentEdges?.right || transitionEdges?.right),
          bottom: Boolean(currentEdges?.bottom || transitionEdges?.bottom),
          left: Boolean(currentEdges?.left || transitionEdges?.left),
        };
        if (edges.top || edges.right || edges.bottom || edges.left) {
          const horizontalFeather = mobile
            ? Math.min(12, Math.max(3, drawWidth * 0.015))
            : Math.min(56, Math.max(16, drawWidth * 0.035));
          const verticalFeather = mobile
            ? Math.min(12, Math.max(3, drawHeight * 0.015))
            : Math.min(60, Math.max(18, drawHeight * 0.06));
          context.save();
          context.globalCompositeOperation = "destination-in";
          // Feather only borders with opaque pixels to prevent hard cut lines in extracted frames.
          const applyMask = (gradient: CanvasGradient) => {
            context.fillStyle = gradient;
            context.fillRect(0, 0, width, height);
          };
          if (edges.left) {
            const gradient = context.createLinearGradient(x, 0, x + horizontalFeather, 0);
            gradient.addColorStop(0, "rgba(255, 255, 255, 0)");
            gradient.addColorStop(1, "rgba(255, 255, 255, 1)");
            applyMask(gradient);
          }
          if (edges.right) {
            const right = x + drawWidth;
            const gradient = context.createLinearGradient(right - horizontalFeather, 0, right, 0);
            gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
            gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
            applyMask(gradient);
          }
          if (edges.top) {
            const gradient = context.createLinearGradient(0, y, 0, y + verticalFeather);
            gradient.addColorStop(0, "rgba(255, 255, 255, 0)");
            gradient.addColorStop(1, "rgba(255, 255, 255, 1)");
            applyMask(gradient);
          }
          if (edges.bottom) {
            const bottom = y + drawHeight;
            const gradient = context.createLinearGradient(0, bottom - verticalFeather, 0, bottom);
            gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
            gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
            applyMask(gradient);
          }
          context.restore();
        }

        if (collectionImage && collectionOverlayAlpha > 0) {
          const collectionBounds = frameBounds.get(collectionFrameIndex);
          if (collectionBounds) {
            const collectionFitScale = Math.min(
              width / collectionImage.naturalWidth,
              height / collectionImage.naturalHeight,
            );
            const collectionScale = compact
              ? Math.min(
                  (width *
                    (mobile ? (height < 600 ? 0.70 : 0.75) : height < 600 ? 0.64 : 0.68)) /
                    collectionBounds.width,
                  (height *
                    (mobile ? (height < 600 ? 0.64 : 0.70) : height < 600 ? 0.58 : 0.64)) /
                    collectionBounds.height,
                )
              : Math.min(
                  collectionFitScale,
                  (width * 0.76) / collectionBounds.width,
                  (height * 0.60) / collectionBounds.height,
                );
            const collectionWidth = collectionImage.naturalWidth * collectionScale;
            const collectionHeight = collectionImage.naturalHeight * collectionScale;
            const collectionX = compact
              ? width / 2 - (collectionBounds.x + collectionBounds.width / 2) * collectionScale
              : (width - collectionWidth) / 2;
            const collectionY = compact
              ? compactCenterY - (collectionBounds.y + collectionBounds.height / 2) * collectionScale
              : (height - collectionHeight) / 2 + height * 0.15 * collectionFocus;
            const collectionPadding = Math.min(width, height) * 0.025;
            const safeCollectionX = compact
              ? Math.max(
                  collectionPadding - collectionBounds.x * collectionScale,
                  Math.min(
                    width - collectionPadding -
                      (collectionBounds.x + collectionBounds.width) * collectionScale,
                    collectionX,
                  ),
                )
              : collectionX;
            const safeCollectionY = compact
              ? Math.max(
                  collectionPadding - collectionBounds.y * collectionScale,
                  Math.min(
                    height - collectionPadding -
                      (collectionBounds.y + collectionBounds.height) * collectionScale,
                    collectionY,
                  ),
                )
              : collectionY;
            context.globalAlpha = collectionOverlayAlpha;
            context.drawImage(
              collectionImage,
              safeCollectionX,
              safeCollectionY,
              collectionWidth,
              collectionHeight,
            );
            context.globalAlpha = 1;
          }
        }
      }

      if (image && current < frameCount - 1) {
        const next = Math.min(frameCount - 1, current + 1);
        if (next !== current) void loadFrame(next, "low").catch(() => undefined);
      }
    };
    renderFrame = render;

    const setProgress = (progress: number) => {
      progressRef.current = progress;
      onProgress?.(progress);
      if (!raf) raf = window.requestAnimationFrame(render);
    };
    canvas.dataset.setProgress = "ready";
    (canvas as HTMLCanvasElement & { __setSequenceProgress?: (progress: number) => void }).__setSequenceProgress =
      setProgress;

    resize();
    resizeObserver.observe(canvas);
    window.addEventListener("resize", resize);
    void loadFrame(0).then((image) => {
      if (disposed) return;
      cache.set(0, image);
      onFirstFrameReady();
      setProgress(0);
      void loadFrame(referenceFrameIndex)
        .then(() => {
          if (disposed || progressRef.current < 0.12) return;
          lastRendered = -1;
          if (!raf) raf = window.requestAnimationFrame(render);
        })
        .catch(() => undefined);
      for (let i = 1; i < Math.min(frameCount, mobile ? 5 : 9); i += 1) {
        void loadFrame(i, "low").catch(() => undefined);
      }
    }).catch(() => undefined);

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      if (raf) window.cancelAnimationFrame(raf);
      cache.clear();
      inFlight.clear();
      renderFrame = undefined;
      delete (canvas as HTMLCanvasElement & { __setSequenceProgress?: (progress: number) => void })
        .__setSequenceProgress;
    };
  }, [frameCount, startFrame, onFirstFrameReady, onProgress]);

  return <canvas ref={canvasRef} className="sequence-canvas" aria-hidden="true" />;
}
