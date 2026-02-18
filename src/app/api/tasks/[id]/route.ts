import { NextRequest, NextResponse } from "next/server";
import { getAuthFromCookies } from "@/lib/auth";
import { prisma } from "@/lib/db";

const VALID_STATUSES = ["TODO", "IN_PROGRESS", "DONE"];

// PATCH /api/tasks/[id] - Update task status
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const auth = await getAuthFromCookies();

        if (!auth) {
            return NextResponse.json(
                { error: "Not authenticated" },
                { status: 401 }
            );
        }

        const { id } = await params;
        const body = await request.json();
        const { status } = body;

        // Input validation
        if (!status || !VALID_STATUSES.includes(status)) {
            return NextResponse.json(
                { error: `Status must be one of: ${VALID_STATUSES.join(", ")}` },
                { status: 400 }
            );
        }

        // Find task and verify ownership
        const existingTask = await prisma.task.findUnique({
            where: { id },
        });

        if (!existingTask) {
            return NextResponse.json(
                { error: "Task not found" },
                { status: 404 }
            );
        }

        if (existingTask.userId !== auth.userId) {
            return NextResponse.json(
                { error: "You can only update your own tasks" },
                { status: 403 }
            );
        }

        // Update task status
        const updatedTask = await prisma.task.update({
            where: { id },
            data: { status },
        });

        return NextResponse.json({ task: updatedTask });
    } catch (error) {
        console.error("Update task error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
