/* ── DARK MODE ── */
(function () {
  const saved = localStorage.getItem('smvdu-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);
})();

document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('themeToggle');
  const html   = document.documentElement;

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('smvdu-theme', theme);
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (!localStorage.getItem('smvdu-theme')) applyTheme(e.matches ? 'dark' : 'light');
  });

  toggle.addEventListener('click', () => {
    applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ── HOSTEL -> BUILDING auto-fill ── */
  const hostelSelect   = document.getElementById('hostel');
  const buildingSelect = document.getElementById('building');

  // Map: hostel value -> building name
  const buildingMap = {
    'Basohli Boys Hostel':     'BASOHLI BLOCK C and D',
    'Vindhyachal Boys Hostel': 'VINDHYACHAL BLOCK C and D',
    'Nilgiri Boys Hostel':     'NILGIRI BLOCK C and D',
    'Kailash Boys Hostel':     'KAILASH BLOCK C and D',
    'Trikuta Boys Hostel': 'TRIKUTA BLOCK C and D',
  };

  hostelSelect.addEventListener('change', () => {
    const building = buildingMap[hostelSelect.value];
    buildingSelect.innerHTML = '';
    if (building) {
      buildingSelect.disabled = false;
      const opt = document.createElement('option');
      opt.value = building;
      opt.textContent = building;
      buildingSelect.appendChild(opt);
    } else {
      buildingSelect.disabled = true;
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'Select hostel first';
      buildingSelect.appendChild(opt);
    }
  });
});

/* ── FORM LOGIC ── */
const form           = document.getElementById('gatepassForm');
const previewSection = document.getElementById('previewSection');
const actionButtons  = document.getElementById('actionButtons');
const downloadPdfBtn = document.getElementById('downloadPdfBtn');
const printBtn       = document.getElementById('printBtn');
const resetBtn       = document.getElementById('resetBtn');

form.addEventListener('submit', function (e) {
  e.preventDefault();

  const hours = parseInt(document.getElementById('validity').value);
  if (!hours) {
    alert('Please select a validity duration.');
    return;
  }

  const now       = new Date();
  const validTill = new Date(now.getTime() + hours * 60 * 60 * 1000);

  const gatepassData = {
    enrolmentNo: document.getElementById('enrolmentNo').value.trim(),
    name:        document.getElementById('studentName').value.trim(),
    hostel:      document.getElementById('hostel').value,
    building:    document.getElementById('building').value,
    floor:       document.getElementById('floor').value.trim(),
    roomNo:      document.getElementById('roomNo').value.trim(),
    validFrom:   formatDateTime(now),
    validTill:   formatDateTime(validTill),
    purpose:     document.getElementById('purpose').value.trim(),
    status:      'APPROVED',
    printedDate: formatPrintedDate(now),
  };

  previewSection.innerHTML = createGatepass(gatepassData);
  actionButtons.style.display = 'block';

  setTimeout(() => {
    actionButtons.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
});

function createGatepass(data) {
  return `
    <div class="page" id="gatepassPdf">
      <div class="pdf-inner-border">
        <div class="gatepass-container">
          <div class="logo-section">
            <img src="./image.png" alt="SMVDU Logo" class="logo" onerror="this.style.display='none'">
            <h1>Shri Mata Vaishno Devi University</h1>
          </div>
          <div class="qr-section">
            <img src="./qr.png" alt="QR Code" class="qr-code" onerror="this.style.display='none'">
            <div class="gatepass-title">Gate Pass</div>
          </div>
          <div class="print-date">Printed on date : ${data.printedDate}</div>
          <table class="gatepass-table">
            <tr><td>Enrolment No.</td><td>${data.enrolmentNo}</td></tr>
            <tr><td>Name</td><td>${data.name}</td></tr>
            <tr><td>Hostel</td><td>${data.hostel}</td></tr>
            <tr><td>Building</td><td>${data.building}</td></tr>
            <tr><td>Floor</td><td>${data.floor}</td></tr>
            <tr><td>Room No</td><td>${data.roomNo}</td></tr>
            <tr><td>Valid From</td><td>${data.validFrom}</td></tr>
            <tr><td>Valid Till</td><td>${data.validTill}</td></tr>
            <tr><td>Purpose</td><td>${data.purpose}</td></tr>
            <tr><td>Status</td><td>${data.status}</td></tr>
          </table>
        </div>
      </div>
    </div>`;
}

function formatPrintedDate(date) {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}-${m}-${date.getFullYear()}`;
}

function formatDateTime(date) {
  const d  = String(date.getDate()).padStart(2, '0');
  const mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][date.getMonth()];
  const yr = String(date.getFullYear()).slice(-2);
  let h    = date.getHours();
  const mi = String(date.getMinutes()).padStart(2, '0');
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${d}-${mo}-${yr} ${h}:${mi} ${ap}`;
}

function waitForImages(container) {
  return Promise.all(
    Array.from(container.querySelectorAll('img')).map(img =>
      new Promise(res => { if (img.complete) res(); else { img.onload = res; img.onerror = res; } })
    )
  );
}

downloadPdfBtn.addEventListener('click', async () => {
  const el = document.getElementById('gatepassPdf');
  if (!el) return;
  await waitForImages(el);
  html2pdf().set({
    margin: 0,
    filename: 'SMVDU_Gatepass.pdf',
    image: { type: 'jpeg', quality: 1 },
    html2canvas: { scale: 3, useCORS: true, allowTaint: true, backgroundColor: '#ffffff' },
    jsPDF: { unit: 'px', format: [685, 859], orientation: 'portrait' }
  }).from(el).save();
});

printBtn.addEventListener('click', () => window.print());

resetBtn.addEventListener('click', () => {
  form.reset();
  // reset building dropdown
  const buildingSelect = document.getElementById('building');
  buildingSelect.disabled = true;
  buildingSelect.innerHTML = '<option value="">Select hostel first</option>';
  previewSection.innerHTML = '';
  actionButtons.style.display = 'none';
  document.getElementById('formSection').scrollIntoView({ behavior: 'smooth' });
});