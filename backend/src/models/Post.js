import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    username: String,
    text: String,
    imageUrl: String,
    likes: [String],
    comments: [
      {
        username: String,
        text: String
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("Post", postSchema);
