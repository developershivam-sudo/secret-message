import dbConnect from "@/lib/dbConnect";
import userModel from "@/models/user.model";
import { Message } from "@/models/user.model";
import { messageSchema } from "@/schemas/messageSchema";
import { z } from "zod";

export async function POST(request: Request) {
  try {
    await dbConnect();

    const body = await request.json();
    const result = z.object({
      username: z.string().min(1),
      content: messageSchema.shape.content,
    }).safeParse(body);

    if (!result.success) {
      return Response.json({
        success: false,
        message: result.error.issues[0]?.message || "Invalid message"
      }, { status: 400 });
    }

    const { username, content } = result.data;
    const user = await userModel.findOne({
      username,
      isVerified: true,
    });

    if (!user) {
      return Response.json({
        success: false,
        message: "User not found"
      }, { status: 404 });
    }

    if (!user.isAcceptingMessage) {
      return Response.json({
        success: false,
        message: "User is not accepting the messages"
      }, { status: 403 });
    }

    user.message.push({ content, createdAt: new Date() } as Message);
    await user.save();

    return Response.json({
      success: true,
      message: "Message sent successfully"
    }, { status: 200 });

  } catch (error) {
    console.error("Error adding messages", error);
    return Response.json({
      success: false,
      message: "Internal Server Error"
    }, { status: 500 });
  }
}