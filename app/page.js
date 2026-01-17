"use client";

import { useState, useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { Download, Music, Image as ImageIcon, Loader2, Link2, AlertCircle } from "lucide-react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [deviceId, setDeviceId] = useState("");

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
    
    let storedId = localStorage.getItem("device_id");
    if (!storedId) {
      storedId = "device-" + Math.random().toString(36).substr(2, 9) + Date.now();
      localStorage.setItem("device_id", storedId);
    }
    setDeviceId(storedId);
  }, []);

  const handleDownload = async (e) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError("");
    setData(null);

    try {
      const res = await fetch("/api/tiktok", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-device-id": deviceId,
          "x-csrf-token": "tikdown-secure-v1-token"
        },
        body: JSON.stringify({ url })
      });

      const json = await res.json();

      if (res.status === 403) {
        setError("Access Denied: Invalid Session or Device.");
      } else if (json.success) {
        setData(json.data);
      } else {
        setError(json.error || "Something went wrong");
      }
    } catch (err) {
      setError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <nav className="w-full p-6 border-b border-gray-800 bg-[#191919] sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Tik<span className="text-accent">down</span>
          </div>
          <a href="#" className="text-sm text-gray-400 hover:text-white transition">Home</a>
        </div>
      </nav>

      <main className="flex-grow">
        <section className="py-20 px-4 text-center">
          <div data-aos="fade-down" className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Download TikTok <br />
              <span className="text-accent">Without Watermark</span>
            </h1>
            <p className="text-gray-400 text-lg mb-8">
              Fastest way to save TikTok videos, MP3 audio, and image slides in HD quality.
            </p>

            <form onSubmit={handleDownload} className="relative max-w-xl mx-auto mb-12">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Link2 className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste TikTok link here..."
                  className="w-full pl-12 pr-32 py-4 bg-[#252525] border border-gray-700 rounded-full focus:outline-none focus:border-accent text-white placeholder-gray-500 transition-colors shadow-lg"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-2 top-2 bottom-2 px-6 bg-accent hover:bg-accentHover text-white rounded-full font-medium transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Download"}
                </button>
              </div>
            </form>

            {error && (
              <div data-aos="fade-up" className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-lg max-w-xl mx-auto flex items-center gap-3">
                <AlertCircle className="h-5 w-5" />
                {error}
              </div>
            )}
          </div>
        </section>

        {data && (
          <section id="result" className="py-10 px-4 bg-[#1e1e1e]">
            <div data-aos="zoom-in" className="max-w-4xl mx-auto">
              <div className="bg-[#252525] rounded-2xl p-6 md:p-8 shadow-2xl border border-gray-800">
                
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="w-full md:w-1/3">
                    <div className="aspect-[3/4] rounded-xl overflow-hidden relative shadow-lg bg-black">
                      <img 
                        src={data.thumbnail} 
                        alt={data.title} 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 bg-black/60 px-2 py-1 rounded text-xs font-bold text-white backdrop-blur-sm uppercase">
                        {data.type}
                      </div>
                    </div>
                  </div>

                  <div className="w-full md:w-2/3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-gray-700 overflow-hidden">
                           <div className="w-full h-full bg-gradient-to-tr from-purple-500 to-pink-500"></div>
                        </div>
                        <span className="font-semibold text-gray-300">{data.author?.nickname || "Unknown Author"}</span>
                      </div>
                      <h3 className="text-xl font-bold mb-4 line-clamp-3 leading-relaxed">
                        {data.title || "No description available"}
                      </h3>
                    </div>

                    <div className="space-y-3 mt-4">
                      {data.type === 'video' && (
                        <>
                          <a href={data.downloads.video_hd || data.downloads.video_sd} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 w-full bg-white text-black py-3 rounded-lg font-bold hover:bg-gray-200 transition">
                            <Download className="h-5 w-5" /> Download Video (No WM)
                          </a>
                          <a href={data.downloads.audio} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 w-full bg-[#333] text-white py-3 rounded-lg font-semibold hover:bg-[#444] transition border border-gray-600">
                            <Music className="h-5 w-5" /> Download MP3 Audio
                          </a>
                        </>
                      )}

                      {data.type === 'image' && (
                        <div className="space-y-4">
                          <div className="p-4 bg-gray-800 rounded-lg text-sm text-gray-300 border border-gray-700">
                            <ImageIcon className="inline mr-2 h-4 w-4"/> 
                            Detected {data.images.length} images in this slide.
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto p-2 bg-black/20 rounded-lg">
                            {data.images.map((img, idx) => (
                              <a 
                                key={idx} 
                                href={img.download || img.image} 
                                target="_blank"
                                rel="noopener noreferrer"
                                className="relative group block aspect-square rounded overflow-hidden"
                              >
                                <img src={img.image} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition" />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition">
                                  <Download className="h-6 w-6 text-white" />
                                </div>
                              </a>
                            ))}
                          </div>
                          {data.downloads.audio && (
                             <a href={data.downloads.audio} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 w-full bg-[#333] text-white py-3 rounded-lg font-semibold hover:bg-[#444] transition border border-gray-600">
                             <Music className="h-5 w-5" /> Download Slide Music
                           </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="py-20 px-4 max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
            <p className="text-gray-400">Common questions about using Tikdown</p>
          </div>

          <div className="space-y-4">
            <FaqItem 
              question="How do I download a TikTok video without watermark?" 
              answer="Simply copy the link of the video from the TikTok app, paste it into the search box above, and click Download. Wait for our server to process it, then choose the 'No Watermark' option." 
            />
            <FaqItem 
              question="Is it free to use?" 
              answer="Yes, Tikdown is 100% free to use. You can download as many videos as you want without any restrictions or hidden fees." 
            />
            <FaqItem 
              question="Does it support Photo Slides?" 
              answer="Absolutely. Our system auto-detects if the link is a video or an image carousel. You can download individual images from the slide or the background music." 
            />
            <FaqItem 
              question="Where are the videos saved?" 
              answer="Videos are saved to your device's default download folder, usually 'Downloads' on Windows, Mac, Android, and iPhone." 
            />
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-800 bg-[#121212] py-8 text-center text-gray-500 text-sm">
        <p>&copy; 2026 Tikdown. All rights reserved.</p>
        <p className="mt-2">Created by ZenzzXD</p>
      </footer>
    </div>
  );
}

function FaqItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div data-aos="fade-up" className="border border-gray-800 rounded-lg bg-[#252525] overflow-hidden">
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full text-left px-6 py-4 font-semibold flex justify-between items-center hover:bg-[#2a2a2a] transition"
      >
        {question}
        <span className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`}>▼</span>
      </button>
      <div className={`px-6 text-gray-400 overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-40 py-4 border-t border-gray-800' : 'max-h-0'}`}>
        {answer}
      </div>
    </div>
  );
                    }
