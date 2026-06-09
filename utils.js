// ===== 全局配置 =====
const SERVER_URL = 'http://localhost:5000';

// ===== 数据存储（替代小程序的 globalData）=====
const STORAGE_KEY = 'ootd_image_data';

function defaultImageData() {
  return {
    originalPath: '',
    session_id: '',
    colors: [],
    mask_base64: '',
    result: ''
  };
}

function loadImageData() {
  try {
    return Object.assign(defaultImageData(), JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}'));
  } catch (e) {
    return defaultImageData();
  }
}

const AppData = {
  imageData: loadImageData()
};

function persistAppData() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(AppData.imageData));
  } catch (e) {
    console.warn('状态保存失败', e);
  }
}

// ===== Toast 提示 =====
function showToast(message, duration = 2000) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

// ===== 文件转 Base64 =====
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ===== 上传图片到服务器 =====
async function uploadImage(file) {
  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(`${SERVER_URL}/api/analyze`, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || '上传失败');
  }

  return await response.json();
}

// ===== 应用背景效果 =====
async function applyBackground(sessionId, type, colorIndex = 0, blurLevel = 20, colorValue = '') {
  const response = await fetch(`${SERVER_URL}/api/apply`, {
    method: 'POST',
    headers: { 'Content-type': 'application/json' },
    body: JSON.stringify({
      session_id: sessionId,
      type,
      colorIndex,
      blurLevel,
      colorValue
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || '处理失败');
  }

  return await response.json();
}

// ===== 更新遮罩 =====
async function updateMask(sessionId, maskBlob) {
  const formData = new FormData();
  formData.append('session_id', sessionId);
  formData.append('mask', maskBlob, 'mask.png');

  const response = await fetch(`${SERVER_URL}/api/update_mask`, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || '更新失败');
  }

  return await response.json();
}

// ===== Canvas 导出为 Blob =====
function canvasToBlob(canvas, type = 'image/png') {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, type);
  });
}

// ===== 下载图片 =====
function downloadImage(dataUrl, filename = 'result.png') {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ===== RGB 转 Hex =====
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

// ===== 页面导航 =====
function navigateTo(page) {
  persistAppData();
  window.location.href = page;
}

// ===== 显示/隐藏加载 =====
function showLoading(container, text = '处理中...') {
  const loading = document.createElement('div');
  loading.className = 'loading';
  loading.innerHTML = `
    <div class="spinner"></div>
    <span class="loading-text">${text}</span>
  `;
  loading.id = 'loading-indicator';
  container.appendChild(loading);
  return loading;
}

function hideLoading() {
  const loading = document.getElementById('loading-indicator');
  if (loading) loading.remove();
}
