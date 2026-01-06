const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  title: String,
  source: String,
  description: String,
  imageUrl: String,
  author: String,
  date: String,
  username: String
});

const Post = mongoose.model('Post', postSchema);

module.exports = Post;
