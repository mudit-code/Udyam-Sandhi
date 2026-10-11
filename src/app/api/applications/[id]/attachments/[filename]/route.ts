import { NextRequest, NextResponse } from "next/server";
import { getSimulationUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import fs from "fs/promises";
import path from "path";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; filename: string }> }
) {
  try {
    const user = await getSimulationUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, filename } = await params;

    // Sanitize filename against directory traversal
    const safeFilename = path.basename(filename);

    const application = await prisma.application.findUnique({
      where: { id },
      include: { challenge: true, startup: true },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found" },
        { status: 404 }
      );
    }

    // Role-based authorization: readable ONLY by the applicant startup and the challenge's owner
    const isApplicant =
      user.startupId && user.startupId === application.startupId;
    const isChallengeOwner = user.id === application.challenge.ownerUserId;

    if (!isApplicant && !isChallengeOwner) {
      return NextResponse.json(
        {
          error:
            "Forbidden: Attachments are strictly accessible only by the applicant startup and the challenge owner.",
        },
        { status: 403 }
      );
    }

    const filePath = path.join(
      process.cwd(),
      "uploads",
      "applications",
      safeFilename
    );

    try {
      const fileBuffer = await fs.readFile(filePath);

      let contentType = "application/octet-stream";
      const ext = path.extname(safeFilename).toLowerCase();
      if (ext === ".pdf") contentType = "application/pdf";
      else if (ext === ".jpg" || ext === ".jpeg") contentType = "image/jpeg";
      else if (ext === ".png") contentType = "image/png";

      return new NextResponse(fileBuffer, {
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": `inline; filename="${safeFilename}"`,
        },
      });
    } catch {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to retrieve attachment" },
      { status: 500 }
    );
  }
}
