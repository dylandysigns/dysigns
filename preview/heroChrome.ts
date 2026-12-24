/* The liquid chrome behind the opening screen of the portal hero: drops of metal fly in, run
   together into the DYSIGNS emblem, and the emblem then turns slowly in the dark.

   It is not live 3D. Blender rendered it once (scripts/blender/hero_emblem.py) and the browser
   plays two short, silent videos: the intro, then the loop, which starts on the intro's last frame.
   A phone's video chip does that for next to nothing, where real reflections would cost it every frame.

   It never holds up the page: the first frame is black, so it can simply start when it is in. With
   reduced motion, a data saver, or a browser that will not start a video, it is a still picture. */

const BASE = "/videos/hero-chrome";
const STILL = "/images/hero-chrome.avif";

export type HeroChrome = {
  /** Lets the metal come in. Nothing is on screen before this. */
  play: () => void;
  /** `away`: 0 on the opening screen, 1 once you have flown past it. Pointer from -1 to 1. */
  place: (away: number, mx: number, my: number) => void;
  destroy: () => void;
};

export function createHeroChrome(root: HTMLElement, reduced: boolean): HeroChrome {
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const size = window.matchMedia("(max-width: 719px)").matches ? "-mobile" : "";
  let alive = true;
  let asked = false; // play() was called
  let hidden = false;
  let current: HTMLVideoElement | null = null;

  const video = (part: "intro" | "loop") => {
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.loop = part === "loop";
    v.preload = "auto";
    v.disablePictureInPicture = true;
    // One pixel until its first frame has been painted. That frame is black, but the browser would
    // count it as the page's largest paint (LCP), later than the headline that really is.
    v.style.width = v.style.height = "1px";
    const full = () => (v.style.width = v.style.height = "");
    v.addEventListener("loadeddata", () => requestAnimationFrame(() => requestAnimationFrame(full)), { once: true });
    v.src = `${BASE}-${part}${size}.mp4`;
    return v;
  };

  const showStill = () => {
    if (!alive || root.querySelector("img")) return;
    const img = new Image();
    img.alt = "";
    img.src = STILL;
    current = null;
    root.replaceChildren(img);
  };

  const run = (v: HTMLVideoElement) =>
    v.play().catch((err: DOMException) => {
      // AbortError: we paused it ourselves before it had started
      if (err.name !== "AbortError") showStill();
    });

  let intro: HTMLVideoElement | null = null;
  if (!reduced && !saveData) {
    intro = video("intro");
    intro.addEventListener("error", showStill);
    root.append(intro);
  }

  const start = () => {
    if (!intro) return showStill();
    const first = intro;
    current = first;
    let loop: HTMLVideoElement | null = null;
    first.addEventListener(
      "playing",
      () => {
        if (loop || !alive) return;
        loop = video("loop"); // fetched while the intro plays; it lies under it until then
        root.prepend(loop);
      },
      { once: true },
    );
    first.addEventListener("ended", () => {
      if (!loop || !alive) return;
      const next = loop;
      current = next;
      // the intro's last frame stays until the loop really moves, so there is no gap between the two
      next.addEventListener("playing", () => first.remove(), { once: true });
      if (!hidden) run(next);
    });
    if (!hidden) run(first);
  };

  return {
    play() {
      if (asked || !alive) return;
      asked = true;
      start();
    },
    place(away, mx, my) {
      const gone = away >= 1;
      root.style.opacity = String((1 - away) ** 1.5);
      root.style.transform = `translate3d(${(-mx * 12).toFixed(2)}px, ${(-my * 8).toFixed(2)}px, 0) scale(${(1 + 1.8 * away * away).toFixed(4)})`;
      if (gone === hidden) return;
      hidden = gone;
      root.style.visibility = gone ? "hidden" : "";
      if (!current) return;
      if (gone) current.pause();
      else run(current);
    },
    destroy() {
      alive = false;
      for (const v of root.querySelectorAll("video")) {
        v.pause();
        v.removeAttribute("src");
        v.load();
      }
      root.replaceChildren();
    },
  };
}
