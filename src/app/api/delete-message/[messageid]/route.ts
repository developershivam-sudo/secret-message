import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import userModel from "@/models/user.model";
import { User } from "next-auth";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ messageid: string }> }
) {
  const { messageid: messageId } = await params
  await dbConnect();

  const session = await getServerSession(authOptions)
  const user: User = session?.user as User

  if (!session || !session.user) {
    return Response.json({
      success: false,
      message: "Not Authenticated"
    }, { status: 401 })
  }

  try {
    const updateResult = await userModel.updateOne(
      { _id: user._id },
      { $pull: { message: { _id: messageId } } }
    )
    if (updateResult.modifiedCount == 0) {
      return Response.json({
        success: false,
        message: "Message not found or already deleted"
      }, { status: 404 })
    }

    return Response.json({
      success: true,
      message: "Message Deleted"
    }, { status: 200 })

  } catch (error) {
    console.log("Error while deleting message", error)
    return Response.json({
      success: false,
      message: "Error while deleting message"
    }, { status: 500 })
  }
}