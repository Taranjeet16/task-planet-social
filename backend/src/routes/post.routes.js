import express from "express";
import Post from "../models/Post.js";
import auth from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", auth, async (req, res) => {
  const { text, imageUrl } = req.body;

  if (!text && !imageUrl) {
    return res.status(400).json({ message: "Post cannot be empty" });
  }

  const post = await Post.create({
    userId: req.user.id,
    username: req.user.username,
    text,
    imageUrl,
    likes: [],
    comments: []
  });

  res.json(post);
});

router.get("/", auth, async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 });
  res.json(posts);
});

router.post("/:id/like", auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post.likes.includes(req.user.username)) {
    post.likes.push(req.user.username);
    await post.save();
  }
  res.json(post);
});

router.post("/:id/comment", auth, async (req, res) => {
  const { text } = req.body;
  const post = await Post.findById(req.params.id);

  post.comments.push({
    username: req.user.username,
    text
  });

  await post.save();
  res.json(post);
});

export default router;
