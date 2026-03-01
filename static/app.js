const form = document.getElementById('uploadForm');
const input = document.getElementById('imageInput');
const dropzone = document.getElementById('dropzone');
const uploadHint = document.getElementById('uploadHint');
const statusText = document.getElementById('statusText');
const modal = document.getElementById('resultModal');
const closeModalBtn = document.getElementById('closeModal');
const retryBtn = document.getElementById('retryBtn');

const previewImage = document.getElementById('previewImage');
const plateNumber = document.getElementById('plateNumber');
const province = document.getElementById('province');
const vehicleType = document.getElementById('vehicleType');
const plateColor = document.getElementById('plateColor');
const usage = document.getElementById('usage');
const confidence = document.getElementById('confidence');

function openModal() {
  modal.classList.remove('hidden');
}

function closeModal() {
  modal.classList.add('hidden');
}

function setStatus(text, isError = false) {
  statusText.textContent = text;
  statusText.style.color = isError ? '#bb2e2e' : '#5d7598';
}

function updatePreview(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    previewImage.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function bindFile(file) {
  if (!file) return;
  const transfer = new DataTransfer();
  transfer.items.add(file);
  input.files = transfer.files;
  updatePreview(file);
  uploadHint.textContent = `ไฟล์ที่เลือก: ${file.name}`;
  setStatus('พร้อมตรวจสอบแล้ว');
}

dropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropzone.classList.add('dragover');
});

dropzone.addEventListener('dragleave', () => {
  dropzone.classList.remove('dragover');
});

dropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropzone.classList.remove('dragover');
  const [file] = e.dataTransfer.files;
  bindFile(file);
});

input.addEventListener('change', () => {
  const [file] = input.files;
  bindFile(file);
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const [file] = input.files;
  const submitBtn = form.querySelector('button[type="submit"]');

  if (!file) {
    setStatus('กรุณาเลือกไฟล์ภาพก่อนเริ่มตรวจสอบ', true);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.classList.add('loading');
  setStatus('กำลังวิเคราะห์ป้ายทะเบียน...');

  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await fetch('/api/detect', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'ไม่สามารถตรวจสอบรูปได้');
    }

    plateNumber.textContent = data.plate_number || '-';
    province.textContent = data.province || '-';
    vehicleType.textContent = data.vehicle_type || '-';
    plateColor.textContent = data.plate_color || '-';
    usage.textContent = data.usage || '-';
    confidence.textContent = data.confidence ?? 0;

    openModal();
    setStatus('ตรวจสอบสำเร็จ');
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.classList.remove('loading');
  }
});

closeModalBtn.addEventListener('click', closeModal);
retryBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
