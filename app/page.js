"use client";

import { useState, useEffect, useRef } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import { Download, Music, Image as ImageIcon, Loader2, Link2, AlertCircle } from "lucide-react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [deviceId, setDeviceId] = useState("");
  
  const csrfTokenRef = useRef(null);

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
    
    let storedId = localStorage.getItem("device_id");
    if (!storedId) {
      storedId = "device-" + Math.random().toString(36).substr(2, 9) + Date.now();
      localStorage.setItem("device_id", storedId);
    }
    setDeviceId(storedId);
  }, []);

  async function getCsrfToken() {
    if (!csrfTokenRef.current) {
        try {
            const response = await fetch('/api/csrf', {
                method: 'GET'
            });
            const data = await response.json();
            csrfTokenRef.current = data.token;
        } catch (error) {
            console.error('Failed to get CSRF token:', error);
        }
    }
    return csrfTokenRef.current;
  }

  async function fetchWithCsrf(endpoint, options = {}) {
    const token = await getCsrfToken();
    
    return fetch(endpoint, {
        ...options,
        headers: {
            ...options.headers,
            'x-device-id': deviceId,
            'x-csrf-token': token
        }
    });
  }

  const handleDownload = async (e) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError("");
    setData(null);

    try {
      const res = await fetchWithCsrf("/api/tiktok", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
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

  const startAutoDownload = (fileUrl, fileName) => {
    if (!fileUrl) return;
    const downloadUrl = `/api/download?url=${encodeURIComponent(fileUrl)}&filename=${encodeURIComponent(fileName)}`;
    window.open(downloadUrl, '_blank');
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#191919] text-white">
      <nav className="w-full p-4 md:p-6 border-b border-gray-800 bg-[#191919] sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="text-xl md:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Tik<span className="text-accent">down</span>
          </div>
          <a href="#" className="text-sm text-gray-400 hover:text-white transition">Home</a>
        </div>
      </nav>

      <main className="flex-grow w-full overflow-hidden">
        <section className="py-12 md:py-20 px-4 text-center">
          <div data-aos="fade-down" className="max-w-3xl mx-auto">
            <h1 className="text-3xl md:text-6xl font-bold mb-4 md:mb-6 leading-tight">
              Download TikTok <br />
              <span className="text-accent">Without Watermark</span>
            </h1>
            <p className="text-gray-400 text-base md:text-lg mb-8 px-2">
              Fastest way to save TikTok videos, MP3 audio, and image slides in HD quality.
            </p>

            <form onSubmit={handleDownload} className="relative max-w-xl mx-auto mb-12 w-full">
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Link2 className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste TikTok link here..."
                  className="w-full pl-12 pr-28 md:pr-32 py-3 md:py-4 bg-[#252525] border border-gray-700 rounded-full focus:outline-none focus:border-accent text-white placeholder-gray-500 transition-colors shadow-lg text-sm md:text-base"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-4 md:px-6 bg-accent hover:bg-accentHover text-white rounded-full font-medium transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 text-sm md:text-base"
                >
                  {loading ? <Loader2 className="h-4 w-4 md:h-5 md:w-5 animate-spin" /> : "Download"}
                </button>
              </div>
            </form>

            {error && (
              <div data-aos="fade-up" className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-lg max-w-xl mx-auto flex items-center gap-3 text-sm md:text-base text-left">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                {error}
              </div>
            )}
          </div>
        </section>

        {data && (
          <section id="result" className="py-10 px-4 bg-[#1e1e1e] w-full">
            <div data-aos="zoom-in" className="max-w-4xl mx-auto">
              <div className="bg-[#252525] rounded-2xl p-4 md:p-8 shadow-2xl border border-gray-800">
                
                <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                  <div className="w-full md:w-1/3 flex justify-center">
                    <div className="w-full max-w-[250px] aspect-[3/4] rounded-xl overflow-hidden relative shadow-lg bg-black">
                      <img 
                        src={data.thumbnail} 
                        alt={data.title} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-2 right-2 bg-black/60 px-2 py-1 rounded text-xs font-bold text-white backdrop-blur-sm uppercase">
                        {data.type}
                      </div>
                    </div>
                  </div>

                  <div className="w-full md:w-2/3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-gray-700 overflow-hidden flex-shrink-0">
                           <div className="w-full h-full bg-gradient-to-tr from-purple-500 to-pink-500"></div>
                        </div>
                        <span className="font-semibold text-gray-300 truncate">{data.author?.nickname || "Unknown Author"}</span>
                      </div>
                      <h3 className="text-lg md:text-xl font-bold mb-4 line-clamp-3 leading-relaxed">
                        {data.title || "No description available"}
                      </h3>
                    </div>

                    <div className="space-y-3 mt-4">
                      {data.type === "video" && (
                        <>
                          <button 
                            onClick={() => startAutoDownload(data.downloads.video_hd || data.downloads.video_sd, `tikdown_video_${Date.now()}.mp4`)} 
                            className="flex items-center justify-center gap-3 w-full bg-white text-black py-3 rounded-lg font-bold hover:bg-gray-200 transition text-sm md:text-base active:scale-95 transform duration-100"
                          >
                            <Download className="h-5 w-5" /> Download Video (No WM)
                          </button>
                          <button 
                            onClick={() => startAutoDownload(data.downloads.audio, `tikdown_audio_${Date.now()}.mp3`)} 
                            className="flex items-center justify-center gap-3 w-full bg-[#333] text-white py-3 rounded-lg font-semibold hover:bg-[#444] transition border border-gray-600 text-sm md:text-base active:scale-95 transform duration-100"
                          >
                            <Music className="h-5 w-5" /> Download MP3 Audio
                          </button>
                        </>
                      )}

                      {data.type === "image" && (
                        <div className="space-y-4">
                          <div className="p-3 bg-gray-800 rounded-lg text-xs md:text-sm text-gray-300 border border-gray-700">
                            <ImageIcon className="inline mr-2 h-4 w-4"/> 
                            Detected {data.images.length} images in this slide.
                          </div>
                          
                          <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto p-2 bg-black/20 rounded-lg">
                            {data.images.map((img, idx) => (
                              <div key={idx} className="relative group w-full aspect-square rounded-lg overflow-hidden border border-gray-800 bg-black">
                                <img 
                                  src={img.image} 
                                  alt={`Slide ${idx + 1}`} 
                                  className="w-full h-full object-cover" 
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => startAutoDownload(img.download, `tikdown_slide_${idx + 1}.jpg`)}
                                    className="bg-accent hover:bg-accentHover text-white p-2 rounded-full shadow-lg transform active:scale-90 transition"
                                    title="Download Image"
                                  >
                                    <Download className="h-5 w-5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          {data.downloads.audio && (
                             <button 
                               onClick={() => startAutoDownload(data.downloads.audio, `tikdown_slide_audio_${Date.now()}.mp3`)} 
                               className="flex items-center justify-center gap-3 w-full bg-[#333] text-white py-3 rounded-lg font-semibold hover:bg-[#444] transition border border-gray-600 text-sm md:text-base active:scale-95 transform duration-100"
                              >
                               <Music className="h-5 w-5" /> Download Slide Music
                             </button>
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

        <section className="py-16 md:py-20 px-4 max-w-4xl mx-auto">
          <div className="text-center mb-10 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Frequently Asked Questions</h2>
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
        className="w-full text-left px-4 md:px-6 py-4 font-semibold flex justify-between items-center hover:bg-[#2a2a2a] transition text-sm md:text-base"
      >
        {question}
        <span className={`transform transition-transform flex-shrink-0 ml-2 ${isOpen ? "rotate-180" : ""}`}>▼</span>
      </button>
      <div className={`px-4 md:px-6 text-gray-400 text-sm md:text-base overflow-hidden transition-all duration-300 ${isOpen ? "max-h-40 py-4 border-t border-gray-800" : "max-h-0"}`}>
        {answer}
      </div>
    </div>
  );
    }          <div className="text-xl md:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Tik<span className="text-accent">down</span>
          </div>
          <a href="#" className="text-sm text-gray-400 hover:text-white transition">Home</a>
        </div>
      </nav>

      <main className="flex-grow w-full overflow-hidden">
        {/* Hero Section */}
        <section className="py-12 md:py-20 px-4 text-center">
          <div data-aos="fade-down" className="max-w-3xl mx-auto">
            <h1 className="text-3xl md:text-6xl font-bold mb-4 md:mb-6 leading-tight">
              Download TikTok <br />
              <span className="text-accent">Without Watermark</span>
            </h1>
            <p className="text-gray-400 text-base md:text-lg mb-8 px-2">
              Fastest way to save TikTok videos, MP3 audio, and image slides in HD quality.
            </p>

            <form onSubmit={handleDownload} className="relative max-w-xl mx-auto mb-12 w-full">
              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Link2 className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste TikTok link here..."
                  className="w-full pl-12 pr-28 md:pr-32 py-3 md:py-4 bg-[#252525] border border-gray-700 rounded-full focus:outline-none focus:border-accent text-white placeholder-gray-500 transition-colors shadow-lg text-sm md:text-base"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-4 md:px-6 bg-accent hover:bg-accentHover text-white rounded-full font-medium transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2 text-sm md:text-base"
                >
                  {loading ? <Loader2 className="h-4 w-4 md:h-5 md:w-5 animate-spin" /> : "Download"}
                </button>
              </div>
            </form>

            {error && (
              <div data-aos="fade-up" className="bg-red-500/10 border border-red-500/50 text-red-200 p-4 rounded-lg max-w-xl mx-auto flex items-center gap-3 text-sm md:text-base text-left">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                {error}
              </div>
            )}
          </div>
        </section>

        {/* Result Section */}
        {data && (
          <section id="result" className="py-10 px-4 bg-[#1e1e1e] w-full">
            <div data-aos="zoom-in" className="max-w-4xl mx-auto">
              <div className="bg-[#252525] rounded-2xl p-4 md:p-8 shadow-2xl border border-gray-800">
                
                <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                  {/* Thumbnail Preview */}
                  <div className="w-full md:w-1/3 flex justify-center">
                    <div className="w-full max-w-[250px] aspect-[3/4] rounded-xl overflow-hidden relative shadow-lg bg-black">
                      {/* PERBAIKAN: Menambahkan referrerPolicy="no-referrer" agar TikTok tidak memblokir gambar */}
                      <img 
                        src={data.thumbnail} 
                        alt={data.title} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-2 right-2 bg-black/60 px-2 py-1 rounded text-xs font-bold text-white backdrop-blur-sm uppercase">
                        {data.type}
                      </div>
                    </div>
                  </div>

                  {/* Info & Buttons */}
                  <div className="w-full md:w-2/3 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-gray-700 overflow-hidden flex-shrink-0">
                           <div className="w-full h-full bg-gradient-to-tr from-purple-500 to-pink-500"></div>
                        </div>
                        <span className="font-semibold text-gray-300 truncate">{data.author?.nickname || "Unknown Author"}</span>
                      </div>
                      <h3 className="text-lg md:text-xl font-bold mb-4 line-clamp-3 leading-relaxed">
                        {data.title || "No description available"}
                      </h3>
                    </div>

                    <div className="space-y-3 mt-4">
                      {data.type === "video" && (
                        <>
                          <button 
                            onClick={() => startAutoDownload(data.downloads.video_hd || data.downloads.video_sd, `tikdown_video_${Date.now()}.mp4`)} 
                            className="flex items-center justify-center gap-3 w-full bg-white text-black py-3 rounded-lg font-bold hover:bg-gray-200 transition text-sm md:text-base active:scale-95 transform duration-100"
                          >
                            <Download className="h-5 w-5" /> Download Video (No WM)
                          </button>
                          <button 
                            onClick={() => startAutoDownload(data.downloads.audio, `tikdown_audio_${Date.now()}.mp3`)} 
                            className="flex items-center justify-center gap-3 w-full bg-[#333] text-white py-3 rounded-lg font-semibold hover:bg-[#444] transition border border-gray-600 text-sm md:text-base active:scale-95 transform duration-100"
                          >
                            <Music className="h-5 w-5" /> Download MP3 Audio
                          </button>
                        </>
                      )}

                      {data.type === "image" && (
                        <div className="space-y-4">
                          <div className="p-3 bg-gray-800 rounded-lg text-xs md:text-sm text-gray-300 border border-gray-700">
                            <ImageIcon className="inline mr-2 h-4 w-4"/> 
                            Detected {data.images.length} images in this slide.
                          </div>
                          
                          <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto p-2 bg-black/20 rounded-lg">
                            {data.images.map((img, idx) => (
                              <div key={idx} className="relative group w-full aspect-square rounded-lg overflow-hidden border border-gray-800 bg-black">
                                {/* PERBAIKAN: Menambahkan referrerPolicy="no-referrer" di sini juga */}
                                <img 
                                  src={img.image} 
                                  alt={`Slide ${idx + 1}`} 
                                  className="w-full h-full object-cover" 
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => startAutoDownload(img.download, `tikdown_slide_${idx + 1}.jpg`)}
                                    className="bg-accent hover:bg-accentHover text-white p-2 rounded-full shadow-lg transform active:scale-90 transition"
                                    title="Download Image"
                                  >
                                    <Download className="h-5 w-5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          {data.downloads.audio && (
                             <button 
                               onClick={() => startAutoDownload(data.downloads.audio, `tikdown_slide_audio_${Date.now()}.mp3`)} 
                               className="flex items-center justify-center gap-3 w-full bg-[#333] text-white py-3 rounded-lg font-semibold hover:bg-[#444] transition border border-gray-600 text-sm md:text-base active:scale-95 transform duration-100"
                              >
                               <Music className="h-5 w-5" /> Download Slide Music
                             </button>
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

        {/* FAQ Section */}
        <section className="py-16 md:py-20 px-4 max-w-4xl mx-auto">
          <div className="text-center mb-10 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Frequently Asked Questions</h2>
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
        className="w-full text-left px-4 md:px-6 py-4 font-semibold flex justify-between items-center hover:bg-[#2a2a2a] transition text-sm md:text-base"
      >
        {question}
        <span className={`transform transition-transform flex-shrink-0 ml-2 ${isOpen ? "rotate-180" : ""}`}>▼</span>
      </button>
      <div className={`px-4 md:px-6 text-gray-400 text-sm md:text-base overflow-hidden transition-all duration-300 ${isOpen ? "max-h-40 py-4 border-t border-gray-800" : "max-h-0"}`}>
        {answer}
      </div>
    </div>
  );
    }
