<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { Notyf } from "notyf";
import api from "../api.js";
import { useGlobalStore } from "../stores/global.js";
import BlogPostModal from "../components/BlogPostModal.vue";

const router = useRouter();
const notyf = new Notyf();
const globalStore = useGlobalStore();

const blogs = ref([]);
const loading = ref(true);
const error = ref(null);
const searchQuery = ref("");

const openMenuId = ref(null);
const modalMode = ref(null);
const modalLoading = ref(false);
const activeBlog = ref(null);

const isAuthenticated = computed(() => Boolean(globalStore.user?.token || globalStore.user?.id));
const isAdmin = computed(() => Boolean(globalStore.user?.isAdmin));
const ctaLabel = computed(() => (isAuthenticated.value ? "New Post" : "Log in to Post"));

const getAuthorId = (author) =>
  author && typeof author === "object" ? (author._id ?? author.id ?? null) : (author ?? null);

const getAuthorDisplay = (blog) => {
  const author = blog?.author;
  if (!author) return "Unknown";
  if (typeof author === "object") {
    const name = `${author.firstName ?? ""} ${author.lastName ?? ""}`.trim();
    return name || author.name || author.email || String(author._id ?? author.id ?? "Unknown");
  }
  return String(author);
};

const isBlogAuthor = (blog) => {
  const authorId = getAuthorId(blog?.author);
  return Boolean(globalStore.user?.id && authorId && String(authorId) === String(globalStore.user.id));
};

const canDeleteBlog = (blog) => isBlogAuthor(blog) || isAdmin.value;
const hasBlogActions = (blog) => isBlogAuthor(blog) || canDeleteBlog(blog);

const getReadingTime = (content = "") => {
  const words = String(content).trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
};

const filteredBlogs = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return blogs.value;
  return blogs.value.filter((b) =>
    [b.title, b.content, getAuthorDisplay(b)].some((v) =>
      String(v ?? "")
        .toLowerCase()
        .includes(q),
    ),
  );
});

const emptyState = computed(() => {
  if (error.value) {
    return {
      icon: "bi-exclamation-triangle",
      title: "Unable to load dev articles",
      description: error.value,
      actionLabel: "Try Again",
      actionVariant: "secondary",
      onAction: fetchBlogs,
    };
  }
  if (blogs.value.length === 0) {
    return {
      icon: "bi-code-square",
      title: "No dev articles published yet",
      description: isAuthenticated.value
        ? "Start the feed by publishing the first web development guide or build log."
        : "Sign in to publish the first tutorial or build note for the developer feed.",
      actionLabel: isAdmin.value ? null : isAuthenticated.value ? "Write First Post" : ctaLabel.value,
      actionVariant: "primary",
      onAction: handleCtaClick,
    };
  }
  if (filteredBlogs.value.length === 0) {
    return {
      icon: "bi-search",
      title: "No matching articles",
      description: `No posts matched "${searchQuery.value}". Try another topic, framework, or author name.`,
      actionLabel: "Clear Search",
      actionVariant: "secondary",
      onAction: () => {
        searchQuery.value = "";
      },
    };
  }
  return null;
});

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime())
    ? String(dateStr)
    : d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
};

const closeMenus = () => {
  openMenuId.value = null;
};
const toggleMenu = (blogId) => {
  openMenuId.value = openMenuId.value === blogId ? null : blogId;
};

const closeModal = () => {
  if (!modalLoading.value) {
    modalMode.value = null;
    activeBlog.value = null;
  }
};

const handleKeydown = (e) => {
  if (e.key !== "Escape") return;
  closeMenus();
  closeModal();
};

const handleCtaClick = () => {
  if (isAdmin.value) return;
  if (!isAuthenticated.value) return router.push("/login");
  activeBlog.value = null;
  modalMode.value = "add";
};

const openEditModal = (blog) => {
  closeMenus();
  activeBlog.value = blog;
  modalMode.value = "edit";
};

const openDeleteModal = (blog) => {
  closeMenus();
  activeBlog.value = blog;
  modalMode.value = "delete";
};

const fetchBlogs = async () => {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await api.get("/blogs/getBlogs");
    blogs.value = Array.isArray(data) ? data : (data?.blogs ?? []);
  } catch (err) {
    error.value = err.response?.data?.message ?? err.message;
  } finally {
    loading.value = false;
  }
};

const handleAddBlog = async (payload) => {
  modalLoading.value = true;
  try {
    const res = await api.post("/blogs/addBlogs", payload);
    if (res.data?.message && res.status >= 400) throw new Error(res.data.message);
    notyf.success("Blog post published");
    modalMode.value = null;
    activeBlog.value = null;
    await fetchBlogs();
  } catch (err) {
    notyf.error(err.response?.data?.message ?? err.message);
  } finally {
    modalLoading.value = false;
  }
};

const handleUpdateBlog = async (payload) => {
  if (!activeBlog.value?._id) return;
  modalLoading.value = true;
  try {
    const targetId = activeBlog.value._id;
    const { data } = await api.patch(`/blogs/update/${targetId}`, payload);
    const updated = data?.blog ?? data;
    blogs.value = blogs.value.map((item) =>
      item._id === targetId
        ? { ...item, title: updated?.title ?? payload.title, content: updated?.content ?? payload.content }
        : item,
    );
    notyf.success("Blog post updated");
    modalMode.value = null;
    activeBlog.value = null;
  } catch (err) {
    notyf.error(err.response?.data?.message ?? "Failed to update blog post");
  } finally {
    modalLoading.value = false;
  }
};

const handleDeleteBlog = async () => {
  if (!activeBlog.value?._id) return;
  modalLoading.value = true;
  try {
    const targetId = activeBlog.value._id;
    await api.delete(`/blogs/delete/${targetId}`);
    blogs.value = blogs.value.filter((item) => item._id !== targetId);
    notyf.success("Blog post deleted");
    modalMode.value = null;
    activeBlog.value = null;
  } catch (err) {
    notyf.error(err.response?.data?.message ?? "Failed to delete blog post");
  } finally {
    modalLoading.value = false;
  }
};

onMounted(() => {
  fetchBlogs();
  window.addEventListener("click", closeMenus);
  window.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("click", closeMenus);
  window.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <div class="blog-page">
    <div class="blog-wrapper">
      <!-- Top Editorial Dev Header -->
      <header class="blog-top">
        <div class="blog-top__copy">
          <div class="blog-eyebrow">
            <span class="blog-eyebrow__dot"></span>
            <span>Web Development Feed</span>
          </div>
          <h1 class="blog-heading">Dev Articles &amp; Build Notes</h1>
          <p class="blog-lead">Frontend and backend guides, architecture notes, and debugging logs from developers.</p>
        </div>

        <button v-if="!isAdmin" type="button" class="blog-btn blog-btn--primary" @click="handleCtaClick">
          <i :class="isAuthenticated ? 'bi bi-plus-lg' : 'bi bi-box-arrow-in-right'" aria-hidden="true"></i>
          <span>{{ ctaLabel }}</span>
        </button>
      </header>

      <!-- Search & Feed Summary Strip -->
      <div class="blog-toolbar">
        <div class="blog-search">
          <i class="bi bi-search blog-search__icon" aria-hidden="true"></i>
          <input
            v-model.trim="searchQuery"
            type="search"
            class="blog-search__input"
            placeholder="Search by title, code topic, or author..."
            aria-label="Search blog posts"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="blog-search__clear"
            aria-label="Clear search"
            @click="searchQuery = ''"
          >
            Clear
          </button>
        </div>

        <div v-if="!loading && !error" class="blog-meta-summary">
          <span class="blog-count-pill">
            Showing {{ filteredBlogs.length }} of {{ blogs.length }} {{ blogs.length === 1 ? "post" : "posts" }}
          </span>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="blog-status-box">
        <div class="blog-spinner" role="status" aria-label="Loading blogs"></div>
        <p class="blog-status-box__text">Loading web development articles...</p>
      </div>

      <!-- Dedicated Empty State (Empty Feed, No Search Matches, or Fetch Error) -->
      <section
        v-else-if="emptyState"
        class="blog-empty"
        :class="{ 'blog-empty--error': Boolean(error) }"
        :role="error ? 'alert' : 'status'"
        aria-live="polite"
      >
        <div class="blog-empty__icon" aria-hidden="true">
          <i :class="`bi ${emptyState.icon}`"></i>
        </div>
        <h2 class="blog-empty__title">{{ emptyState.title }}</h2>
        <p class="blog-empty__desc">{{ emptyState.description }}</p>
        <button
          v-if="emptyState.actionLabel"
          type="button"
          class="blog-btn blog-empty__cta"
          :class="emptyState.actionVariant === 'primary' ? 'blog-btn--primary' : 'blog-btn--secondary'"
          @click="emptyState.onAction"
        >
          {{ emptyState.actionLabel }}
        </button>
      </section>

      <!-- Responsive 2-Column Dev Article Grid -->
      <div v-else class="blog-grid">
        <router-link v-for="blog in filteredBlogs" :key="blog._id" :to="`/blogs/${blog._id}`" class="blog-item">
          <div class="blog-item__accent" aria-hidden="true"></div>

          <div class="blog-item__body">
            <div class="blog-item__header">
              <div class="blog-item__meta">
                <span class="blog-item__avatar" aria-hidden="true">
                  {{ getAuthorDisplay(blog).slice(0, 2).toUpperCase() }}
                </span>
                <span class="blog-item__author" :title="getAuthorDisplay(blog)">
                  {{ getAuthorDisplay(blog) }}
                </span>
                <span class="blog-item__sep">·</span>
                <span class="blog-item__date">
                  {{ formatDate(blog.createdDate || blog.createDate || blog.createdAt) }}
                </span>
              </div>

              <div class="blog-item__right-meta">
                <span class="blog-item__read-time">{{ getReadingTime(blog.content) }}</span>

                <!-- 3-Dot Menu (Author or Admin) -->
                <div v-if="hasBlogActions(blog)" class="blog-menu" @click.stop.prevent>
                  <button
                    type="button"
                    class="blog-menu__trigger"
                    aria-label="Post options"
                    :aria-expanded="openMenuId === blog._id"
                    @click.stop.prevent="toggleMenu(blog._id)"
                  >
                    ⋮
                  </button>

                  <div v-if="openMenuId === blog._id" class="blog-menu__dropdown" role="menu">
                    <button
                      v-if="isBlogAuthor(blog)"
                      type="button"
                      class="blog-menu__item"
                      role="menuitem"
                      @click.stop.prevent="openEditModal(blog)"
                    >
                      <i class="bi bi-pencil-square me-2"></i>Edit Post
                    </button>
                    <button
                      v-if="canDeleteBlog(blog)"
                      type="button"
                      class="blog-menu__item blog-menu__item--danger"
                      role="menuitem"
                      @click.stop.prevent="openDeleteModal(blog)"
                    >
                      <i class="bi bi-trash3 me-2"></i>Delete Post
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <h2 class="blog-item__title">
              {{ blog.title }}
            </h2>

            <p class="blog-item__content">
              {{ blog.content }}
            </p>

            <div class="blog-item__footer">
              <span class="blog-link">
                <span>Read article</span>
                <i class="bi bi-arrow-right blog-link__arrow" aria-hidden="true"></i>
              </span>
            </div>
          </div>
        </router-link>
      </div>
    </div>

    <!-- Unified Add / Edit / Delete Modal -->
    <BlogPostModal
      :mode="modalMode"
      :initial-data="activeBlog ?? { title: '', content: '' }"
      :loading="modalLoading"
      @close="closeModal"
      @submit-add="handleAddBlog"
      @submit-edit="handleUpdateBlog"
      @confirm-delete="handleDeleteBlog"
    />
  </div>
</template>
