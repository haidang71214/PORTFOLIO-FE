import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { loadPage } from "@/builder/load";
import { sharePicture } from "@/builder/share";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const page = await loadPage((await params).slug);
  if (!page) return new Response(null, { status: 404 });
  const picture = sharePicture(page.doc, page.data);
  if ("url" in picture) return Response.redirect(picture.url, 302);
  let file: Buffer;
  try {
    file = await readFile(path.join(process.cwd(), "public", picture.art));
  } catch {
    return new Response(null, { status: 404 });
  }
  const image = await sharp(file).resize(1200, 630, { fit: "cover", position: "attention" }).jpeg({ quality: 84 }).toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600" } });
}
