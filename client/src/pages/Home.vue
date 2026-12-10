<script setup>
import { ref, computed, onMounted } from "vue";
import { useGlobalStore } from "../stores/global.js";
import api from "../api.js";

const { user } = useGlobalStore();
const isLoggedIn = computed(() => Boolean(user?.token || user?.id));

const blogs = ref([]);
const isLoading = ref(true);
const activeFaq = ref(0);

const faqs = [
  {
    question: "Are all web development articles on Blogy free to read?",
    answer:
      "Yes. Every tutorial, architecture note, and build log on Blogy is open and free to read without a paywall or subscription.",
  },
  {
    question: "How do I create an account and start sharing dev posts?",
    answer:
      "Click Register in the top navigation bar, sign up with your details, and log in. Once signed in, you can publish technical posts and join discussions.",
  },
  {
    question: "Can I update or delete my posts as I refine code or examples?",
    answer:
      "Yes. Authors can edit or remove their own posts anytime, and administrators can moderate posts across the platform from the Blogs view.",
  },
  {
    question: "How do I find tutorials on specific frameworks or topics?",
    answer:
      "Use the search filter on the Blogs page to search articles by title, code/content keywords, or author name.",
  },
  {
    question: "How do comments and code discussions work?",
    answer:
      "Signed-in developers can post comments on any article to share tips, ask implementation questions, or discuss trade-offs.",
  },
];

const featuredBlog = computed(() => blogs.value[0] ?? null);
const gridBlogs = computed(() => blogs.value.slice(1, 7));

async function fetchLatestBlogs() {
  try {
    const res = await api.get("/blogs/getBlogs");
    const list = Array.isArray(res.data) ? res.data : (res.data?.blogs ?? []);
    blogs.value = list.slice(0, 7);
  } catch (err) {
    blogs.value = [];
  } finally {
    isLoading.value = false;
  }
}

function getExcerpt(content = "", maxLength = 135) {
  if (content.length <= maxLength) return content;
  return content.slice(0, maxLength).trim() + "...";
}

function getReadingTime(content = "") {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

function getAuthorLabel(blog) {
  if (!blog?.author) return "Blogy Author";
  if (typeof blog.author === "object") {
    const fullName = [blog.author.firstName, blog.author.lastName].filter(Boolean).join(" ").trim();
    return fullName || blog.author.name || blog.author.email || "Blogy Author";
  }
  return String(blog.author);
}

function formatDate(blog) {
  const rawDate = blog?.createdDate;
  if (!rawDate) return "";

  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function toggleFaq(index) {
  activeFaq.value = activeFaq.value === index ? -1 : index;
}

onMounted(() => {
  fetchLatestBlogs();
});
</script>

<template>
  <div class="home-page">
    <!-- Hero Section -->
    <section class="home-hero py-5">
      <div class="container py-lg-4">
        <div class="row align-items-center gy-5">
          <!-- Left Copy -->
          <div class="col-12 col-lg-7">
            <div class="home-eyebrow mb-3">
              <span class="home-eyebrow__dot"></span>
              <span>Web Development Journal</span>
            </div>

            <h1 class="home-hero__title display-4 fw-bold mb-3">Practical web dev guides, built for developers.</h1>

            <p class="home-hero__subtitle lead mb-4">
              Welcome to <strong>Blogy</strong> — a developer blog for frontend and backend walkthroughs, API and
              database notes, debugging lessons, and real build logs.
            </p>

            <div class="d-flex flex-wrap align-items-center gap-3 mb-4">
              <router-link to="/blogs" class="btn home-btn-primary rounded-pill px-4 py-2 fw-semibold">
                Explore Dev Articles <i class="bi bi-arrow-right ms-1"></i>
              </router-link>

              <router-link
                v-if="!isLoggedIn"
                to="/register"
                class="btn home-btn-secondary rounded-pill px-4 py-2 fw-semibold"
              >
                Create Developer Account
              </router-link>

              <router-link v-else to="/about" class="btn home-btn-secondary rounded-pill px-4 py-2 fw-semibold">
                About Blogy
              </router-link>
            </div>

            <!-- Inline Trust Strip -->
            <div class="home-trust-strip d-flex flex-wrap align-items-center gap-4 pt-3">
              <div class="home-trust-item">
                <span class="home-trust-item__num">{{ blogs.length > 0 ? `${blogs.length}+` : "New" }}</span>
                <span class="home-trust-item__label">Dev Guides &amp; Logs</span>
              </div>
              <div class="home-trust-divider"></div>
              <div class="home-trust-item">
                <span class="home-trust-item__num">100%</span>
                <span class="home-trust-item__label">Open &amp; Free</span>
              </div>
              <div class="home-trust-divider"></div>
              <div class="home-trust-item">
                <span class="home-trust-item__num">Live</span>
                <span class="home-trust-item__label">Code &amp; Dev Threads</span>
              </div>
            </div>
          </div>

          <!-- Right Featured Story Card -->
          <div class="col-12 col-lg-5">
            <div v-if="isLoading" class="home-spotlight rounded-4 p-4 p-md-5 placeholder-glow">
              <span class="placeholder col-4 rounded mb-3"></span>
              <h2 class="h4 placeholder col-10 rounded mb-3"></h2>
              <p class="placeholder col-12 rounded mb-2"></p>
              <p class="placeholder col-9 rounded mb-4"></p>
              <span class="placeholder col-5 rounded"></span>
            </div>

            <article v-else-if="featuredBlog" class="home-spotlight rounded-4 overflow-hidden">
              <div class="home-spotlight__bar"></div>
              <div class="p-4 p-md-5">
                <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                  <span class="home-spotlight__pill"> <i class="bi bi-code-slash me-1"></i>Featured Dev Note </span>
                  <span class="small home-muted">
                    {{ getReadingTime(featuredBlog.content) }}
                  </span>
                </div>

                <h2 class="h4 fw-bold home-spotlight__title mb-3">
                  <router-link :to="`/blogs/${featuredBlog._id}`" class="home-title-link text-decoration-none">
                    {{ featuredBlog.title }}
                  </router-link>
                </h2>

                <p class="home-spotlight__excerpt mb-4">
                  {{ getExcerpt(featuredBlog.content, 165) }}
                </p>

                <div class="home-spotlight__footer pt-3 d-flex align-items-center justify-content-between gap-2">
                  <div class="d-flex align-items-center gap-2 min-w-0">
                    <span class="home-avatar">
                      {{ getAuthorLabel(featuredBlog).slice(0, 2).toUpperCase() }}
                    </span>
                    <div class="min-w-0">
                      <div class="small fw-semibold text-truncate home-author-name">
                        {{ getAuthorLabel(featuredBlog) }}
                      </div>
                      <div v-if="formatDate(featuredBlog)" class="home-micro-date">
                        {{ formatDate(featuredBlog) }}
                      </div>
                    </div>
                  </div>

                  <router-link
                    :to="`/blogs/${featuredBlog._id}`"
                    class="home-read-cta small fw-semibold text-decoration-none flex-shrink-0"
                  >
                    Read guide →
                  </router-link>
                </div>
              </div>
            </article>

            <!-- Fallback Feature Card if No Posts Yet -->
            <div v-else class="home-spotlight rounded-4 overflow-hidden">
              <div class="home-spotlight__bar"></div>
              <div class="p-4 p-md-5">
                <span class="home-spotlight__pill mb-3 d-inline-block">
                  <i class="bi bi-terminal me-1"></i>Built for Web Devs
                </span>
                <h2 class="h4 fw-bold home-spotlight__title mb-2">Document what you ship and debug</h2>
                <p class="home-spotlight__excerpt mb-4">
                  Publish frontend and backend notes, search topics quickly, and discuss patterns and trade-offs with
                  fellow builders.
                </p>
                <router-link to="/blogs" class="home-read-cta small fw-semibold text-decoration-none">
                  Browse Web Dev Feed →
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works Strip -->
    <section class="home-pillars py-4">
      <div class="container">
        <div class="row g-3">
          <div class="col-12 col-md-4">
            <div class="home-pillar rounded-3 p-3 d-flex align-items-start gap-3">
              <div class="home-pillar__icon rounded-3 flex-shrink-0">
                <i class="bi bi-file-code"></i>
              </div>
              <div>
                <h2 class="h6 fw-bold mb-1 home-pillar__title">Focused Dev Walkthroughs</h2>
                <p class="small mb-0 home-pillar__text">
                  Read straight-to-the-point web development guides without paywalls or clutter.
                </p>
              </div>
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="home-pillar rounded-3 p-3 d-flex align-items-start gap-3">
              <div class="home-pillar__icon rounded-3 flex-shrink-0">
                <i class="bi bi-git"></i>
              </div>
              <div>
                <h2 class="h6 fw-bold mb-1 home-pillar__title">Share Build Logs</h2>
                <p class="small mb-0 home-pillar__text">
                  Write up project milestones, stack notes, and updates—and edit them anytime.
                </p>
              </div>
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="home-pillar rounded-3 p-3 d-flex align-items-start gap-3">
              <div class="home-pillar__icon rounded-3 flex-shrink-0">
                <i class="bi bi-chat-square-code"></i>
              </div>
              <div>
                <h2 class="h6 fw-bold mb-1 home-pillar__title">Discuss Implementation</h2>
                <p class="small mb-0 home-pillar__text">
                  Swap debugging tips, ask architecture questions, and learn from other developers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Latest Articles Grid -->
    <section class="home-latest py-5">
      <div class="container">
        <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-2 mb-4">
          <div>
            <span class="home-kicker text-uppercase fw-bold small">Fresh From The Repo &amp; Desk</span>
            <h2 class="home-heading h2 fw-bold mb-0 mt-1">Latest Web Dev Articles</h2>
          </div>
          <router-link to="/blogs" class="home-view-all fw-semibold text-decoration-none">
            Browse all articles <i class="bi bi-arrow-right ms-1"></i>
          </router-link>
        </div>

        <!-- Loading Skeleton -->
        <div v-if="isLoading" class="row g-4">
          <div v-for="n in 3" :key="n" class="col-12 col-md-6 col-lg-4">
            <div class="home-card rounded-4 p-4 h-100 placeholder-glow">
              <span class="placeholder col-4 rounded mb-3"></span>
              <h3 class="h5 placeholder col-9 rounded mb-2"></h3>
              <p class="placeholder col-12 rounded mb-1"></p>
              <p class="placeholder col-8 rounded mb-4"></p>
              <span class="placeholder col-5 rounded"></span>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="blogs.length === 0" class="home-empty rounded-4 p-5 text-center">
          <div class="home-empty__icon mx-auto mb-3">
            <i class="bi bi-code-square fs-4"></i>
          </div>
          <h3 class="h5 fw-bold mb-1">No dev articles published yet</h3>
          <p class="mb-3 home-muted">Be the first to publish a web development tutorial or build log.</p>
          <router-link to="/blogs" class="btn home-btn-primary rounded-pill px-4 py-2 fw-semibold">
            Go to Blogs
          </router-link>
        </div>

        <!-- Article Cards -->
        <div v-else class="row g-4">
          <div
            v-for="blog in gridBlogs.length > 0 ? gridBlogs : blogs"
            :key="blog._id"
            class="col-12 col-md-6 col-lg-4"
          >
            <article class="home-card rounded-4 p-4 h-100 d-flex flex-column">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                <span class="home-card__tag rounded-pill px-2.5 py-1 fw-semibold">
                  {{ getReadingTime(blog.content) }}
                </span>
                <span v-if="formatDate(blog)" class="home-muted small">
                  {{ formatDate(blog) }}
                </span>
              </div>

              <h3 class="h5 fw-bold home-card__title mb-2">
                <router-link :to="`/blogs/${blog._id}`" class="home-title-link text-decoration-none">
                  {{ blog.title }}
                </router-link>
              </h3>

              <p class="home-card__excerpt mb-4 flex-grow-1">
                {{ getExcerpt(blog.content) }}
              </p>

              <div class="home-card__footer pt-3 d-flex align-items-center justify-content-between gap-2">
                <div class="d-flex align-items-center gap-2 min-w-0">
                  <span class="home-avatar home-avatar--sm">
                    {{ getAuthorLabel(blog).slice(0, 2).toUpperCase() }}
                  </span>
                  <span class="small text-truncate home-muted fw-medium">
                    {{ getAuthorLabel(blog) }}
                  </span>
                </div>

                <router-link
                  :to="`/blogs/${blog._id}`"
                  class="home-read-cta small fw-semibold text-decoration-none flex-shrink-0"
                >
                  Read <i class="bi bi-arrow-right"></i>
                </router-link>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- Two-Column FAQ Section -->
    <section class="home-faq py-5">
      <div class="container">
        <div class="row gy-4 align-items-start">
          <div class="col-12 col-lg-4">
            <span class="home-kicker text-uppercase fw-bold small">Dev Docs &amp; Help</span>
            <h2 class="home-heading h2 fw-bold mt-1 mb-3">Frequently Asked Questions</h2>
            <p class="home-faq__intro mb-4">
              Quick answers about publishing technical posts, joining threads, and browsing articles on Blogy.
            </p>
            <router-link to="/blogs" class="btn home-btn-secondary rounded-pill px-4 py-2 small fw-semibold">
              Explore Dev Feed
            </router-link>
          </div>

          <div class="col-12 col-lg-8">
            <div class="d-flex flex-column gap-3">
              <div
                v-for="(faq, index) in faqs"
                :key="index"
                class="home-faq-item rounded-4 overflow-hidden"
                :class="{ 'home-faq-item--open': activeFaq === index }"
              >
                <button
                  type="button"
                  class="home-faq-item__trigger w-100 text-start d-flex align-items-center justify-content-between gap-3"
                  :aria-expanded="activeFaq === index"
                  @click="toggleFaq(index)"
                >
                  <span class="fw-semibold">{{ faq.question }}</span>
                  <span class="home-faq-item__icon" aria-hidden="true">
                    {{ activeFaq === index ? "−" : "+" }}
                  </span>
                </button>

                <div v-if="activeFaq === index" class="home-faq-item__body">
                  {{ faq.answer }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Bottom CTA Banner (Logged Out Users) -->
    <section v-if="!isLoggedIn" class="home-cta pb-5">
      <div class="container">
        <div
          class="home-cta__card rounded-4 p-4 p-md-5 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4"
        >
          <div>
            <span class="home-kicker text-uppercase fw-bold small">Join Blogy</span>
            <h2 class="h3 fw-bold mt-1 mb-2 home-heading">Built something worth writing about?</h2>
            <p class="home-cta__text mb-0">
              Create a free account to share tutorials, architecture notes, and lessons learned with other web
              developers.
            </p>
          </div>

          <div class="d-flex flex-wrap gap-2 flex-shrink-0">
            <router-link to="/register" class="btn home-btn-primary rounded-pill px-4 py-2 fw-semibold">
              Create Free Account
            </router-link>
            <router-link to="/login" class="btn home-btn-secondary rounded-pill px-4 py-2 fw-semibold">
              Log In
            </router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
