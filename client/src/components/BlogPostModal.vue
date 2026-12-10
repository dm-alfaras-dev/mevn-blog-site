<script setup>
import { ref, watch, computed, nextTick, onBeforeUnmount } from "vue";

const props = defineProps({
  mode: {
    type: String,
    default: null, // 'add' | 'edit' | 'delete' | null
    validator: (val) => val === null || ["add", "edit", "delete"].includes(val),
  },
  initialData: {
    type: Object,
    default: () => ({ title: "", content: "" }),
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["close", "submit-add", "submit-edit", "confirm-delete"]);

const titleInputRef = ref(null);
const deleteCancelBtnRef = ref(null);
const localForm = ref({
  title: "",
  content: "",
});

const isOpen = computed(() => Boolean(props.mode));

const handleClose = () => {
  if (!props.loading) {
    emit("close");
  }
};

const handleKeydown = (e) => {
  if (e.key === "Escape" && isOpen.value && !props.loading) {
    handleClose();
  }
};

watch(
  () => [props.mode, props.initialData],
  async ([newMode, newData]) => {
    if (newMode === "add") {
      localForm.value = { title: "", content: "" };
    } else if (newMode === "edit") {
      localForm.value = {
        title: newData?.title ?? "",
        content: newData?.content ?? "",
      };
    }

    if (newMode) {
      window.addEventListener("keydown", handleKeydown);
      await nextTick();
      if (newMode === "add" || newMode === "edit") {
        titleInputRef.value?.focus();
      } else if (newMode === "delete") {
        deleteCancelBtnRef.value?.focus();
      }
    } else {
      window.removeEventListener("keydown", handleKeydown);
    }
  },
  { immediate: true, deep: true },
);

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeydown);
});

const draftStats = computed(() => {
  const text = localForm.value.content ?? "";
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return {
    chars: text.trim().length,
    readTime: `${mins} min read`,
  };
});

const modalConfig = computed(() => {
  if (props.mode === "add") {
    return {
      kicker: "New Dev Post",
      title: "Publish Article or Build Note",
      ariaLabel: "Add a Blog Post",
      submitText: "Publish Post",
      loadingText: "Publishing...",
      danger: false,
    };
  }
  if (props.mode === "edit") {
    return {
      kicker: "Edit Draft",
      title: "Update Dev Article",
      ariaLabel: "Edit Blog Post",
      submitText: "Save Changes",
      loadingText: "Saving...",
      danger: false,
    };
  }
  return {
    kicker: "Destructive Action",
    title: "Delete Dev Article",
    ariaLabel: "Delete Blog Post",
    submitText: "Delete Post",
    loadingText: "Deleting...",
    danger: true,
  };
});

const handleFormSubmit = () => {
  if (props.loading) return;
  const payload = {
    title: localForm.value.title.trim(),
    content: localForm.value.content.trim(),
  };

  if (props.mode === "add") {
    emit("submit-add", payload);
  } else if (props.mode === "edit") {
    emit("submit-edit", payload);
  }
};

const handleDeleteConfirm = () => {
  if (!props.loading) {
    emit("confirm-delete");
  }
};
</script>

<template>
  <div
    v-if="isOpen"
    class="blog-modal-backdrop"
    role="dialog"
    aria-modal="true"
    :aria-label="modalConfig.ariaLabel"
    @click.self="handleClose"
  >
    <div class="blog-modal" :class="{ 'blog-modal--danger': modalConfig.danger }">
      <div class="blog-modal__accent" aria-hidden="true"></div>

      <!-- Add / Edit Form -->
      <form v-if="mode === 'add' || mode === 'edit'" @submit.prevent="handleFormSubmit">
        <div class="blog-modal__head">
          <div>
            <span class="blog-modal__kicker"> <i class="bi bi-code-slash me-1"></i>{{ modalConfig.kicker }} </span>
            <h2 class="blog-modal__title">{{ modalConfig.title }}</h2>
          </div>
          <button type="button" class="blog-modal__close" aria-label="Close" :disabled="loading" @click="handleClose">
            ×
          </button>
        </div>

        <div class="blog-modal__body">
          <div class="blog-field">
            <label for="blogModalTitleInput" class="blog-label">Article Title</label>
            <input
              id="blogModalTitleInput"
              ref="titleInputRef"
              v-model="localForm.title"
              type="text"
              class="blog-input"
              required
              :disabled="loading"
              placeholder="e.g., Debugging Vue 3 Router Guards & API Interceptors"
            />
          </div>

          <div class="blog-field">
            <div class="blog-label-row">
              <label for="blogModalContentInput" class="blog-label">Technical Notes &amp; Walkthrough</label>
              <span class="blog-meta-tag">~{{ draftStats.readTime }}</span>
            </div>
            <textarea
              id="blogModalContentInput"
              v-model="localForm.content"
              class="blog-textarea"
              rows="7"
              required
              :disabled="loading"
              placeholder="Write your architecture notes, setup steps, or debugging log..."
            ></textarea>
            <div class="blog-field-footer">
              <span>{{ draftStats.chars }} characters</span>
              <span>Markdown-friendly plain text</span>
            </div>
          </div>
        </div>

        <div class="blog-modal__foot">
          <button type="button" class="blog-btn blog-btn--secondary" :disabled="loading" @click="handleClose">
            Cancel
          </button>
          <button type="submit" class="blog-btn blog-btn--primary" :disabled="loading">
            {{ loading ? modalConfig.loadingText : modalConfig.submitText }}
          </button>
        </div>
      </form>

      <!-- Delete Confirmation -->
      <template v-else-if="mode === 'delete'">
        <div class="blog-modal__head">
          <div>
            <span class="blog-modal__kicker blog-modal__kicker--danger">
              <i class="bi bi-exclamation-triangle me-1"></i>{{ modalConfig.kicker }}
            </span>
            <h2 class="blog-modal__title">{{ modalConfig.title }}</h2>
          </div>
          <button type="button" class="blog-modal__close" aria-label="Close" :disabled="loading" @click="handleClose">
            ×
          </button>
        </div>

        <div class="blog-modal__body">
          <div class="blog-delete-callout">
            <p class="blog-delete-lead">Delete this dev article permanently?</p>
            <p class="blog-delete-sub">
              “<strong>{{ initialData?.title }}</strong
              >” and its discussion thread will be removed and cannot be recovered.
            </p>
          </div>
        </div>

        <div class="blog-modal__foot">
          <button
            ref="deleteCancelBtnRef"
            type="button"
            class="blog-btn blog-btn--secondary"
            :disabled="loading"
            @click="handleClose"
          >
            Cancel
          </button>
          <button type="button" class="blog-btn blog-btn--danger" :disabled="loading" @click="handleDeleteConfirm">
            {{ loading ? modalConfig.loadingText : modalConfig.submitText }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
