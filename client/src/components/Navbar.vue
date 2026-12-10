<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useGlobalStore } from "../stores/global.js";

const router = useRouter();
const { user, getUserDetails } = useGlobalStore();
const isLoggedIn = computed(() => !!user.token);
const isAdminUser = computed(() => isLoggedIn.value && Boolean(user.isAdmin));

function handleLogout() {
  localStorage.removeItem("token");
  getUserDetails(null);
  router.push({ name: "Login" });
}
</script>

<template>
  <nav class="navbar navbar-expand-lg sticky-top navbar-shell shadow-sm py-3">
    <div class="container flex-wrap flex-lg-nowrap align-items-center">
      <!-- Mobile & Tablet Top Bar: Left Hamburger | Center Brand | Right Account Icon -->
      <div class="d-flex d-lg-none align-items-center justify-content-between w-100 navbar-mobile-bar">
        <button
          class="navbar-toggler border-0 shadow-none px-2"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNavAltMarkup"
          aria-controls="navbarNavAltMarkup"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <span
          v-if="isAdminUser"
          class="navbar-brand fw-bold fs-3 d-flex align-items-center gap-2 navbar-brand-text navbar-brand-mobile m-0"
        >
          <i class="bi bi-shield-lock navbar-brand-icon"></i>
          <span>Blogy Admin panel</span>
        </span>
        <router-link
          v-else
          to="/"
          class="navbar-brand fw-bold fs-3 d-flex align-items-center gap-2 navbar-brand-text navbar-brand-mobile m-0"
        >
          <i class="bi bi-journal-richtext navbar-brand-icon"></i>
          <span>Blogy</span>
        </router-link>

        <div v-if="isLoggedIn" class="nav-item dropdown navbar-mobile-account">
          <button
            class="btn navbar-btn-account-icon d-inline-flex align-items-center justify-content-center rounded-circle p-0"
            type="button"
            id="userMenuDropdownMobile"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            aria-label="Account menu"
          >
            <i class="bi bi-person-circle fs-4"></i>
          </button>

          <ul
            class="dropdown-menu dropdown-menu-end navbar-dropdown shadow-sm mt-2 p-2"
            aria-labelledby="userMenuDropdownMobile"
          >
            <li>
              <router-link to="/profile" class="dropdown-item navbar-dropdown-item rounded-2 py-2 fw-semibold">
                <i class="bi bi-person me-2"></i> Profile
              </router-link>
            </li>
            <li><hr class="dropdown-divider navbar-dropdown-divider my-1" /></li>
            <li>
              <button
                type="button"
                class="dropdown-item navbar-dropdown-item navbar-dropdown-logout rounded-2 py-2 fw-semibold"
                @click="handleLogout"
              >
                <i class="bi bi-box-arrow-right me-2"></i> Logout
              </button>
            </li>
          </ul>
        </div>
        <div v-else class="navbar-mobile-spacer"></div>
      </div>

      <!-- Desktop Brand -->
      <span
        v-if="isAdminUser"
        class="navbar-brand d-none d-lg-flex fw-bold fs-3 align-items-center gap-2 navbar-brand-text me-3"
      >
        <i class="bi bi-shield-lock navbar-brand-icon"></i>
        <span>Blogy Admin panel</span>
      </span>
      <router-link
        v-else
        to="/"
        class="navbar-brand d-none d-lg-flex fw-bold fs-3 align-items-center gap-2 navbar-brand-text me-3"
      >
        <i class="bi bi-journal-richtext navbar-brand-icon"></i>
        <span>Blogy</span>
      </router-link>

      <!-- Collapsible Nav Links & Auth Controls -->
      <div class="collapse navbar-collapse w-100 w-lg-auto" id="navbarNavAltMarkup">
        <!-- Main Nav Links -->
        <div class="navbar-nav mx-lg-auto align-items-lg-center gap-lg-2 mt-2 mt-lg-0">
          <router-link to="/" class="nav-link navbar-link fs-5" active-class="active">
            <i class="bi bi-house-door me-1"></i> Home
          </router-link>

          <!-- View / Manage Blogs & Comments -->
          <router-link to="/blogs" class="nav-link navbar-link fs-5" active-class="active">
            <i :class="isAdminUser ? 'bi bi-sliders me-1' : 'bi bi-journal-text me-1'"></i>
            {{ isAdminUser ? "Manage Blog and Comment" : "Blogs" }}
          </router-link>

          <router-link to="/about" class="nav-link navbar-link fs-5" active-class="active">
            <i class="bi bi-info-circle me-1"></i> About
          </router-link>
        </div>

        <!-- Desktop Right Side Auth / Account Controls -->
        <div class="d-flex align-items-center justify-content-lg-end gap-2 mt-3 mt-lg-0">
          <!-- Logged Out: Login & Register -->
          <template v-if="!isLoggedIn">
            <router-link
              to="/login"
              class="btn navbar-btn-outline px-4 py-2 rounded-pill fs-6 fw-semibold d-inline-flex align-items-center gap-1"
            >
              <i class="bi bi-box-arrow-in-right"></i>
              <span>Login</span>
            </router-link>
            <router-link
              to="/register"
              class="btn navbar-btn-brand px-4 py-2 rounded-pill fs-6 fw-semibold d-inline-flex align-items-center gap-1"
            >
              <i class="bi bi-person-plus"></i>
              <span>Register</span>
            </router-link>
          </template>

          <!-- Desktop Logged In: Icon-Only Account Dropdown -->
          <template v-else>
            <div class="nav-item dropdown d-none d-lg-block">
              <button
                class="btn navbar-btn-account-icon d-inline-flex align-items-center justify-content-center rounded-circle p-0"
                type="button"
                id="userMenuDropdownDesktop"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                aria-label="Account menu"
              >
                <i class="bi bi-person-circle fs-4"></i>
              </button>

              <ul
                class="dropdown-menu dropdown-menu-end navbar-dropdown shadow-sm mt-2 p-2"
                aria-labelledby="userMenuDropdownDesktop"
              >
                <li>
                  <router-link to="/profile" class="dropdown-item navbar-dropdown-item rounded-2 py-2 fw-semibold">
                    <i class="bi bi-person me-2"></i> Profile
                  </router-link>
                </li>
                <li><hr class="dropdown-divider navbar-dropdown-divider my-1" /></li>
                <li>
                  <button
                    type="button"
                    class="dropdown-item navbar-dropdown-item navbar-dropdown-logout rounded-2 py-2 fw-semibold"
                    @click="handleLogout"
                  >
                    <i class="bi bi-box-arrow-right me-2"></i> Logout
                  </button>
                </li>
              </ul>
            </div>
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>
