const appState = {
  uploadQueue: [
    { id: 1, name: 'Q3_Financial_Report.pdf', size: '28.5 MB', progress: 45, status: 'uploading', encrypted: true },
    { id: 2, name: 'Client_Database_Backup.sql', size: '142 MB', progress: 100, status: 'completed', encrypted: true }
  ],
  fileList: [
    { id: 1, name: 'Financial_Report.pdf', size: '2.4 MB', date: 'Oct 24, 2024', status: 'Encrypted', type: 'pdf' },
    { id: 2, name: 'Project_Architecture.docx', size: '1.8 MB', date: 'Oct 22, 2024', status: 'Encrypted', type: 'doc' },
    { id: 3, name: 'Server_Topology.png', size: '4.2 MB', date: 'Oct 20, 2024', status: 'Standard', type: 'image' }
  ],
  selectedAccess: 'private',
  selectedExpiration: '1h',
  currentPage: 'dashboard'
};

const authScreen = document.getElementById('auth-screen');
const appShell = document.getElementById('app-shell');
const loginForm = document.getElementById('login-form');
const demoLoginBtn = document.getElementById('demo-login');
const logoutBtn = document.getElementById('logout-btn');

function showAuthScreen() {
  appShell.classList.add('hidden');
  authScreen.classList.remove('hidden');
}

function showAppShell() {
  authScreen.classList.add('hidden');
  appShell.classList.remove('hidden');
  navigateTo('dashboard');
}

function handleLogin(email, password) {
  if (!email || !password) {
    showNotification('Please enter both email and password.', 'error');
    return;
  }

  localStorage.setItem('secureShareUser', email);
  showAppShell();
  showNotification('Login successful. Welcome back!', 'success');
}

if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value.trim();
    handleLogin(email, password);
  });
}

if (demoLoginBtn) {
  demoLoginBtn.addEventListener('click', () => {
    document.getElementById('login-email').value = 'analyst@company.com';
    document.getElementById('login-password').value = 'SecureShare@123';
    handleLogin('analyst@company.com', 'SecureShare@123');
  });
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('secureShareUser');
    showAuthScreen();
    document.getElementById('login-email').value = '';
    document.getElementById('login-password').value = '';
  });
}

function navigateTo(page) {
  document.querySelectorAll('main > section').forEach(sec => sec.classList.add('hidden'));
  const target = document.getElementById(page);
  if (target) target.classList.remove('hidden');
  appState.currentPage = page;

  document.querySelectorAll('.data-nav').forEach(link => {
    const isActive = link.dataset.page === page;
    link.classList.toggle('text-primary', isActive);
    link.classList.toggle('bg-primary-container/10', isActive);
    link.classList.toggle('border-l-2', isActive);
    link.classList.toggle('border-primary', isActive);
    link.classList.toggle('text-on-surface-variant', !isActive);
    link.classList.toggle('hover:bg-surface-container-high', !isActive);
  });
}

const dropZone = document.getElementById('upload-zone');

if (dropZone) {
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.add('upload-zone-drag');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
      dropZone.classList.remove('upload-zone-drag');
    }, false);
  });

  dropZone.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    handleFiles(files);
  });

  dropZone.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e) => handleFiles(e.target.files);
    input.click();
  });
}

function handleFiles(files) {
  for (let file of files) {
    const newFile = {
      id: Date.now() + Math.random(),
      name: file.name,
      size: formatFileSize(file.size),
      progress: Math.random() * 60 + 20,
      status: Math.random() > 0.5 ? 'uploading' : 'queued',
      encrypted: true
    };
    appState.uploadQueue.push(newFile);
  }
  renderUploadQueue();
  showNotification('Files added to upload queue', 'success');
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function renderUploadQueue() {
  const container = document.getElementById('upload-queue-list');
  if (!container) return;

  container.innerHTML = appState.uploadQueue.map(file => `
    <div class="flex items-center gap-md p-sm rounded-lg bg-surface-container-high mb-sm border border-outline-variant/10">
      <span class="material-symbols-outlined text-primary text-[32px]" style="font-variation-settings: 'FILL' 1;">insert_drive_file</span>
      <div class="flex-1 min-w-0">
        <div class="flex justify-between items-center mb-xs">
          <span class="font-body-sm text-body-sm text-on-surface truncate">${file.name}</span>
          <span class="font-mono-md text-mono-md text-on-surface-variant text-[12px]">${Math.min(file.progress, 100).toFixed(0)}%</span>
        </div>
        <div class="w-full bg-surface h-1.5 rounded-full overflow-hidden">
          <div class="bg-accent-violet h-full glow-violet" style="width: ${Math.min(file.progress, 100)}%;"></div>
        </div>
        <div class="flex justify-between items-center mt-xs">
          <span class="font-label-md text-label-md text-on-surface-variant text-[10px]">${file.size}</span>
          <span class="font-label-md text-label-md text-primary text-[10px]">${file.status === 'uploading' ? 'Encrypting...' : file.status === 'completed' ? 'Done' : 'Queued'}</span>
        </div>
      </div>
      <button class="text-on-surface-variant hover:text-error transition-colors p-unit" onclick="cancelUpload(${file.id})">
        <span class="material-symbols-outlined text-[20px]">cancel</span>
      </button>
    </div>
  `).join('');
}

function cancelUpload(fileId) {
  appState.uploadQueue = appState.uploadQueue.filter(f => f.id !== fileId);
  renderUploadQueue();
  showNotification('Upload cancelled', 'info');
}

function simulateUploadProgress() {
  setInterval(() => {
    appState.uploadQueue.forEach(file => {
      if (file.progress < 100) {
        file.progress += Math.random() * 15;
        if (file.progress >= 100) {
          file.progress = 100;
          file.status = 'completed';
        }
      }
    });
    renderUploadQueue();
  }, 1500);
}

function setAccessLevel(level) {
  appState.selectedAccess = level;
  document.querySelectorAll('input[name="access"]').forEach(radio => {
    const label = radio.closest('label');
    if (radio.checked) {
      label.classList.add('bg-surface-container-high', 'border-primary/30');
      label.classList.remove('hover:bg-surface-container-high', 'border-transparent');
    } else {
      label.classList.remove('bg-surface-container-high', 'border-primary/30');
      label.classList.add('hover:bg-surface-container-high', 'border-transparent');
    }
  });
  showNotification(`Access set to ${level === 'private' ? 'Private' : 'Shared (Internal)'}`, 'success');
}

function setExpiration(time) {
  appState.selectedExpiration = time;
  showNotification(`Expiration set to ${time === '1h' ? '1 Hour' : time === '24h' ? '24 Hours' : time}`, 'success');
}

function generateSecureLink() {
  const link = `https://secureshare.ent/v/${generateRandomId()}`;
  showNotification('Secure link generated and copied!', 'success');
  navigator.clipboard.writeText(link);
}

function generateRandomId() {
  return Math.random().toString(36).substring(2, 10);
}

function switchFileTab(tab, event) {
  document.querySelectorAll('.file-tab').forEach(t => {
    t.classList.remove('border-primary', 'text-primary', 'font-semibold');
    t.classList.add('border-transparent', 'text-on-surface-variant');
  });

  const clickedButton = event ? event.currentTarget : document.querySelector(`.file-tab:nth-of-type(${tab === 'my-files' ? 1 : 2})`);
  if (clickedButton) {
    clickedButton.classList.add('border-primary', 'text-primary', 'font-semibold');
    clickedButton.classList.remove('border-transparent', 'text-on-surface-variant');
  }
}

function renderFileList() {
  const container = document.querySelector('#files .flex-col.gap-xs');
  if (!container) {
    const filesSection = document.getElementById('files');
    if (filesSection) {
      const fileListDiv = document.createElement('div');
      fileListDiv.className = 'flex flex-col gap-xs';
      filesSection.appendChild(fileListDiv);
    }
    return;
  }

  container.innerHTML = appState.fileList.map(file => `
    <div class="grid grid-cols-1 md:grid-cols-12 gap-sm items-center p-md bg-white/[0.01] border border-white/[0.05] rounded-lg glow-hover">
      <div class="col-span-1 md:col-span-5 flex items-center gap-md">
        <div class="w-10 h-10 rounded bg-error-container/20 flex items-center justify-center flex-shrink-0">
          <span class="material-symbols-outlined text-error">${getFileIcon(file.type)}</span>
        </div>
        <div>
          <div class="font-body-md text-body-md text-on-surface truncate font-medium">${file.name}</div>
          <div class="font-body-sm text-body-sm text-on-surface-variant md:hidden">${file.size} • ${file.date}</div>
        </div>
      </div>
      <div class="hidden md:block col-span-2 font-mono-md text-mono-md text-on-surface-variant">${file.size}</div>
      <div class="hidden md:block col-span-2 font-body-sm text-body-sm text-on-surface-variant">${file.date}</div>
      <div class="col-span-1 flex items-center justify-end gap-xs">
        <button class="p-xs text-on-surface-variant hover:text-primary transition-colors" onclick="downloadFile(${file.id})" title="Download">
          <span class="material-symbols-outlined text-[20px]">download</span>
        </button>
        <button class="p-xs text-on-surface-variant hover:text-primary transition-colors" onclick="shareFile(${file.id})" title="Share">
          <span class="material-symbols-outlined text-[20px]">link</span>
        </button>
        <button class="p-xs text-on-surface-variant hover:text-error transition-colors" onclick="deleteFile(${file.id})" title="Delete">
          <span class="material-symbols-outlined text-[20px]">delete</span>
        </button>
      </div>
    </div>
  `).join('');
}

function getFileIcon(type) {
  const icons = {
    pdf: 'picture_as_pdf',
    doc: 'description',
    image: 'image',
    default: 'insert_drive_file'
  };
  return icons[type] || icons.default;
}

function downloadFile(fileId) {
  const file = appState.fileList.find(f => f.id === fileId);
  if (file) {
    showNotification(`Downloading ${file.name}...`, 'success');
  }
}

function shareFile(fileId) {
  const file = appState.fileList.find(f => f.id === fileId);
  if (file) {
    generateSecureLink();
    showNotification(`Sharing link for ${file.name}`, 'success');
  }
}

function deleteFile(fileId) {
  const file = appState.fileList.find(f => f.id === fileId);
  if (file && confirm('Are you sure you want to delete this file?')) {
    appState.fileList = appState.fileList.filter(f => f.id !== fileId);
    renderFileList();
    showNotification('File deleted', 'success');
  }
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `fixed bottom-24 right-lg p-md rounded-lg font-body-sm text-body-sm z-50 animate-bounce`;

  const bgClass = type === 'success'
    ? 'bg-secondary-fixed/20 border-secondary-fixed/50 text-secondary-fixed'
    : type === 'error'
      ? 'bg-error/20 border-error/50 text-error'
      : 'bg-surface-container-high border-outline-variant/30 text-on-surface';

  const icon = type === 'success' ? 'check_circle' : type === 'error' ? 'error' : 'info';

  notification.className += ` ${bgClass} border flex items-center gap-sm`;
  notification.innerHTML = `
    <span class="material-symbols-outlined text-[20px]">${icon}</span>
    <span>${message}</span>
  `;

  document.body.appendChild(notification);
  setTimeout(() => notification.remove(), 3000);
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input) {
    const icon = btn.querySelector('span');
    if (input.type === 'password') {
      input.type = 'text';
      icon.textContent = 'visibility_off';
    } else {
      input.type = 'password';
      icon.textContent = 'visibility';
    }
  }
}

function checkStrength(password) {
  let strength = 0;
  if (password.length >= 8) strength += 1;
  if (password.match(/[A-Z]/)) strength += 1;
  if (password.match(/[0-9]/)) strength += 1;
  if (password.match(/[^A-Za-z0-9]/)) strength += 1;

  const colors = ['#93000a', '#c9811b', '#8A63F8', '#00e479'];
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];

  for (let i = 1; i <= 4; i++) {
    const bar = document.getElementById(`str-${i}`);
    if (bar) {
      if (i <= strength) {
        bar.style.width = '100%';
        bar.style.backgroundColor = colors[strength - 1];
      } else {
        bar.style.width = '0';
      }
    }
  }

  const strText = document.getElementById('str-text');
  if (strText) {
    if (strength > 0) {
      strText.textContent = labels[strength - 1];
      strText.style.color = colors[strength - 1];
    } else {
      strText.textContent = '';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const filesSection = document.getElementById('files');
  if (filesSection && !filesSection.querySelector('.flex-col.gap-xs')) {
    const fileListDiv = document.createElement('div');
    fileListDiv.className = 'flex flex-col gap-xs';
    const statSection = filesSection.querySelector('[class*="grid-cols"]');
    if (statSection) {
      statSection.parentNode.insertBefore(fileListDiv, statSection.nextSibling);
    } else {
      filesSection.appendChild(fileListDiv);
    }
  }

  renderUploadQueue();
  renderFileList();
  simulateUploadProgress();

  const storedUser = localStorage.getItem('secureShareUser');
  if (storedUser) {
    showAppShell();
  } else {
    showAuthScreen();
  }

  document.querySelectorAll('input[name="access"]').forEach(radio => {
    radio.addEventListener('change', (e) => setAccessLevel(e.target.value));
  });

  const expirationSelect = document.getElementById('expiration-select');
  if (expirationSelect) {
    expirationSelect.addEventListener('change', (e) => setExpiration(e.target.value));
  }

  document.querySelectorAll('.data-nav').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = e.currentTarget.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        navigateTo(href.substring(1));
      }
    });
  });

  const encryptBtn = document.getElementById('encrypt-btn');
  if (encryptBtn) {
    encryptBtn.addEventListener('click', () => {
      showNotification('Files encrypted and uploaded successfully!', 'success');
    });
  }

  const generateLinkBtn = document.getElementById('generate-link-btn');
  if (generateLinkBtn) {
    generateLinkBtn.addEventListener('click', () => {
      generateSecureLink();
    });
  }

  console.log('SecureShare initialized successfully ✓');
});
