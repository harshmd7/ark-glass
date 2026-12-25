import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getAdminSession } from "@/lib/auth";

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return NextResponse.json({ error: "Cloudinary is not configured" }, { status: 503 });
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid image upload request" }, { status: 400 });
  }
  const files = form.getAll("files").filter((file): file is File => file instanceof File);
  if (!files.length) return NextResponse.json({ error: "No images provided" }, { status: 400 });
  if (files.length > 10) {
    return NextResponse.json({ error: "Upload no more than 10 images at a time" }, { status: 400 });
  }
  for (const file of files) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return NextResponse.json({ error: "Only JPEG, PNG and WebP images are accepted" }, { status: 400 });
    }
    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json({ error: "Each image must be under 8 MB" }, { status: 400 });
    }
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  try {
    const uploads = await Promise.all(
      files.map(async (file) => {
        const buffer = Buffer.from(await file.arrayBuffer());
        return new Promise<{ secure_url: string }>((resolve, reject) => {
          cloudinary.uploader
            .upload_stream(
              { folder: "ark-glass/products", resource_type: "image", transformation: [{ quality: "auto", fetch_format: "auto" }] },
              (error, result) => {
                if (error) {
                  reject(error);
                  return;
                }
                if (!result?.secure_url) {
                  reject(new Error("Cloudinary returned no image URL"));
                  return;
                }
                resolve({ secure_url: result.secure_url });
              }
            )
            .end(buffer);
        });
      })
    );
    return NextResponse.json({ urls: uploads.map((item) => item.secure_url) });
  } catch (error) {
    const cloudinaryStatus =
      typeof error === "object" &&
      error !== null &&
      "http_code" in error &&
      typeof error.http_code === "number"
        ? error.http_code
        : undefined;
    const errorMessage =
      cloudinaryStatus === 401
        ? "Cloudinary rejected the API credentials. Verify the cloud name, API key, and matching API secret."
        : cloudinaryStatus === 403
          ? "Cloudinary denied this upload. Check account status and whether this API key is restricted from uploads."
        : cloudinaryStatus === 400
          ? "Cloudinary rejected this image. Check that it is a valid JPEG, PNG, or WebP under 8 MB."
          : "Cloudinary upload failed. Check the configuration and network access.";
    console.error("Cloudinary image upload failed", {
      status: cloudinaryStatus,
      name: error instanceof Error ? error.name : "Unknown upload error",
    });
    return NextResponse.json(
      { error: `${errorMessage}${cloudinaryStatus ? ` (Cloudinary HTTP ${cloudinaryStatus})` : ""}` },
      { status: 502 }
    );
  }
}
