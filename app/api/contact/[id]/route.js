import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const allowedStatuses = new Set([
  "NEW",
  "READ",
  "IN_PROGRESS",
  "REPLIED",
  "RESOLVED",
  "CLOSED",
]);

export async function GET(_request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = Number.parseInt(rawId, 10);

    if (Number.isNaN(id) || id <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid inquiry ID.", error: "Invalid inquiry ID." },
        { status: 400 },
      );
    }

    const inquiry = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!inquiry) {
      return NextResponse.json(
        { success: false, message: "Inquiry not found.", error: "Inquiry not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: inquiry,
    });
  } catch (error) {
    console.error("Failed to fetch inquiry:", error);
    return NextResponse.json(
      { success: false, message: "Failed to retrieve inquiry.", error: "Failed to retrieve inquiry." },
      { status: 500 },
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = Number.parseInt(rawId, 10);

    if (Number.isNaN(id) || id <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid inquiry ID.", error: "Invalid inquiry ID." },
        { status: 400 },
      );
    }

    const body = await request.json();
    const status = typeof body.status === "string" ? body.status.trim() : "";

    if (!status || !allowedStatuses.has(status)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid status provided.",
          error: "Invalid status provided.",
        },
        { status: 400 },
      );
    }

    const existing = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Inquiry not found.", error: "Inquiry not found." },
        { status: 404 },
      );
    }

    const updated = await prisma.contactMessage.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      message: "Inquiry status updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Failed to update inquiry status:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to update inquiry status.",
        error: "Failed to update inquiry status.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = Number.parseInt(rawId, 10);

    if (Number.isNaN(id) || id <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid inquiry ID.", error: "Invalid inquiry ID." },
        { status: 400 },
      );
    }

    const existing = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Inquiry not found.", error: "Inquiry not found." },
        { status: 404 },
      );
    }

    await prisma.contactMessage.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Inquiry deleted successfully.",
    });
  } catch (error) {
    console.error("Failed to delete inquiry:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete inquiry.",
        error: "Failed to delete inquiry.",
      },
      { status: 500 },
    );
  }
}
