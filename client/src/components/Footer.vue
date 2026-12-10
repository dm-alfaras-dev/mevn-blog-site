<script setup>
import { computed } from "vue";
import { useGlobalStore } from "../stores/global.js";

const { user } = useGlobalStore();
const isLoggedIn = computed(() => !!user.token);
const currentYear = new Date().getFullYear();
</script>

<template>
  <footer class="footer-shell mt-auto pt-5 pb-4">
    <div class="container">
      <div class="row gy-4 justify-content-between">
        <!-- Brand & Tagline -->
        <div class="col-12 col-lg-4">
          <router-link
            to="/"
            class="footer-brand d-inline-flex align-items-center gap-2 fw-bold fs-3 text-decoration-none mb-2"
          >
            <i class="bi bi-journal-richtext footer-brand-icon"></i>
            <span>Blogy</span>
          </router-link>
          <p class="footer-description mb-3">
            A web development blog for frontend and backend guides, architecture notes, debugging tips, and build logs.
            Read, write, and share what you build.
          </p>
        </div>

        <!-- Explore Links -->
        <div class="col-6 col-md-4 col-lg-2">
          <h6 class="footer-heading text-uppercase fw-bold mb-3">Explore</h6>
          <ul class="list-unstyled d-flex flex-column gap-2 mb-0">
            <li>
              <router-link to="/" class="footer-link d-inline-flex align-items-center gap-2">
                <i class="bi bi-house-door"></i>
                <span>Home</span>
              </router-link>
            </li>
            <li>
              <router-link to="/blogs" class="footer-link d-inline-flex align-items-center gap-2">
                <i :class="isLoggedIn && user.isAdmin ? 'bi bi-sliders' : 'bi bi-journal-text'"></i>
                <span>{{ isLoggedIn && user.isAdmin ? "Manage Blogs" : "Blogs" }}</span>
              </router-link>
            </li>
            <li>
              <router-link to="/about" class="footer-link d-inline-flex align-items-center gap-2">
                <i class="bi bi-info-circle"></i>
                <span>About</span>
              </router-link>
            </li>
          </ul>
        </div>

        <!-- Account Links -->
        <div class="col-6 col-md-4 col-lg-2">
          <h6 class="footer-heading text-uppercase fw-bold mb-3">Account</h6>
          <ul class="list-unstyled d-flex flex-column gap-2 mb-0">
            <template v-if="!isLoggedIn">
              <li>
                <router-link to="/login" class="footer-link d-inline-flex align-items-center gap-2">
                  <i class="bi bi-box-arrow-in-right"></i>
                  <span>Login</span>
                </router-link>
              </li>
              <li>
                <router-link to="/register" class="footer-link d-inline-flex align-items-center gap-2">
                  <i class="bi bi-person-plus"></i>
                  <span>Register</span>
                </router-link>
              </li>
            </template>
            <template v-else>
              <li>
                <router-link to="/blogs" class="footer-link d-inline-flex align-items-center gap-2">
                  <i class="bi bi-collection"></i>
                  <span>Browse Posts</span>
                </router-link>
              </li>
              <li v-if="user.isAdmin">
                <router-link to="/blogs" class="footer-link d-inline-flex align-items-center gap-2">
                  <i class="bi bi-shield-lock"></i>
                  <span>Admin Panel</span>
                </router-link>
              </li>
            </template>
          </ul>
        </div>

        <!-- Quick Search / CTA -->
        <div class="col-12 col-md-4 col-lg-3">
          <h6 class="footer-heading text-uppercase fw-bold mb-3">Start Reading</h6>
          <p class="footer-description small mb-3">
            Looking for code walkthroughs or dev notes? Explore the latest web dev articles or create an account to
            post.
          </p>
          <router-link
            :to="isLoggedIn ? '/blogs' : '/register'"
            class="btn footer-cta-btn rounded-pill px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2"
          >
            <i :class="isLoggedIn ? 'bi bi-compass' : 'bi bi-person-plus'"></i>
            <span>{{ isLoggedIn ? "Explore Blogs" : "Join Blogy" }}</span>
          </router-link>
        </div>
      </div>

      <hr class="footer-divider my-4" />

      <!-- Bottom Copyright Bar -->
      <div class="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
        <p class="footer-copyright mb-0">&copy; {{ currentYear }} Blogy. All rights reserved.</p>
        <div class="d-flex align-items-center gap-3">
          <router-link to="/about" class="footer-bottom-link d-inline-flex align-items-center gap-1">
            <i class="bi bi-info-circle"></i>
            <span>About</span>
          </router-link>
          <router-link to="/blogs" class="footer-bottom-link d-inline-flex align-items-center gap-1">
            <i class="bi bi-journal-text"></i>
            <span>Articles</span>
          </router-link>
        </div>
      </div>
    </div>
  </footer>
</template>
