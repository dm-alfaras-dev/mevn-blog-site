<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Notyf } from "notyf";
import api from "../api.js";
import { useGlobalStore } from "../stores/global.js";
import BlogPostModal from "../components/BlogPostModal.vue";

const route = useRoute();
const router = useRouter();
const notyf = new Notyf();
const globalStore = useGlobalStore();

const blog = ref(null);
const comments = ref([]);
const newComment = ref("");
const isLoading = ref(true);
const isSubmittingComment = ref(false);

const menuOpen = ref(false);
const blogModalMode = ref(null);
const isBlogModalLoading = ref(false);

// Comment 3-Dot Menu, Edit & Delete State
const openCommentMenuId = ref(null);
const showEditCommentModal = ref(false);
const isUpdatingComment = ref(false);
const editingCommentId = ref(null);
const editCommentForm = ref({ text: "" });

const showDeleteCommentModal = ref(false);
const isDeletingComment = ref(false);
const deletingComment = ref(null);

const blogId = route.params.blogId;

const currentUser = computed(() => globalStore.user);
const isLoggedIn = computed(() => Boolean(currentUser.value?.token || currentUser.value?.id));
const isAdmin = computed(() => Boolean(currentUser.value?.isAdmin));

function getUserId(entity) {
  if (!entity) return null;
  return typeof entity === "object" ? (entity._id ?? entity.id ?? null) : entity;
}

function formatUserName(entity) {
  if (!entity) return "Unknown";
  if (typeof entity === "object") {
    const fullName = [entity.firstName, entity.lastName].filter(Boolean).join(" ").trim();
    const baseName =
      fullName ||
      entity.name ||
      entity.email ||
      (entity._id || entity.id ? String(entity._id ?? entity.id) : "Unknown");
    return entity.isAdmin ? `${baseName} <Admin>` : baseName;
  }
  return String(entity);
}

function getInitials(entity) {
  const label = formatUserName(entity)
    .replace(/\s*<Admin>$/i, "")
    .trim();
  if (!label || label === "Unknown") return "??";
  const parts = label.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return label.slice(0, 2).toUpperCase();
}

const isBlogAuthor = computed(() => {
  if (!currentUser.value?.id) return false;
  const authorId = getUserId(blog.value?.author);
  if (!authorId) return false;
  return String(authorId) === String(currentUser.value.id);
});

const canDeleteBlog = computed(() => isBlogAuthor.value || isAdmin.value);
const hasBlogActions = computed(() => isBlogAuthor.value || canDeleteBlog.value);

function isCommentAuthor(comment) {
  if (!currentUser.value?.id) return false;
  const commentUserId = getUserId(comment?.user);
  if (!commentUserId) return false;
  return String(commentUserId) === String(currentUser.value.id);
}

function canDeleteComment(comment) {
  return isCommentAuthor(comment) || isAdmin.value;
}

function hasCommentActions(comment) {
  return isCommentAuthor(comment) || canDeleteComment(comment);
}

const readingTime = computed(() => {
  const words = (blog.value?.content ?? "").trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
});

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime())
    ? String(dateStr)
    : d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

function toggleMenu() {
  menuOpen.value = !menuOpen.value;
  openCommentMenuId.value = null;
}

function toggleCommentMenu(commentId) {
  menuOpen.value = false;
  openCommentMenuId.value = openCommentMenuId.value === commentId ? null : commentId;
}

function closeAllMenus() {
  menuOpen.value = false;
  openCommentMenuId.value = null;
}

function openEditModal() {
  closeAllMenus();
  if (!blog.value || !isBlogAuthor.value) return;
  blogModalMode.value = "edit";
}

function openDeleteModal() {
  closeAllMenus();
  if (!blog.value || !canDeleteBlog.value) return;
  blogModalMode.value = "delete";
}

function closeBlogModal() {
  if (!isBlogModalLoading.value) {
    blogModalMode.value = null;
  }
}

function openEditCommentModal(comment) {
  closeAllMenus();
  if (!isCommentAuthor(comment)) return;
  editingCommentId.value = comment._id;
  editCommentForm.value.text = comment.text ?? "";
  showEditCommentModal.value = true;
}

function closeEditCommentModal() {
  if (!isUpdatingComment.value) {
    showEditCommentModal.value = false;
    editingCommentId.value = null;
  }
}

function openDeleteCommentModal(comment) {
  closeAllMenus();
  if (!canDeleteComment(comment)) return;
  deletingComment.value = comment;
  showDeleteCommentModal.value = true;
}

function closeDeleteCommentModal() {
  if (!isDeletingComment.value) {
    showDeleteCommentModal.value = false;
    deletingComment.value = null;
  }
}

function handleKeydown(e) {
  if (e.key === "Escape") {
    closeAllMenus();
    closeBlogModal();
    closeEditCommentModal();
    closeDeleteCommentModal();
  }
}

async function handleUpdateBlog(payload) {
  if (!blog.value) return;

  isBlogModalLoading.value = true;
  try {
    const { data } = await api.patch(`/blogs/update/${blog.value._id}`, payload);
    const updated = data?.updatedBlog ?? data?.blog ?? data;
    blog.value.title = updated?.title ?? payload.title;
    blog.value.content = updated?.content ?? payload.content;

    if (
      updated?.author &&
      typeof updated.author === "object" &&
      (updated.author.firstName || updated.author.lastName)
    ) {
      blog.value.author = updated.author;
    }

    notyf.success("Blog post updated!");
    blogModalMode.value = null;
  } catch (err) {
    notyf.error(err.response?.data?.message);
  } finally {
    isBlogModalLoading.value = false;
  }
}

async function handleDeleteBlog() {
  if (!blog.value) return;

  isBlogModalLoading.value = true;
  try {
    await api.delete(`/blogs/delete/${blog.value._id}`);
    notyf.success("Blog post deleted.");
    blogModalMode.value = null;
    router.push({ path: "/blogs" });
  } catch (err) {
    notyf.error(err.response?.data?.message ?? "Failed to delete blog post.");
  } finally {
    isBlogModalLoading.value = false;
  }
}

async function fetchComments(fallback = []) {
  try {
    const { data } = await api.get(`/blogs/getComment/${blogId}`);
    comments.value = Array.isArray(data) ? data : (data?.comments ?? fallback);
  } catch {
    comments.value = fallback;
  }
}

async function fetchBlog() {
  isLoading.value = true;
  try {
    const { data } = await api.get(`/blogs/getBlogs/${blogId}`);
    const loaded = data?.blog ?? data;
    blog.value = loaded;
    await fetchComments(Array.isArray(loaded?.comments) ? loaded.comments : []);
  } catch (err) {
    notyf.error(err.response?.data?.message ?? "Failed to load blog details.");
    blog.value = null;
  } finally {
    isLoading.value = false;
  }
}

function syncCommentsFromResponse(data) {
  const updatedBlog = data?.updatedBlog ?? data?.blog;
  if (Array.isArray(updatedBlog?.comments)) {
    comments.value = updatedBlog.comments;
    if (blog.value) blog.value.comments = updatedBlog.comments;
    return true;
  }
  if (Array.isArray(data?.comments)) {
    comments.value = data.comments;
    if (blog.value) blog.value.comments = data.comments;
    return true;
  }
  return false;
}

async function handleAddComment(e) {
  e.preventDefault();
  if (isAdmin.value) return;
  const text = newComment.value.trim();
  if (!text) return;

  isSubmittingComment.value = true;
  try {
    const { data } = await api.post(`/blogs/addComment/${blogId}`, { text });
    notyf.success("Comment added!");
    newComment.value = "";
    if (!syncCommentsFromResponse(data)) {
      await fetchComments(comments.value);
    }
  } catch (err) {
    notyf.error(err.response?.data?.message ?? "Failed to post comment.");
  } finally {
    isSubmittingComment.value = false;
  }
}

async function handleUpdateComment(e) {
  e.preventDefault();
  if (!editingCommentId.value) return;
  const text = editCommentForm.value.text.trim();
  if (!text) return;

  isUpdatingComment.value = true;
  try {
    const targetCommentId = editingCommentId.value;
    const { data } = await api.patch(`/blogs/updateComment/${blogId}/${targetCommentId}`, { text });
    notyf.success(data?.message ?? "Comment updated!");
    showEditCommentModal.value = false;
    editingCommentId.value = null;

    if (!syncCommentsFromResponse(data)) {
      comments.value = comments.value.map((c) => (c._id === targetCommentId ? { ...c, text } : c));
      await fetchComments(comments.value);
    }
  } catch (err) {
    notyf.error(err.response?.data?.message ?? "Failed to update comment.");
  } finally {
    isUpdatingComment.value = false;
  }
}

async function handleDeleteComment() {
  if (!deletingComment.value?._id) return;

  isDeletingComment.value = true;
  try {
    const targetCommentId = deletingComment.value._id;
    const { data } = await api.delete(`/blogs/deleteComment/${blogId}/${targetCommentId}`);
    notyf.success(data?.message ?? "Comment deleted.");
    showDeleteCommentModal.value = false;
    deletingComment.value = null;

    if (!syncCommentsFromResponse(data)) {
      comments.value = comments.value.filter((c) => c._id !== targetCommentId);
    }
  } catch (err) {
    notyf.error(err.response?.data?.message ?? "Failed to delete comment.");
  } finally {
    isDeletingComment.value = false;
  }
}

onMounted(() => {
  fetchBlog();
  window.addEventListener("click", closeAllMenus);
  window.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("click", closeAllMenus);
  window.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <div class="blog-details-shell py-4 py-md-5">
    <div class="container blog-details-container">
      <!-- Top Navigation Bar -->
      <nav class="blog-details-topbar mb-4" aria-label="Article navigation">
        <router-link :to="{ path: '/blogs' }" class="blog-details-back">
          <i class="bi bi-arrow-left"></i>
          <span>Back to Dev Articles</span>
        </router-link>

        <div v-if="blog && hasBlogActions" class="blog-details-menu" @click.stop>
          <button
            type="button"
            class="blog-details-menu__trigger"
            aria-label="Post options"
            :aria-expanded="menuOpen"
            @click="toggleMenu"
          >
            <i class="bi bi-three-dots"></i>
            <span>Manage Post</span>
          </button>

          <div v-if="menuOpen" class="blog-details-menu__dropdown" role="menu">
            <button
              v-if="isBlogAuthor"
              type="button"
              class="blog-details-menu__item"
              role="menuitem"
              @click="openEditModal"
            >
              <i class="bi bi-pencil-square"></i>
              <span>Edit Post</span>
            </button>
            <button
              v-if="canDeleteBlog"
              type="button"
              class="blog-details-menu__item blog-details-menu__item--danger"
              role="menuitem"
              @click="openDeleteModal"
            >
              <i class="bi bi-trash3"></i>
              <span>Delete Post</span>
            </button>
          </div>
        </div>
      </nav>

      <!-- Loading State -->
      <div v-if="isLoading" class="blog-details-card rounded-4 p-5 text-center">
        <div class="spinner-border blog-details-spinner mb-2" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <div class="small blog-details-muted">Loading dev article...</div>
      </div>

      <!-- Split Layout: Article on Left, Discussion Rail on Right -->
      <div v-else-if="blog" class="row g-4 align-items-start">
        <div class="col-12 col-lg-7">
          <article class="blog-details-card rounded-4 overflow-hidden">
            <div class="blog-details-accent-bar"></div>

            <div class="p-4 p-md-5">
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <span class="blog-details-eyebrow">
                  <i class="bi bi-code-slash"></i>
                  <span>Web Dev Guide</span>
                </span>
                <span class="blog-details-pill"> <i class="bi bi-clock me-1"></i>{{ readingTime }} </span>
              </div>

              <h1 class="fw-bold blog-details-title mb-4">
                {{ blog.title }}
              </h1>

              <div
                class="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3 mb-4 blog-details-author-line"
              >
                <div class="d-flex align-items-center gap-2 min-w-0">
                  <span class="blog-details-avatar">
                    {{ getInitials(blog.author) }}
                  </span>
                  <span class="small fw-semibold blog-details-author text-truncate">
                    {{ formatUserName(blog.author) }}
                  </span>
                </div>
                <span class="small blog-details-muted">
                  {{ formatDate(blog.createdDate) }}
                </span>
              </div>

              <div class="blog-details-content">
                {{ blog.content }}
              </div>
            </div>
          </article>
        </div>

        <!-- Right Column: Discussion Panel -->
        <div class="col-12 col-lg-5">
          <section class="blog-details-card blog-details-discussion rounded-4 p-4" aria-label="Comments">
            <div class="d-flex align-items-center justify-content-between mb-3 pb-3 blog-details-section-head">
              <div class="d-flex align-items-center gap-2">
                <h2 class="h6 fw-bold blog-details-title mb-0">Dev Discussion</h2>
                <span class="blog-details-badge">{{ comments.length }}</span>
              </div>
              <span class="small blog-details-muted">Notes</span>
            </div>

            <!-- Comment Composer (Hidden for Admins) -->
            <form
              v-if="isLoggedIn && !isAdmin"
              @submit="handleAddComment"
              class="blog-details-composer rounded-3 p-3 mb-3"
            >
              <textarea
                v-model="newComment"
                rows="3"
                class="form-control blog-details-textarea"
                placeholder="Share a tip, snippet idea, or question..."
              ></textarea>
              <div class="d-flex align-items-center justify-content-between pt-2 mt-2 blog-details-composer__bar">
                <span class="small blog-details-muted"> {{ newComment.trim().length }} chars </span>
                <button
                  type="submit"
                  class="btn blog-details-btn btn-sm px-3 py-1.5 fw-semibold"
                  :disabled="isSubmittingComment || !newComment.trim()"
                >
                  {{ isSubmittingComment ? "Posting..." : "Post" }}
                </button>
              </div>
            </form>

            <!-- Guest Login Prompt -->
            <div
              v-else-if="!isLoggedIn"
              class="blog-details-guest rounded-3 p-3 mb-3 d-flex align-items-center justify-content-between flex-wrap gap-2"
            >
              <span class="small blog-details-muted">Sign in to post a note.</span>
              <router-link :to="{ name: 'Login' }" class="btn blog-details-btn-secondary btn-sm px-3">
                Log in
              </router-link>
            </div>

            <!-- Empty Comments -->
            <div v-if="comments.length === 0" class="blog-details-empty rounded-3 py-4 px-3 text-center">
              <i class="bi bi-chat-square-code fs-5 d-block mb-1"></i>
              <p class="small mb-0">No comments yet. Start the thread.</p>
            </div>

            <!-- Comment Thread -->
            <div v-else class="blog-details-thread">
              <div v-for="item in comments" :key="item._id" class="blog-details-comment">
                <div class="blog-details-comment__avatar">
                  {{ getInitials(item.user) }}
                </div>
                <div class="blog-details-comment__panel rounded-3 p-3">
                  <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
                    <div class="d-flex align-items-center flex-wrap gap-2 min-w-0">
                      <span class="small fw-semibold blog-details-comment-author">
                        {{ formatUserName(item.user) }}
                      </span>
                      <span v-if="item.createdDate" class="blog-details-comment-date">
                        {{ formatDate(item.createdDate) }}
                      </span>
                    </div>

                    <!-- Comment 3-Dot Menu -->
                    <div v-if="hasCommentActions(item)" class="blog-details-comment-menu" @click.stop>
                      <button
                        type="button"
                        class="blog-details-comment-menu__trigger"
                        aria-label="Comment options"
                        :aria-expanded="openCommentMenuId === item._id"
                        @click="toggleCommentMenu(item._id)"
                      >
                        ⋮
                      </button>

                      <div
                        v-if="openCommentMenuId === item._id"
                        class="blog-details-comment-menu__dropdown"
                        role="menu"
                      >
                        <button
                          v-if="isCommentAuthor(item)"
                          type="button"
                          class="blog-details-menu__item"
                          role="menuitem"
                          @click="openEditCommentModal(item)"
                        >
                          <i class="bi bi-pencil-square"></i>
                          <span>Edit Comment</span>
                        </button>
                        <button
                          v-if="canDeleteComment(item)"
                          type="button"
                          class="blog-details-menu__item blog-details-menu__item--danger"
                          role="menuitem"
                          @click="openDeleteCommentModal(item)"
                        >
                          <i class="bi bi-trash3"></i>
                          <span>Delete Comment</span>
                        </button>
                      </div>
                    </div>
                  </div>
                  <div class="small blog-details-comment-body">
                    {{ item.text }}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <!-- Not Found State -->
      <div v-else class="blog-details-card rounded-4 p-5 text-center blog-details-muted">Dev article not found.</div>
    </div>

    <!-- Edit / Delete Blog Modal -->
    <BlogPostModal
      :mode="blogModalMode"
      :initial-data="blog ?? { title: '', content: '' }"
      :loading="isBlogModalLoading"
      @close="closeBlogModal"
      @submit-edit="handleUpdateBlog"
      @confirm-delete="handleDeleteBlog"
    />

    <!-- Edit Comment Modal -->
    <div
      v-if="showEditCommentModal"
      class="blog-details-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Edit Comment"
      @click.self="closeEditCommentModal"
    >
      <div class="blog-details-modal">
        <form @submit.prevent="handleUpdateComment">
          <div class="blog-details-modal__head">
            <h5 class="blog-details-modal__title">Edit Comment</h5>
            <button
              type="button"
              class="blog-details-modal__close"
              aria-label="Close"
              :disabled="isUpdatingComment"
              @click="closeEditCommentModal"
            >
              ×
            </button>
          </div>

          <div class="blog-details-modal__body">
            <label for="blogDetailsEditCommentInput" class="form-label blog-details-label">Comment</label>
            <textarea
              id="blogDetailsEditCommentInput"
              v-model="editCommentForm.text"
              rows="4"
              class="form-control blog-details-input"
              required
            ></textarea>
          </div>

          <div class="blog-details-modal__foot">
            <button
              type="button"
              class="btn blog-details-btn-secondary"
              :disabled="isUpdatingComment"
              @click="closeEditCommentModal"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="btn blog-details-btn fw-semibold"
              :disabled="isUpdatingComment || !editCommentForm.text.trim()"
            >
              {{ isUpdatingComment ? "Saving..." : "Save Comment" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Comment Confirmation Modal -->
    <div
      v-if="showDeleteCommentModal"
      class="blog-details-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Delete Comment"
      @click.self="closeDeleteCommentModal"
    >
      <div class="blog-details-modal">
        <div class="blog-details-modal__head">
          <h5 class="blog-details-modal__title">Delete Comment</h5>
          <button
            type="button"
            class="blog-details-modal__close"
            aria-label="Close"
            :disabled="isDeletingComment"
            @click="closeDeleteCommentModal"
          >
            ×
          </button>
        </div>

        <div class="blog-details-modal__body">
          <p class="mb-2 blog-details-title fw-semibold">Are you sure you want to delete this comment?</p>
          <p class="small mb-0 blog-details-muted">
            This comment will be permanently removed. This action cannot be undone.
          </p>
        </div>

        <div class="blog-details-modal__foot">
          <button
            type="button"
            class="btn blog-details-btn-secondary"
            :disabled="isDeletingComment"
            @click="closeDeleteCommentModal"
          >
            Cancel
          </button>
          <button
            type="button"
            class="btn blog-details-btn-danger fw-semibold"
            :disabled="isDeletingComment"
            @click="handleDeleteComment"
          >
            {{ isDeletingComment ? "Deleting..." : "Delete Comment" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
