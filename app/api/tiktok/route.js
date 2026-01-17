import { NextResponse } from "next/server";
import axios from "axios";
import * as cheerio from "cheerio";
import FormData from "form-data";
import { verifyToken, createToken } from "@/lib/csrf";

async function tiktokV1(query) {
  const encodedParams = new URLSearchParams();
  encodedParams.set("url", query);
  encodedParams.set("hd", "1");

  const response = await axios({
    method: "POST",
    url: "https://tikwm.com/api/",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      Cookie: "current_language=en",
      "User-Agent":
        "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36",
    },
    data: encodedParams,
  });

  if (response.data.code !== 0) {
    throw new Error(response.data.msg || "TikTok V1 returned an error.");
  }
  return response.data;
}

async function tiktokV2(query) {
  const form = new FormData();
  form.append("q", query);

  const response = await axios({
    method: "POST",
    url: "https://savetik.co/api/ajaxSearch",
    headers: {
      ...form.getHeaders(),
      Accept: "*/*",
      Origin: "https://savetik.co",
      Referer: "https://savetik.co/en2",
      "User-Agent":
        "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36",
      "X-Requested-With": "XMLHttpRequest",
    },
    data: form,
  });

  const rawHtml = response.data.data;
  const $ = cheerio.load(rawHtml);
  
  if (!$(".thumbnail .content h3").text().trim()) {
      throw new Error("Failed to parse data from TikTok V2.");
  }

  const title = $(".thumbnail .content h3").text().trim();
  const thumbnail = $(".thumbnail .image-tik img").attr("src");
  
  const download = {};
  $(".dl-action p a").each((_, el) => {
    const text = $(el).text().trim().toLowerCase();
    const href = $(el).attr("href");
    if (text.includes("download mp4 hd")) {
      download.hd_video = href;
    } else if (text.includes("download mp4")) {
      if (!text.includes("hd")) download.sd_video = href;
    } else if (text.includes("download mp3")) {
      download.audio = href;
    }
  });

  const images = [];
  $(".photo-list .download-box li").each((_, el) => {
    const imgSrc = $(el).find(".download-items__thumb img").attr("src");
    const downloadLink = $(el).find(".download-items__btn a").attr("href");
    if (imgSrc && downloadLink) {
      images.push({ image: imgSrc, download: downloadLink });
    }
  });

  const result = {
    title,
    thumbnail,
    download,
  };

  if (images.length > 0) {
      result.images = images;
  }
  
  return result;
}

export async function POST(request) {
  const deviceId = request.headers.get("x-device-id");
  const csrfToken = request.headers.get("x-csrf-token");

  if (!deviceId || deviceId.length < 5 || !verifyToken(csrfToken)) {
    return NextResponse.json({
      success: false,
      error: "403 Forbidden: Session Expired. Please refresh the page.",
    }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return NextResponse.json({
        success: false,
        error: "Invalid JSON body",
    }, { status: 400 });
  }

  const { url } = body;

  if (!url) {
    return NextResponse.json({
      success: false,
      creator: "ZenzzXD",
      error: "Parameter 'url' is required.",
    }, { status: 400 });
  }

  const nextToken = createToken();

  try {
    let result;
    let source = "v1";
    
    try {
      const v1Data = await tiktokV1(url);
      const data = v1Data.data;
      
      let images = [];
      if (data.images) {
        images = data.images.map(imgUrl => ({
          image: imgUrl,
          download: imgUrl 
        }));
      }

      result = {
        type: images.length > 0 ? "image" : "video",
        title: data.title,
        thumbnail: data.cover,
        author: data.author,
        downloads: {
          video_hd: data.play, 
          video_sd: data.wmplay, 
          audio: data.music
        },
        images: images
      };
    } catch (err1) {
      const v2Data = await tiktokV2(url);
      source = "v2";
      
      result = {
        type: v2Data.images ? "image" : "video",
        title: v2Data.title,
        thumbnail: v2Data.thumbnail,
        author: { nickname: "TikTok User" }, 
        downloads: {
          video_hd: v2Data.download.hd_video,
          video_sd: v2Data.download.sd_video,
          audio: v2Data.download.audio
        },
        images: v2Data.images || []
      };
    }

    return NextResponse.json({
      success: true,
      creator: "ZenzzXD",
      source,
      new_token: nextToken,
      data: result,
    }, { status: 200 });

  } catch (err) {
    return NextResponse.json({
      success: false,
      creator: "ZenzzXD",
      error: "Failed to fetch data. Make sure the link is valid and public.",
    }, { status: 500 });
  }
      }
