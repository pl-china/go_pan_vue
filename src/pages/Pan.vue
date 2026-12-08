<template>
  <q-page class="q-pa-md">
    <q-card flat bordered>
      <q-card-section class="row items-center no-wrap q-py-xs">
        <q-breadcrumbs class="breadcrumbs-scroll col">
          <q-breadcrumbs-el :label="t('pages.pan.root')" icon="home" class="cursor-pointer home-breadcrumb"
            @click="navigateToCrumb(0)" />
          <q-breadcrumbs-el v-for="(folder, index) in currentPath" :key="folder.fid" :label="folder.name"
            class="cursor-pointer" @click="navigateToCrumb(index + 1)" />
        </q-breadcrumbs>
        <q-btn round dense flat icon="add" class="q-ml-sm" :aria-label="t('pages.pan.add')" @click="openAddDialog" />
      </q-card-section>

      <q-separator />

      <q-banner v-if="errorMessage" dense class="bg-negative text-white">
        {{ errorMessage }}
        <template #action>
          <q-btn flat color="white" :label="t('pages.pan.retry')" :disable="loading" @click="retryLoad" />
        </template>
      </q-banner>

      <div class="file-list-scroll">
        <div class="file-grid file-list-header text-grey-7">
          <span>{{ t("pages.pan.name") }}</span>
          <span>{{ t("pages.pan.type") }}</span>
          <span>{{ t("pages.pan.size") }}</span>
          <span>{{ t("pages.pan.createdTime") }}</span>
          <span>{{ t("pages.pan.updatedTime") }}</span>
        </div>

        <q-virtual-scroll :items="files" :virtual-scroll-item-size="80" class="file-list"
          @virtual-scroll="onVirtualScroll" v-slot="{ item }">
          <q-item :key="item.fid" :clickable="item.file_type === 1" class="file-entry-row" @click="openEntry(item)">
            <q-item-section avatar>
              <q-icon color="primary" :name="item.file_type === 1 ? 'folder' : 'insert_drive_file'" size="22px" />
            </q-item-section>
            <q-item-section class="file-row-content">
              <div class="file-grid">
                <span v-overflow-scroll class="filename-scroll" :title="item.name">
                  <span>{{ item.name }}</span>
                </span>
                <span>{{
                  item.file_type === 1
                    ? t("pages.pan.folder")
                    : t("pages.pan.file")
                }}</span>
                <span>{{ formatFileSize(item.size_bytes) }}</span>
                <span>{{ formatDate(item.created_time) }}</span>
                <span>{{ formatDate(item.updated_time) }}</span>
              </div>
              <div v-if="item.file_type !== 1" class="row justify-end q-gutter-xs file-actions">
                <q-btn flat dense no-caps color="primary" size="sm" icon="school" :label="t('pages.pan.school')"
                  @click.stop="addToKnowledge(item.fid)" />
                <q-btn flat dense no-caps color="primary" size="sm" icon="download" :label="t('pages.pan.download')"
                  @click.stop="onDownload(item.fid)" />
                <q-btn flat dense no-caps color="primary" size="sm" icon="delete" :label="t('pages.pan.delete')"
                  @click.stop="onDelete(item.fid)" />
                <q-btn flat dense no-caps color="primary" size="sm" icon="share" :label="t('pages.pan.share')"
                  @click.stop="onShare(item.fid)" />
              </div>
            </q-item-section>
          </q-item>
        </q-virtual-scroll>

        <div v-if="loading && files.length === 0" class="q-pa-md text-center">
          <q-spinner color="primary" size="28px" />
        </div>
        <div v-else-if="loading" class="q-pa-md text-center">
          <q-spinner color="primary" size="24px" />
        </div>
        <div v-else-if="files.length === 0 && !errorMessage" class="q-pa-md text-center text-grey-7">
          {{ t("pages.pan.empty") }}
        </div>
      </div>
    </q-card>

    <CommonDialog v-model="addDialogOpen">
      <template #head>{{ t("pages.pan.addDialogTitle") }}</template>
      <template #content>
        <q-tabs v-model="addTab" align="left" active-color="primary" indicator-color="primary" :disable="isUploading">
          <q-tab name="file" :label="t('pages.pan.fileTab')" />
          <q-tab name="url" :label="t('pages.pan.urlTab')" />
        </q-tabs>

        <q-separator />

        <q-tab-panels v-model="addTab" animated>
          <q-tab-panel name="file">
            <q-form @submit="onConfirmFileUpload">
              <q-file v-model="selectedFile" outlined clearable lazy-rules :disable="isUploading"
                :rules="[fileRequiredRule]" :label="t('pages.pan.chooseFile')">
                <template v-slot:prepend>
                  <q-icon name="file_upload" />
                </template>
              </q-file>
              <q-linear-progress v-if="isUploading" :value="uploadProgress / 100" stripe rounded size="22px"
                color="primary" track-color="grey-3" class="q-mt-md">
                <div class="absolute-full flex flex-center text-caption">
                  <q-badge color="white" text-color="primary" :label="uploadProgress.toFixed(1) + '%'" />

                  <!-- {{ uploadProgress.toFixed(1) }}% -->
                </div>
              </q-linear-progress>
              <div class="row justify-end q-gutter-sm q-mt-md">
                <q-btn type="button" flat :label="t('pages.pan.cancel')" @click="cancelAddDialog" />
                <q-btn type="submit" color="primary" :disable="isUploading" :label="t('pages.pan.confirm')" />
              </div>
            </q-form>
          </q-tab-panel>

          <q-tab-panel name="url">
            <q-input v-model="websiteUrl" outlined type="url" :label="t('pages.pan.urlLabel')" />
            <div class="row justify-end q-gutter-sm q-mt-md">
              <q-btn flat :label="t('pages.pan.cancel')" @click="cancelAddDialog" />
              <q-btn color="primary" :label="t('pages.pan.confirm')" @click="onSaveUrl" />
            </div>
          </q-tab-panel>
        </q-tab-panels>
      </template>
    </CommonDialog>

    <CommonDialog v-model="uploadErrorDialogOpen">
      <template #head>{{ t("pages.pan.uploadErrorTitle") }}</template>
      <template #content>
        <q-card-section>{{ uploadErrorMessage }}</q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup color="primary" :label="t('pages.pan.ok')" />
        </q-card-actions>
      </template>
    </CommonDialog>

    <CommonDialog v-model="uploadSuccessDialogOpen">
      <template #head>{{ t("pages.pan.uploadSuccessTitle") }}</template>
      <template #content>
        <q-card-section>{{ t("pages.pan.uploadSuccess") }}</q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup color="primary" :label="t('pages.pan.ok')" />
        </q-card-actions>
      </template>
    </CommonDialog>

    <CommonDialog v-model="downloadProgressDialogOpen">
      <template #head>{{ t("pages.pan.downloadingTitle") }}</template>
      <template #content>
        <q-card-section>
          <div class="ellipsis q-mb-sm">{{ downloadingFilename }}</div>
          <q-linear-progress :value="downloadProgress / 100" stripe rounded size="22px" track-color="grey-3">
            <div class="absolute-full flex flex-center text-caption">
              <q-badge color="white" text-color="primary" :label="downloadProgress.toFixed(1) + '%'" />
              <!-- {{ downloadProgress.toFixed(1) }}% -->
            </div>
          </q-linear-progress>
        </q-card-section>
      </template>
    </CommonDialog>

    <CommonDialog v-model="downloadErrorDialogOpen">
      <template #head>{{ t("pages.pan.downloadErrorTitle") }}</template>
      <template #content>
        <q-card-section>{{ downloadErrorMessage }}</q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup color="primary" :label="t('pages.pan.ok')" />
        </q-card-actions>
      </template>
    </CommonDialog>
  </q-page>
</template>

<script setup lang="ts">
import { isAxiosError } from "axios";
import { onMounted, ref, watch, type ObjectDirective } from "vue";
import { useLanguange } from "@/stores/language";
import { gopanApi } from "@/api/gopanApi";
import CommonDialog from "@/components/common/CommonDialog.vue";
interface FileEntry {
  fid: string;
  file_type: number;
  name: string;
  size_bytes: number;
  created_time: number;
  updated_time: number;
}

interface GetMyFilesResponse {
  code: number;
  msg: string;
  data: {
    files: FileEntry[];
    has_more: boolean;
  };
}

interface FileListResponse {
  code: number;
  msg: string;
  data: GetMyFilesResponse["data"] | null;
}

interface BeforeUploadResponse {
  code: number;
  msg: string;
  data: { upload_id: string } | null;
}

interface ChunkUploadResponse {
  code: number;
  msg: string;
}

type Sha512WorkerResponse =
  | { type: "success"; fileHash: string; chunkCount: number }
  | { type: "error"; message: string };

const { t } = useLanguange().getAppI18n();
const pageSize = 20;
const uploadChunkSize = 2 * 1024 * 1024;
const files = ref<FileEntry[]>([]);
const currentPath = ref<FileEntry[]>([]);
const currentPage = ref(1);
const hasMore = ref(false);
const loading = ref(false);
const errorMessage = ref("");
const addDialogOpen = ref(false);
const addTab = ref("file");
const selectedFile = ref<File | null>(null);
const websiteUrl = ref("");
const isUploading = ref(false);
const uploadErrorDialogOpen = ref(false);
const uploadErrorMessage = ref("");
const uploadSuccessDialogOpen = ref(false);
const downloadErrorDialogOpen = ref(false);
const downloadErrorMessage = ref("");
const downloadProgressDialogOpen = ref(false);
const downloadProgress = ref(0);
const downloadingFilename = ref("");
const uploadedChunkCount = ref(0);
const uploadProgress = ref(0);
let requestId = 0;
let activeHashWorker: Worker | null = null;
let activeUploadController: AbortController | null = null;
const overflowObservers = new WeakMap<HTMLElement, ResizeObserver>();
const fileRequiredRule = (file: File | null) =>
  file !== null || t("pages.pan.selectFileFirst");

const vOverflowScroll: ObjectDirective<HTMLElement> = {
  mounted(element) {
    const updateOverflow = () => {
      const distance = element.scrollWidth - element.clientWidth;
      if (distance <= 0) {
        element.classList.remove("filename-scroll--overflowing");
        element.style.removeProperty("--filename-scroll-end");
        return;
      }

      element.classList.add("filename-scroll--overflowing");
      element.style.setProperty("--filename-scroll-end", `${-distance}px`);
    };
    const observer = new ResizeObserver(updateOverflow);

    overflowObservers.set(element, observer);
    observer.observe(element);
    updateOverflow();
  },
  unmounted(element) {
    overflowObservers.get(element)?.disconnect();
    overflowObservers.delete(element);
  }
};

async function loadFiles(page = 1, parentId?: string, append = false) {
  const currentRequestId = ++requestId;
  loading.value = true;
  errorMessage.value = "";
  if (!append) {
    files.value = [];
  }

  try {
    const response = await gopanApi.get<FileListResponse>(
      "/go-pan/v1/getmyfiles",
      {
        params: {
          page,
          limit: pageSize,
          ...(parentId === undefined ? {} : { parent_id: parentId })
        }
      }
    );
    const result = response.data;

    if (result.code !== 0 || result.data == null) {
      throw new Error(result.msg || t("pages.pan.loadError"));
    }

    if (currentRequestId === requestId) {
      files.value = append
        ? [...files.value, ...result.data.files]
        : result.data.files;
      hasMore.value = result.data.has_more;
      currentPage.value = page;
    }
  } catch (error) {
    if (currentRequestId === requestId) {
      errorMessage.value =
        error instanceof Error ? error.message : t("pages.pan.loadError");
    }
  } finally {
    if (currentRequestId === requestId) {
      loading.value = false;
    }
  }
}

function openFolder(folder: FileEntry) {
  currentPath.value = [...currentPath.value, folder];
  currentPage.value = 1;
  hasMore.value = false;
  void loadFiles(1, folder.fid);
}

function openEntry(entry: FileEntry) {
  if (entry.file_type === 1) {
    openFolder(entry);
  }
}
function addToKnowledge(fid: string) { }

function getDownloadFilename(
  contentDisposition: string | undefined,
  fallbackFilename: string
): string {
  const encodedFilename = /filename\*=UTF-8''([^;]+)/i.exec(
    contentDisposition ?? ""
  )?.[1];
  if (!encodedFilename) return fallbackFilename;

  try {
    return decodeURIComponent(encodedFilename) || fallbackFilename;
  } catch {
    return fallbackFilename;
  }
}

async function getDownloadErrorMessage(error: unknown): Promise<string> {
  if (isAxiosError<Blob>(error) && error.response?.status === 404) {
    const body = JSON.parse(await error.response.data.text()) as {
      code: number;
      msg?: string;
    };
    return `${body.msg || t("pages.pan.downloadError")} (${body.code})`;
  }

  return error instanceof Error && error.message.length > 0
    ? error.message
    : t("pages.pan.downloadError");
}

async function onDownload(fid: string) {
  const entry = files.value.find(file => file.fid === fid);
  downloadingFilename.value = entry?.name ?? `download-${fid}`;
  downloadProgress.value = 0;
  downloadProgressDialogOpen.value = true;

  try {
    const response = await gopanApi.get<Blob>(`/go-pan/v1/download/${fid}`, {
      responseType: "blob",
      onDownloadProgress: event => {
        if (event.total) {
          downloadProgress.value =
            Math.round((event.loaded / event.total) * 1000) / 10;
        }
      }
    });
    downloadProgress.value = 100;
    const contentDisposition = response.headers["content-disposition"];
    const filename = getDownloadFilename(
      typeof contentDisposition === "string" ? contentDisposition : undefined,
      downloadingFilename.value
    );
    const downloadUrl = URL.createObjectURL(response.data);
    const link = document.createElement("a");

    try {
      link.href = downloadUrl;
      link.download = filename;
      link.style.display = "none";
      document.body.append(link);
      link.click();
    } finally {
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    }
  } catch (error) {
    downloadErrorMessage.value = await getDownloadErrorMessage(error);
    downloadErrorDialogOpen.value = true;
  } finally {
    downloadProgressDialogOpen.value = false;
  }
}
function onDelete(fid: string) { }

function onShare(fid: string) { }

function navigateToCrumb(depth: number) {
  currentPath.value = currentPath.value.slice(0, depth);
  currentPage.value = 1;
  hasMore.value = false;
  void loadFiles(1, currentPath.value.at(-1)?.fid);
}

function clearAddDialogContent() {
  activeUploadController?.abort();
  activeUploadController = null;
  activeHashWorker?.terminate();
  activeHashWorker = null;
  selectedFile.value = null;
  websiteUrl.value = "";
  uploadedChunkCount.value = 0;
  uploadProgress.value = 0;
  isUploading.value = false;
  addTab.value = "file";
}

function refreshAfterUpload(folderId: string) {
  currentPage.value = 1;
  hasMore.value = false;
  void loadFiles(1, folderId || undefined);
}

watch(addDialogOpen, isOpen => {
  if (!isOpen) {
    clearAddDialogContent();
  }
});

function openAddDialog() {
  clearAddDialogContent();
  uploadErrorMessage.value = "";
  addTab.value = "file";
  addDialogOpen.value = true;
}

function cancelAddDialog() {
  addDialogOpen.value = false;
}

function calculateFileHash(
  file: File,
  chunkSize: number,
  signal: AbortSignal
): Promise<Extract<Sha512WorkerResponse, { type: "success" }>> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Upload cancelled", "AbortError"));
      return;
    }

    const worker = new Worker(
      new URL("../workers/Sha512Worker.ts", import.meta.url),
      { type: "module" }
    );
    activeHashWorker = worker;

    const cleanup = () => {
      worker.terminate();
      if (activeHashWorker === worker) {
        activeHashWorker = null;
      }
      signal.removeEventListener("abort", onAbort);
    };
    const onAbort = () => {
      cleanup();
      reject(new DOMException("Upload cancelled", "AbortError"));
    };

    signal.addEventListener("abort", onAbort, { once: true });
    worker.onmessage = (event: MessageEvent<Sha512WorkerResponse>) => {
      cleanup();
      if (event.data.type === "error") {
        reject(new Error(event.data.message));
      } else {
        resolve(event.data);
      }
    };
    worker.onerror = event => {
      event.preventDefault();
      cleanup();
      reject(new Error(event.message || t("pages.pan.uploadError")));
    };

    if (signal.aborted) {
      onAbort();
      return;
    }

    try {
      worker.postMessage({ file, chunkSize });
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}

function getUploadErrorMessage(error: unknown): string {
  if (isAxiosError<{ msg?: unknown }>(error)) {
    const responseMessage = error.response?.data?.msg;
    if (typeof responseMessage === "string" && responseMessage.length > 0) {
      return responseMessage;
    }
  }

  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }

  return t("pages.pan.uploadError");
}

async function onConfirmFileUpload() {
  if (isUploading.value) {
    return;
  }

  const file = selectedFile.value;
  if (file == null) {
    return;
  }

  const controller = new AbortController();
  const folderId = currentPath.value.at(-1)?.fid ?? "";
  activeUploadController = controller;
  isUploading.value = true;
  uploadProgress.value = 0;
  uploadedChunkCount.value = 0;

  try {
    const { fileHash, chunkCount } = await calculateFileHash(
      file,
      uploadChunkSize,
      controller.signal
    );
    const beforeResponse = await gopanApi.post<BeforeUploadResponse>(
      "/go-pan/v1/upload/before",
      {
        file_name: file.name,
        chunk_count: chunkCount,
        chunk_size: uploadChunkSize,
        file_hash: fileHash,
        folder_id: folderId,
        file_size: file.size
      },
      { signal: controller.signal }
    );

    //already uploaded
    if (beforeResponse.data.code === 3003) {
      addDialogOpen.value = false;
      refreshAfterUpload(folderId);
      uploadSuccessDialogOpen.value = true;
      return;
    }
    if (beforeResponse.data.code !== 0 || !beforeResponse.data.data) {
      throw new Error(beforeResponse.data.msg || t("pages.pan.uploadError"));
    }

    const uploadId = beforeResponse.data.data.upload_id;
    let nextChunkIndex = 0;

    const uploadNextChunks = async () => {
      while (nextChunkIndex < chunkCount) {
        if (controller.signal.aborted) {
          throw new DOMException("Upload cancelled", "AbortError");
        }

        const chunkIndex = nextChunkIndex;
        nextChunkIndex += 1;
        const start = chunkIndex * uploadChunkSize;
        const end = Math.min(start + uploadChunkSize, file.size);
        const chunk = file.slice(start, end);
        const formData = new FormData();
        formData.append("upload_id", uploadId);
        formData.append("file_name", file.name);
        formData.append("chunk_index", String(chunkIndex));
        formData.append("file", chunk, file.name);

        const uploadResponse = await gopanApi.post<ChunkUploadResponse>(
          "/go-pan/v1/upload",
          formData,
          { signal: controller.signal }
        );

        if (uploadResponse.data.code !== 0) {
          throw new Error(
            uploadResponse.data.msg || t("pages.pan.uploadError")
          );
        }

        uploadedChunkCount.value += 1;
        uploadProgress.value =
          Math.round((uploadedChunkCount.value / chunkCount) * 1000) / 10;
      }
    };

    await Promise.all([uploadNextChunks(), uploadNextChunks()]);

    activeUploadController = null;
    addDialogOpen.value = false;
    refreshAfterUpload(folderId);
    uploadSuccessDialogOpen.value = true;
  } catch (error) {
    if (controller.signal.aborted) {
      return;
    }

    controller.abort();
    clearAddDialogContent();
    uploadErrorMessage.value = getUploadErrorMessage(error);
    uploadErrorDialogOpen.value = true;
  } finally {
    if (activeUploadController === controller) {
      activeUploadController = null;
    }
    isUploading.value = false;
  }
}

function onSaveUrl() { }

function onVirtualScroll({ to }: { to: number }) {
  if (loading.value || !hasMore.value || files.value.length === 0) {
    return;
  }

  if (to >= files.value.length - 5) {
    void loadFiles(currentPage.value + 1, currentPath.value.at(-1)?.fid, true);
  }
}

function retryLoad() {
  const nextPage = files.value.length === 0 ? 1 : currentPage.value + 1;
  void loadFiles(
    nextPage,
    currentPath.value.at(-1)?.fid,
    files.value.length > 0
  );
}

function formatFileSize(sizeBytes: number): string {
  const units = ["B", "KB", "MB", "GB"];
  let size = sizeBytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  const roundedUp = Math.ceil(size * 10) / 10;
  const formattedSize = Number.isInteger(roundedUp)
    ? String(roundedUp)
    : roundedUp.toFixed(1);

  return `${formattedSize} ${units[unitIndex]}`;
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

onMounted(() => {
  void loadFiles();
});
</script>

<style scoped>
.file-list-header,
.file-grid {
  display: grid;
  grid-template-columns: minmax(200px, 3fr) minmax(70px, 0.8fr) minmax(90px,
      0.8fr) minmax(140px, 1.2fr) minmax(140px, 1.2fr);
  align-items: center;
  gap: 12px;
}

.file-list-scroll {
  max-width: 100%;
  overflow-x: auto;
}

.file-list-header,
.file-list {
  min-width: 920px;
}

.file-list-header {
  padding: 8px 16px 8px 72px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.12);
  font-size: 0.875rem;
  font-weight: 500;
}

.file-list {
  max-height: 65vh;
}

.file-entry-row {
  height: 72px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.12);
}

.file-row-content {
  min-width: 0;
  flex-direction: column;
  align-items: stretch;
}

.file-actions {
  height: 24px;
  min-height: 24px;
  margin-top: 2px;
  align-items: center;
}

.file-actions :deep(.q-btn) {
  min-height: 20px;
  padding: 0 6px;
}

.filename-scroll {
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}

.filename-scroll>span {
  display: inline-block;
}

.filename-scroll--overflowing>span {
  animation: filename-scroll 6s linear infinite alternate;
}

@keyframes filename-scroll {
  to {
    transform: translateX(var(--filename-scroll-end));
  }
}

@media (prefers-reduced-motion: reduce) {
  .filename-scroll--overflowing>span {
    animation: none;
  }
}

.breadcrumbs-scroll {
  min-width: 0;
  overflow-x: auto;
  white-space: nowrap;
}

.breadcrumbs-scroll :deep(.q-breadcrumbs__el) {
  white-space: nowrap;
}

.home-breadcrumb :deep(.q-icon) {
  color: var(--q-primary);
}
</style>
