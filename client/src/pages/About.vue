<script setup>
import { computed } from "vue";
import { useGlobalStore } from "../stores/global.js";

const { user } = useGlobalStore();
const isLoggedIn = computed(() => Boolean(user?.token || user?.id));

const pillars = [
  {
    number: "01",
    icon: "bi-code-slash",
    title: "Clear Technical Walkthroughs",
    description:
      "Structured with clean hierarchy and focused prose so frontend, backend, and full-stack guides are easy to follow from start to finish.",
  },
  {
    number: "02",
    icon: "bi-git",
    title: "Hands-On Build Logs",
    description:
      "From API and database design notes to real debugging takeaways, Blogy highlights practical lessons from building web apps.",
  },
  {
    number: "03",
    icon: "bi-chat-square-code",
    title: "Developer Discussions",
    description:
      "Developers can share implementation tips and ask questions in post threads while authors and admins keep discussions helpful and focused.",
  },
];

const stackItems = [
  {
    icon: "bi-window-sidebar",
    name: "Vue 3 & Pinia",
    role: "Reactive UI, state & client routing",
  },
  {
    icon: "bi-hdd-network",
    name: "Express & Node.js",
    role: "RESTful API & JWT authentication",
  },
  {
    icon: "bi-database",
    name: "MongoDB Atlas",
    role: "Persistent posts, users & comments",
  },
  {
    icon: "bi-layout-wtf",
    name: "Bootstrap 5 & Notyf",
    role: "Responsive grid & instant feedback",
  },
];
</script>

<template>
  <div class="about-page">
    <!-- Editorial Split Hero -->
    <section class="about-hero py-5">
      <div class="container py-lg-4">
        <div class="row align-items-center gy-4">
          <div class="col-12 col-lg-7">
            <div class="about-eyebrow mb-3">
              <span class="about-eyebrow__dot"></span>
              <span>About Blogy</span>
            </div>

            <h1 class="about-title display-4 fw-bold mb-3">
              A focused web development blog for practical guides and build notes.
            </h1>

            <p class="about-lead lead mb-4">
              <strong>Blogy</strong> is a full-stack web dev blog built for developers who want clear technical articles
              without clutter and a straightforward flow for publishing posts.
            </p>

            <div class="d-flex flex-wrap align-items-center gap-3">
              <router-link to="/blogs" class="btn about-btn-primary rounded-pill px-4 py-2 fw-semibold">
                Browse Dev Articles <i class="bi bi-arrow-right ms-1"></i>
              </router-link>
              <router-link to="/" class="btn about-btn-outline rounded-pill px-4 py-2 fw-semibold">
                Back to Home
              </router-link>
            </div>
          </div>

          <!-- Editorial Note Card -->
          <div class="col-12 col-lg-5">
            <aside class="about-note-card rounded-4 overflow-hidden">
              <div class="about-note-card__bar"></div>
              <div class="p-4 p-md-5">
                <span class="about-note-card__tag mb-3 d-inline-block">
                  <i class="bi bi-terminal me-1"></i>Developer Philosophy
                </span>
                <blockquote class="about-quote mb-4">
                  “Good dev writing doesn’t need feed noise—just clear explanations, working mental models, and space
                  for technical replies.”
                </blockquote>
                <div class="about-note-card__meta pt-3 d-flex align-items-center justify-content-between small">
                  <span>Open Access</span>
                  <span>•</span>
                  <span>Zero Paywalls</span>
                  <span>•</span>
                  <span>Dev Driven</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>

    <!-- Guiding Principles -->
    <section class="about-pillars py-5">
      <div class="container">
        <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-2 mb-4">
          <div>
            <span class="about-kicker text-uppercase fw-bold small">What Guides Us</span>
            <h2 class="about-heading h2 fw-bold mt-1 mb-0">Built Around Three Dev Principles</h2>
          </div>
          <p class="about-subtext small mb-0">Every feature prioritizes clarity, speed, and readability.</p>
        </div>

        <div class="row g-4">
          <div v-for="pillar in pillars" :key="pillar.title" class="col-12 col-md-4">
            <article class="about-pillar-card rounded-4 p-4 h-100 d-flex flex-column">
              <div class="d-flex align-items-center justify-content-between mb-4">
                <div class="about-icon-box rounded-3">
                  <i :class="`bi ${pillar.icon} fs-5`"></i>
                </div>
                <span class="about-pillar-num">{{ pillar.number }}</span>
              </div>

              <h3 class="about-heading h5 fw-bold mb-2">{{ pillar.title }}</h3>
              <p class="about-text mb-0 flex-grow-1">{{ pillar.description }}</p>
            </article>
          </div>
        </div>
      </div>
    </section>

    <!-- Mission & Architecture -->
    <section class="about-story py-5">
      <div class="container">
        <div class="row g-4 align-items-stretch">
          <!-- Mission -->
          <div class="col-12 col-lg-6">
            <div class="about-card rounded-4 p-4 p-md-5 h-100 d-flex flex-column justify-content-between">
              <div>
                <span class="about-kicker text-uppercase fw-bold small">Our Mission</span>
                <h2 class="about-heading h3 fw-bold mt-1 mb-3">Why Blogy Exists</h2>
                <p class="about-text mb-3">
                  Technical articles are often buried under distractions and paywalls. Blogy keeps things clean:
                  readable layouts, instant keyword search across titles, content, and authors, and direct access to
                  full posts and discussions.
                </p>
                <p class="about-text mb-0">
                  Whether you are reading web development guides, documenting project builds, or maintaining your own
                  posts, everything stays fast and easy to navigate.
                </p>
              </div>

              <div class="about-mission-highlights pt-4 mt-4 d-flex flex-wrap gap-3">
                <span class="about-chip"> <i class="bi bi-search me-1"></i>Instant Search </span>
                <span class="about-chip"> <i class="bi bi-pencil me-1"></i>Author Controls </span>
                <span class="about-chip"> <i class="bi bi-chat-left-text me-1"></i>Dev Threads </span>
              </div>
            </div>
          </div>

          <!-- Architecture & Stack -->
          <div class="col-12 col-lg-6">
            <div class="about-card rounded-4 p-4 p-md-5 h-100 d-flex flex-column justify-content-between">
              <div>
                <span class="about-kicker text-uppercase fw-bold small">Under The Hood</span>
                <h2 class="about-heading h3 fw-bold mt-1 mb-3">How It Is Built</h2>

                <div class="row g-3 mb-4">
                  <div v-for="item in stackItems" :key="item.name" class="col-12 col-sm-6">
                    <div class="about-stack-tile rounded-3 p-3 h-100">
                      <div class="about-stack-tile__icon mb-2">
                        <i :class="`bi ${item.icon}`"></i>
                      </div>
                      <div class="fw-bold small about-stack-name mb-1">{{ item.name }}</div>
                      <div class="about-stack-role">{{ item.role }}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="about-security-note rounded-3 p-3 d-flex align-items-center gap-2 small">
                <i class="bi bi-shield-check about-security-note__icon fs-5"></i>
                <span>Authenticated sessions use JSON Web Tokens with author and admin role controls.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Bottom Call To Action -->
    <section class="about-cta pb-5">
      <div class="container">
        <div
          class="about-cta__card rounded-4 p-4 p-md-5 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4"
        >
          <div>
            <span class="about-kicker text-uppercase fw-bold small">Get Started</span>
            <h2 class="about-heading h3 fw-bold mt-1 mb-2">
              {{ isLoggedIn ? "Ready to dive back into dev articles?" : "Join the Blogy dev community" }}
            </h2>
            <p class="about-cta__text mb-0">
              {{
                isLoggedIn
                  ? "Browse the latest web development posts or publish a new article from the feed."
                  : "Create a free account to publish web dev guides, build logs, and comments."
              }}
            </p>
          </div>

          <div class="d-flex flex-wrap gap-2 flex-shrink-0">
            <router-link to="/blogs" class="btn about-btn-primary rounded-pill px-4 py-2 fw-semibold">
              Explore Blogs
            </router-link>
            <router-link
              v-if="!isLoggedIn"
              to="/register"
              class="btn about-btn-outline rounded-pill px-4 py-2 fw-semibold"
            >
              Create Account
            </router-link>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
