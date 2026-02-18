import { NextRequest, NextResponse } from "next/server";
import { getAuthFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";

const VALID_STATUSES = ["TODO", "IN_PROGRESS", "DONE"];

// GET /api/tasks - Get all tasks for the authenticated user
export async function GET() {
    try {
        const auth = await getAuthFromCookies();

        if (!auth) {
            return NextResponse.json(
                { error: "Not authenticated" },
                { status: 401 }
            );
        }

        const tasks = await prisma.task.findMany({
            where: { userId: auth.userId },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({ tasks });
    } catch (error) {
        console.error("Get tasks error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

// POST /api/tasks - Create a new task
export async function POST(request: NextRequest) {
    try {
        const auth = await getAuthFromCookies();

        if (!auth) {
            return NextResponse.json(
                { error: "Not authenticated" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { title, status } = body;

        // Input validation
        if (!title || typeof title !== "string" || title.trim().length === 0) {
            return NextResponse.json(
                { error: "Task title is required" },
                { status: 400 }
            );
        }

        if (title.trim().length > 200) {
            return NextResponse.json(
                { error: "Task title must be 200 characters or less" },
                { status: 400 }
            );
        }

        // Validate status if provided
        const taskStatus = status || "TODO";
        if (!VALID_STATUSES.includes(taskStatus)) {
            return NextResponse.json(
                { error: `Status must be one of: ${VALID_STATUSES.join(", ")}` },
                { status: 400 }
            );
        }

        const task = await prisma.task.create({
            data: {
                title: title.trim(),
                status: taskStatus,
                userId: auth.userId,
            },
        });

        return NextResponse.json({ task }, { status: 201 });
    } catch (error) {
        console.error("Create task error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
