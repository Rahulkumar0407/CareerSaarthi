import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getAuthUserId } from "@/lib/server/auth";

export const runtime = "nodejs";

// Bucket name — must match what was created in the Supabase Storage dashboard
const BUCKET = "profile-pictures";

// 5 MB limit — mirrors the old multer limits
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Small path helpers (kept local to avoid depending on Node's `path` module)
function extname(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? name;
  const idx = base.lastIndexOf(".");
  return idx <= 0 ? "" : base.slice(idx);
}

function basename(name: string, ext: string): string {
  const base = name.split(/[\\/]/).pop() ?? name;
  return ext && base.endsWith(ext) ? base.slice(0, base.length - ext.length) : base;
}

// POST /api/upload/profile-picture
// Replaces Cloudinary stream-upload with Supabase Storage upload.
// Returns: { url: "https://..." } — same response shape as before.
export async function POST(req: NextRequest) {
  const authUserId = await getAuthUserId(req);
  if (!authUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;

    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    // multer's fileFilter: reject anything outside the image whitelist
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, WebP and GIF images are allowed" },
        { status: 400 }
      );
    }

    // multer's limits: { fileSize: 5 * 1024 * 1024 }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
    }

    // Build a unique storage path: careerforge_profiles/<timestamp>-<originalname>
    const ext = extname(file.name) || ".jpg";
    const baseName = basename(file.name, ext).replace(/\s+/g, "_");
    const filePath = `careerforge_profiles/${Date.now()}-${baseName}${ext}`;

    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload buffer to Supabase Storage
    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(filePath, buffer, {
      contentType: file.type,
      upsert: false, // always a fresh unique path so no collisions
    });

    if (uploadError) throw uploadError;

    // Get the permanent public URL
    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(filePath);

    return NextResponse.json({ url: urlData.publicUrl });
  } catch (err) {
    console.error("Supabase Storage upload error:", err);
    return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
  }
}
