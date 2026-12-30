import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

import katunCss from "../katun.css?url";
import { initKatun } from "../lib/katun-client";

const DESCRIPTION = "ছবি বা ভিডিও আপলোড করুন, প্রিভিউ দেখুন এবং ডাউনলোড করুন।";
const COVER = "https://i.imgur.com/zMiH4Mo.jpeg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Metadata Katun" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Metadata Katun" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: COVER },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: COVER },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&display=swap",
      },
      { rel: "stylesheet", href: katunCss },
    ],
  }),
  component: Index,
});

const grotesk = { fontFamily: "'Space Grotesk',sans-serif" };

function Index() {
  useEffect(() => initKatun(), []);

  return (
    <>
      <header>
        <svg viewBox="0 0 200 200" role="img" aria-label="Metadata Katun logo">
          <g fill="#fff" stroke="#fff" strokeWidth="12">
            <circle cx="68" cy="100" r="36" />
            <circle cx="132" cy="100" r="36" />
            <circle cx="100" cy="66" r="36" />
            <circle cx="100" cy="112" r="34" />
          </g>
          <g fill="#fff">
            <circle cx="68" cy="100" r="36" />
            <circle cx="132" cy="100" r="36" />
            <circle cx="100" cy="66" r="36" />
            <circle cx="100" cy="112" r="34" />
          </g>
          <path d="M50 128 Q100 116 150 128 L134 177 Q100 194 66 177 Z" fill="#5EE0CE" />
          <path
            d="M82 90 L118 84 L100 114 Z"
            stroke="#1F2A5C"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <g fill="#0E7C70">
            <circle cx="82" cy="90" r="7" />
            <circle cx="118" cy="84" r="7" />
            <circle cx="100" cy="114" r="7" />
          </g>
        </svg>
        <div className="brand">
          Metadata<small>KATUN</small>
        </div>
      </header>

      <main>
        <h1>আপলোড</h1>
        <p className="sub">ছবি বা ভিডিও আপলোড করুন।</p>

        <div className="drop" id="drop">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 16V4" />
            <path d="M7 9l5-5 5 5" />
            <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
          </svg>
          <h2>এখানে ছবি বা ভিডিও দিন</h2>
          <p>ফাইল টেনে এনে ছাড়ুন, অথবা বাটন চাপুন</p>
          <div className="row">
            <button className="primary" type="button" id="bGallery">
              আপলোড করুন
            </button>
          </div>
          <input type="file" id="fGallery" accept="image/*,video/*" />
        </div>

        <section id="out" aria-live="polite">
          <div className="card">
            <p id="status"></p>
            <progress id="prog" max={1} hidden suppressHydrationWarning></progress>
            <div id="media" suppressHydrationWarning></div>
            <div className="actions row">
              <a className="btn primary" id="dl" download hidden suppressHydrationWarning>
                ডাউনলোড করুন
              </a>
              <button type="button" id="again" hidden suppressHydrationWarning>
                আরেকটি দিন
              </button>
            </div>
          </div>
        </section>

        <h2 className="cat">
          <span>Developer</span>
        </h2>
        <div className="fb">
          <img className="cover" src={COVER} alt="কভার ছবি" referrerPolicy="no-referrer" />
          <img
            className="avatar"
            src="https://i.imgur.com/GBZjuGk.jpeg"
            alt="প্রোফাইল ছবি"
            referrerPolicy="no-referrer"
          />
          <div className="who">
            <h3 style={grotesk}>Afzal Sikder</h3>
            <p style={grotesk}>Founder &amp; Developer</p>
          </div>
        </div>
      </main>
      <footer>© Metadata Katun</footer>
    </>
  );
}
