import { NextResponse } from "next/server";
import axios from "axios";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");
  const filename = searchParams.get("filename") || "tiktok_download.mp4";

  if (!url) {
    return NextResponse.json({ error: "URL required" }, { status: 400 });
  }

  try {
    const response = await axios({
      method: "GET",
      url: url,
      responseType: "arraybuffer",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36",
        "Referer": "https://www.tiktok.com/"
      }
    });

    const headers = new Headers();
    headers.set("Content-Type", response.headers["content-type"]);
    headers.set("Content-Disposition", `attachment; filename="${filename}"`);

    return new NextResponse(response.data, {
      status: 200,
      headers: headers,
    });

  } catch (error) {
    return NextResponse.json({ error: "Download failed" }, { status: 500 });
  }
}
