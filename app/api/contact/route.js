import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const allowedSubjects = new Set([
  "order",
  "product",
  "shipping",
  "return",
  "other",
]);

const allowedStatuses = new Set([
  "NEW",
  "READ",
  "IN_PROGRESS",
  "REPLIED",
  "RESOLVED",
  "CLOSED",
]);

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") || "1", 10) || 1,
    );

    const pageSize = Math.min(
      100,
      Math.max(
        1,
        Number.parseInt(searchParams.get("pageSize") || "20", 10) || 20,
      ),
    );

    const status = searchParams.get("status");
    const search = searchParams.get("search")?.trim();

    const where = {};

    if (status) {
      if (!allowedStatuses.has(status)) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid status filter.",
            error: "Invalid status filter.",
          },
          { status: 400 },
        );
      }

      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
        { subject: { contains: search } },
        { message: { contains: search } },
      ];
    }

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        where,
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),

      prisma.contactMessage.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: messages,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Failed to retrieve contact messages:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve contact messages.",
        error: "Unable to retrieve contact messages.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const contentType = request.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request format.",
          error: "Invalid request format.",
        },
        { status: 415 },
      );
    }

    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        {
          success: false,
          message: "Please fill in all required fields.",
          error: "Please fill in all required fields.",
        },
        { status: 400 },
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        {
          success: false,
          message: "Name must be 100 characters or fewer.",
          error: "Name must be 100 characters or fewer.",
        },
        { status: 400 },
      );
    }

    if (email.length > 191 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
          error: "Please enter a valid email address.",
        },
        { status: 400 },
      );
    }

    if (phone.length > 30) {
      return NextResponse.json(
        {
          success: false,
          message: "Phone number is too long.",
          error: "Phone number is too long.",
        },
        { status: 400 },
      );
    }

    if (!allowedSubjects.has(subject)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid subject.",
          error: "Please select a valid subject.",
        },
        { status: 400 },
      );
    }

    if (message.length < 10 || message.length > 5000) {
      return NextResponse.json(
        {
          success: false,
          message: "Your message must be between 10 and 5000 characters.",
          error: "Your message must be between 10 and 5000 characters.",
        },
        { status: 400 },
      );
    }

    const contactMessage = await prisma.contactMessage.create({
      data: {
        name,
        email,
        phone: phone || null,
        subject,
        message,
        status: "NEW",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        subject: true,
        message: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you! Your message has been sent successfully.",
        data: contactMessage,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request.",
          error: "Invalid JSON request.",
        },
        { status: 400 },
      );
    }

    console.error("Contact form submission failed:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to send your message right now. Please try again later.",
        error:
          "Unable to send your message right now. Please try again later.",
      },
      { status: 500 },
    );
  }
}
