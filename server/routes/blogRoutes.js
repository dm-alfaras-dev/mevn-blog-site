const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogControllers");
const { verify } = require("../auth");

// Public blog retrieval and comment viewing routes
router.get("/getBlogs", blogController.getBlogs);
router.get("/getBlogs/:blogId", blogController.getBlogById);
router.get("/getComment/:blogId", blogController.getBlogComments);

// Authenticated blog management routes
router.post("/addBlogs", verify, blogController.addBlog);
router.patch("/update/:blogId", verify, blogController.updateBlog);
router.delete("/delete/:blogId", verify, blogController.deleteBlog);

// Authenticated comment management routes
router.post("/addComment/:blogId", verify, blogController.addBlogComment);
router.patch("/updateComment/:blogId/:commentId", verify, blogController.updateBlogComment);
router.delete("/deleteComment/:blogId/:commentId", verify, blogController.deleteBlogComment);

module.exports = router;
