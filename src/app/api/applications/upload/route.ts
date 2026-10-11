import { NextRequest, NextResponse } from "next/server";
import { getSimulationUser } from "@/lib/auth";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const user = await getSimulationUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const isDpiit = formData.get("isDpiit") === "true";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File exceeds maximum permitted size of 10 MB." },
        { status: 400 }
      );
    }

    // Validate mime types
    const validDpiitTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
    ];
    if (isDpiit && !validDpiitTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "DPIIT certificate must be PDF, JPG, or PNG." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "uploads", "applications");
    await fs.mkdir(uploadDir, { recursive: true });

    const safeOriginalName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const uniqueFileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}-${safeOriginalName}`;
    const destinationPath = path.join(uploadDir, uniqueFileName);

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(destinationPath, buffer);

    return NextResponse.json({
      success: true,
      path: uniqueFileName,
      name: file.name,
      size: file.size,
      type: file.type,
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload file" },
      { status: 500 }
    );
  }
}
