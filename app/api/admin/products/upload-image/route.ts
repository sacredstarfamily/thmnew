import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

function getFileExtension(file: File): string {
  const extFromName = path.extname(file.name || "").toLowerCase();
  if (extFromName) {
    return extFromName;
  }

  const mimeSubtype = file.type.split("/")[1];
  return mimeSubtype ? `.${mimeSubtype.toLowerCase()}` : ".png";
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required." }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image uploads are allowed." }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json({ error: "Image must be 5MB or smaller." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = `${randomUUID()}${getFileExtension(file)}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");

    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, fileName), buffer);

    return NextResponse.json({ imageUrl: `/uploads/${fileName}` });
  } catch (error) {
    console.error("Failed to upload product image:", error);
    return NextResponse.json({ error: "Failed to upload image." }, { status: 500 });
  }
}