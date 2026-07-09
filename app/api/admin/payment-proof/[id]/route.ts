import { NextResponse } from "next/server";
import prisma from "@/prisma/db";
import { getAdminSession } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const application = await prisma.application.findUnique({
      where: { id },
      select: {
        paymentProofName: true,
        paymentProofData: true,
      },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const fileName = application.paymentProofName || "payment-proof";
    const extension = fileName.split(".").pop()?.toLowerCase();

    let contentType = "application/octet-stream";
    if (extension === "pdf") {
      contentType = "application/pdf";
    } else if (extension === "png") {
      contentType = "image/png";
    } else if (extension === "jpg" || extension === "jpeg") {
      contentType = "image/jpeg";
    } else if (extension === "webp") {
      contentType = "image/webp";
    }

    return new Response(application.paymentProofData, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${encodeURIComponent(fileName)}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Payment proof API error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
