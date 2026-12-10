const Blog = require("../models/Blog.js");
const User = require("../models/User");
const { errorHandler } = require("../auth.js");

// Strip surrounding quotes and whitespace from route ID parameters
const cleanId = (val) => (typeof val === "string" ? val.replace(/^"+|"+$/g, "").trim() : "");

// Create a new blog post for an authenticated user and return populated author info
module.exports.addBlog = (req, res) => {
  if (!req.user) {
    return res.status(401).send({
      success: false,
      message: "Authentication required. Please log in.",
    });
  } else if (
    !req.body ||
    typeof req.body.title !== "string" ||
    !req.body.title.trim() ||
    typeof req.body.content !== "string" ||
    !req.body.content.trim()
  ) {
    return res.status(400).send({
      success: false,
      message: "Blog title and content are required.",
    });
  } else {
    const newBlog = new Blog({
      title: req.body.title.trim(),
      content: req.body.content.trim(),
      author: req.user.id || req.user._id,
    });

    return newBlog
      .save()
      .then((blog) => blog.populate("author", "firstName lastName"))
      .then((populatedBlog) =>
        res.status(201).send({
          success: true,
          message: "Blog post created successfully",
          blog: populatedBlog,
        }),
      )
      .catch((error) => errorHandler(error, req, res));
  }
};

// Retrieve all blog posts with populated author and commenter details, newest first
module.exports.getBlogs = (req, res) => {
  return Blog.find({})
    .populate("author", "firstName lastName")
    .populate("comments.user", "firstName lastName")
    .sort({ createdDate: -1 })
    .then((blogs) =>
      res.status(200).send({
        success: true,
        blogs,
      }),
    )
    .catch((error) => errorHandler(error, req, res));
};

// Retrieve a single blog post by ID with populated author and comment users
module.exports.getBlogById = (req, res) => {
  const blogId = cleanId(req.params.blogId);

  if (!blogId) {
    return res.status(400).send({
      success: false,
      message: "Invalid or missing blog ID.",
    });
  } else {
    return Blog.findById(blogId)
      .populate("author", "firstName lastName")
      .populate("comments.user", "firstName lastName")
      .then((blog) => {
        if (!blog) {
          return res.status(404).send({
            success: false,
            message: "Blog post not found.",
          });
        } else {
          return res.status(200).send({
            success: true,
            blog,
          });
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Update a blog post's title or content if the requester is its author
module.exports.updateBlog = (req, res) => {
  const blogId = cleanId(req.params.blogId);

  if (!req.user) {
    return res.status(401).send({
      success: false,
      message: "Authentication required. Please log in.",
    });
  } else if (!blogId) {
    return res.status(400).send({
      success: false,
      message: "Invalid or missing blog ID.",
    });
  } else if (!req.body || (req.body.title === undefined && req.body.content === undefined)) {
    return res.status(400).send({
      success: false,
      message: "At least one field (title or content) is required to update.",
    });
  } else if (req.body.title !== undefined && (typeof req.body.title !== "string" || !req.body.title.trim())) {
    return res.status(400).send({
      success: false,
      message: "Title must be a non-empty string.",
    });
  } else if (req.body.content !== undefined && (typeof req.body.content !== "string" || !req.body.content.trim())) {
    return res.status(400).send({
      success: false,
      message: "Content must be a non-empty string.",
    });
  } else {
    const currentUserId = (req.user.id || req.user._id).toString();

    return Blog.findById(blogId)
      .then((blog) => {
        if (!blog) {
          return res.status(404).send({
            success: false,
            message: "Blog post not found.",
          });
        } else if (!blog.author || blog.author.toString() !== currentUserId) {
          return res.status(403).send({
            success: false,
            message: "You are not authorized to update this blog post.",
          });
        } else {
          const updatedBlog = { updatedDate: new Date() };

          if (req.body.title !== undefined) {
            updatedBlog.title = req.body.title.trim();
          }

          if (req.body.content !== undefined) {
            updatedBlog.content = req.body.content.trim();
          }

          return Blog.findByIdAndUpdate(blogId, updatedBlog, { returnDocument: "after", runValidators: true }).then(
            (updated) => {
              if (!updated) {
                return res.status(404).send({
                  success: false,
                  message: "Blog post not found.",
                });
              } else {
                return res.status(200).send({
                  success: true,
                  message: "Blog post updated successfully",
                  updatedBlog: updated,
                });
              }
            },
          );
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Delete a blog post if the requester is the author or an admin
module.exports.deleteBlog = (req, res) => {
  const blogId = cleanId(req.params.blogId);

  if (!req.user) {
    return res.status(401).send({
      success: false,
      message: "Authentication required. Please log in.",
    });
  } else if (!blogId) {
    return res.status(400).send({
      success: false,
      message: "Invalid or missing blog ID.",
    });
  } else {
    const currentUserId = (req.user.id || req.user._id).toString();

    return Blog.findById(blogId)
      .then((blog) => {
        if (!blog) {
          return res.status(404).send({
            success: false,
            message: "Blog post not found.",
          });
        } else {
          const isAuthor = blog.author && blog.author.toString() === currentUserId;
          const isAdmin = req.user.isAdmin === true;

          if (!isAuthor && !isAdmin) {
            return res.status(403).send({
              success: false,
              message: "You are not authorized to delete this blog post.",
            });
          } else {
            return Blog.findByIdAndDelete(blogId).then((deletedBlog) => {
              if (!deletedBlog) {
                return res.status(404).send({
                  success: false,
                  message: "Blog post not found.",
                });
              } else {
                return res.status(200).send({
                  success: true,
                  message: "Blog post deleted successfully",
                });
              }
            });
          }
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Append a new comment from the authenticated user to a blog post
module.exports.addBlogComment = (req, res) => {
  const userId = req.user?.id || req.user?._id;
  const blogId = cleanId(req.params.blogId);

  if (!req.user || !userId) {
    return res.status(401).send({
      success: false,
      message: "Authentication required. Please log in.",
    });
  } else if (!blogId) {
    return res.status(400).send({
      success: false,
      message: "Invalid or missing blog ID.",
    });
  } else if (!req.body || typeof req.body.text !== "string" || !req.body.text.trim()) {
    return res.status(400).send({
      success: false,
      message: "Comment text is required.",
    });
  } else {
    const newComment = {
      user: userId,
      text: req.body.text.trim(),
    };

    return Blog.findByIdAndUpdate(
      blogId,
      { $push: { comments: newComment } },
      { returnDocument: "after", runValidators: true },
    )
      .populate("author", "firstName lastName")
      .populate("comments.user", "firstName lastName")
      .then((blog) => {
        if (!blog) {
          return res.status(404).send({
            success: false,
            message: "Blog post not found.",
          });
        } else {
          return res.status(201).send({
            success: true,
            message: "Comment added successfully",
            updatedBlog: blog,
          });
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Retrieve all comments for a blog post with populated user names
module.exports.getBlogComments = (req, res) => {
  const blogId = cleanId(req.params.blogId);

  if (!blogId) {
    return res.status(400).send({
      success: false,
      message: "Invalid or missing blog ID.",
    });
  } else {
    return Blog.findById(blogId)
      .populate("comments.user", "firstName lastName")
      .then((blog) => {
        if (!blog) {
          return res.status(404).send({
            success: false,
            message: "Blog post not found.",
          });
        } else {
          return res.status(200).send({
            success: true,
            comments: blog.comments,
          });
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Update an existing comment if the authenticated user owns it
module.exports.updateBlogComment = (req, res) => {
  const userId = req.user?.id || req.user?._id;
  const blogId = cleanId(req.params.blogId);
  const commentId = cleanId(req.params.commentId);

  if (!req.user || !userId) {
    return res.status(401).send({
      success: false,
      message: "Authentication required. Please log in.",
    });
  } else if (!blogId || !commentId) {
    return res.status(400).send({
      success: false,
      message: "Invalid or missing blog ID or comment ID.",
    });
  } else if (!req.body || typeof req.body.text !== "string" || !req.body.text.trim()) {
    return res.status(400).send({
      success: false,
      message: "Comment text is required.",
    });
  } else {
    const currentUserId = userId.toString();

    return Blog.findById(blogId)
      .then((blog) => {
        if (!blog) {
          return res.status(404).send({
            success: false,
            message: "Blog post not found.",
          });
        } else {
          const comment = blog.comments && blog.comments.id(commentId);

          if (!comment) {
            return res.status(404).send({
              success: false,
              message: "Comment not found.",
            });
          } else {
            const commentOwnerId = comment.user?._id ?? comment.user;
            const isOwner = commentOwnerId && commentOwnerId.toString() === currentUserId;

            if (!isOwner) {
              return res.status(403).send({
                success: false,
                message: "You are not authorized to update this comment.",
              });
            } else {
              comment.text = req.body.text.trim();
              return blog
                .save({ validateBeforeSave: true })
                .then((savedBlog) => savedBlog.populate("author", "firstName lastName"))
                .then((populatedBlog) => populatedBlog.populate("comments.user", "firstName lastName"))
                .then((finalBlog) => {
                  return res.status(200).send({
                    success: true,
                    message: "Comment updated successfully",
                    updatedBlog: finalBlog,
                  });
                });
            }
          }
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};

// Delete a comment if the authenticated user is the comment owner or an admin
module.exports.deleteBlogComment = (req, res) => {
  const userId = req.user?.id || req.user?._id;
  const blogId = cleanId(req.params.blogId);
  const commentId = cleanId(req.params.commentId);

  if (!req.user || !userId) {
    return res.status(401).send({
      success: false,
      message: "Authentication required. Please log in.",
    });
  } else if (!blogId || !commentId) {
    return res.status(400).send({
      success: false,
      message: "Invalid or missing blog ID or comment ID.",
    });
  } else {
    const currentUserId = userId.toString();

    return Blog.findById(blogId)
      .then((blog) => {
        if (!blog) {
          return res.status(404).send({
            success: false,
            message: "Blog post not found.",
          });
        } else {
          const comment = blog.comments && blog.comments.id(commentId);

          if (!comment) {
            return res.status(404).send({
              success: false,
              message: "Comment not found.",
            });
          } else {
            const commentOwnerId = comment.user?._id ?? comment.user;
            const isOwner = commentOwnerId && commentOwnerId.toString() === currentUserId;
            const isAdmin = req.user.isAdmin === true;

            if (!isOwner && !isAdmin) {
              return res.status(403).send({
                success: false,
                message: "You are not authorized to delete this comment.",
              });
            } else {
              comment.deleteOne();
              return blog
                .save({ validateBeforeSave: true })
                .then((savedBlog) => savedBlog.populate("author", "firstName lastName"))
                .then((populatedBlog) => populatedBlog.populate("comments.user", "firstName lastName"))
                .then((finalBlog) => {
                  return res.status(200).send({
                    success: true,
                    message: "Comment deleted successfully",
                    updatedBlog: finalBlog,
                  });
                });
            }
          }
        }
      })
      .catch((error) => errorHandler(error, req, res));
  }
};
