import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import userModel from "@/models/user.model";
import { User } from "next-auth";
export async function GET() {
  await dbConnect();

  const session = await getServerSession(authOptions)
  const user: User = session?.user as User

  if (!session || !session.user) {
    return Response.json({
      success: false,
      message: "Not Authenticated"
    }, { status: 401 })
  }

  const userId = user._id;
  try {
    const foundUser = await userModel.findById(userId);
    if (!foundUser) {
      return Response.json({
        success: false,
        message: "User not found"
      }, { status: 404 })
    }

    const messages = [...foundUser.message].sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime()
    );

    return Response.json({
      success: true,
      messages
    }, { status: 200 })

  } catch (error) {
    console.error("An expected error occured", error);

    return Response.json({
      success: false,
      message: "Error getting messages"
    }, { status: 401 })
  }
} 