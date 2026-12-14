const FIELD_AUDIT_API_BASE = "https://101.53.135.133/api/field-audit";
let activeLookupController = null;

function compressAndLoadAsBinary() {
  const form = document.forms['dataForm'];
  const imageFileInput = document.getElementById('imageFile');
  const attachmentInput = document.getElementById('attachmentLink');

  const pdf = new jsPDF();
  const maxDimension = 1024;

  function processImage(index) {
    if (index >= imageFileInput.files.length) {
      if (pdf.internal.getNumberOfPages() > 1) {
        pdf.deletePage(1);
      }
      const pdfBase64 = pdf.output('datauristring').split(',')[1];
      attachmentInput.value = pdfBase64;
      if (form) {
        form.style.filter = 'none';
        form.removeAttribute('disabled');
      }
      deactivateLoader();
      return;
    }

    const file = imageFileInput.files[index];
    const reader = new FileReader();

    reader.onloadend = function () {
      const binaryData = reader.result;
      const isImage = file.type.startsWith('image');

      if (isImage) {
        const imageElement = new Image();
        imageElement.onload = function () {
          let width = imageElement.width;
          let height = imageElement.height;

          if (width > height && width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const context = canvas.getContext('2d');
          context.drawImage(imageElement, 0, 0, width, height);

          const compressedData = canvas.toDataURL('image/jpeg', 0.6);

          pdf.addPage();
          const pageWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          const aspectRatio = width / height;

          let renderWidth, renderHeight;
          if (aspectRatio >= 1) {
            renderWidth = pageWidth - 20;
            renderHeight = renderWidth / aspectRatio;
          } else {
            renderHeight = pageHeight - 20;
            renderWidth = renderHeight * aspectRatio;
          }

          pdf.addImage(compressedData, 'JPEG', 10, 10, renderWidth, renderHeight);
          processImage(index + 1);
        };
        imageElement.src = binaryData;
      } else {
        alert('Unsupported file type');
        processImage(index + 1);
      }
    };
    reader.readAsDataURL(file);
  }

  if (imageFileInput.files.length > 0) {
    if (form) form.setAttribute('disabled', 'disabled');
    activateLoader();
    processImage(0);
  } else {
    attachmentInput.value = '';
    if (form) form.removeAttribute('disabled');
    deactivateLoader();
  }
}

function validateRequiredFields() {
  const requiredFields = document.querySelectorAll('[required]');
  let isValid = true;

  requiredFields.forEach(field => {
    if (!field.value || field.value.trim() === '') {
      isValid = false;
    }
  });

  return isValid;
}

function validation() {
  var x = document.getElementById("foir_report_last_five_days") ? document.getElementById("foir_report_last_five_days").value : "";
  var z = document.getElementById("all_report_status") ? document.getElementById("all_report_status").value : "";
  var h = document.getElementById("offline_tank") ? document.getElementById("offline_tank").value : "";
  var l = document.getElementById("offline_du") ? document.getElementById("offline_du").value : "";
  var j = document.getElementById("hos_status") ? document.getElementById("hos_status").value : "";
  var result = "";

  if (x == "MATCH" && z == "YES" && h == 0 && l == 0) {
    result = "All Report Match";
  } else if (x == "MISMATCH" && z == "NO") {
    result = "All Report Mismatch";
  } else {
    result = "Need To RE-Validate";
  }

  if (j == "RO Closed" || j == "Site Closed") {
    result = "RO Closed";
  }

  const validationElem = document.getElementById('validation');
  if (validationElem) {
    validationElem.value = result;
  }

  alert("Your Data Submit AS  :-  " + result);
  return result;
}

function saveData(e) {
  if (e) e.preventDefault();

  const submitBtn = document.getElementById('submit');
  const attachmentLink = document.getElementById('attachmentLink');
  const attachmentValue = attachmentLink ? attachmentLink.value.trim() : '';

  validation();
  const isValid = validateRequiredFields();

  if (!isValid) {
    highlightRequiredFields();
    alert("Please fill in all required fields.");
    return false;
  }

  if (attachmentValue === '') {
    const userResponse = window.confirm('Your data will be saved without attachment. Are you sure you want to continue?');
    if (!userResponse) {
      return false;
    }
  }

  activateLoader();
  if (submitBtn) submitBtn.disabled = true;

  let apiUrl = '';
  const stateElement = document.getElementById('state');
  const stateValue = stateElement ? stateElement.value.trim() : '';

  if (stateValue === "Haryana" || stateValue === "Himachal Pradesh" || stateValue === "Punjab" || stateValue === "Rajasthan" || stateValue === "Uttar Pradesh" || stateValue === "Uttarakhand" || stateValue === "Uttar Pradesh SO") {
    apiUrl = 'https://script.google.com/macros/s/AKfycbxT9bbIv5JYd0c9bo--pBjKsvBOyFGDKyaAL2Yu6isKi67cG98q49p75tQHrc3ryd1www/exec';
  } else if (stateValue === "Maharashtra" || stateValue === "Chhattisgarh" || stateValue === "Gujarat" || stateValue === "Madhya Pradesh" || stateValue === "Diu Daman") {
    apiUrl = 'https://script.google.com/macros/s/AKfycbx54vWka-5fpFSCn34sNDGQw9LFWfmnfVz-8XrExYrTzAMKLyENCF7Fbu-L-VTNwxNr/exec';
  } else if (stateValue === "Bihar" || stateValue === "Assam" || stateValue === "Jharkhand" || stateValue === "Orissa" || stateValue === "Arunachal Pradesh" || stateValue === "West Bengal" || stateValue === "Meghalaya" || stateValue === "Nagaland") {
    apiUrl = 'https://script.google.com/macros/s/AKfycbwPnz4tygujGX-ukrIriFy0KaQtTnuYwibSFCSLy_9PFYnqW2YbnSd5t0GcbjgVXTna/exec';
  } else if (stateValue === "Andhra Pradesh" || stateValue === "Karnataka" || stateValue === "Kerala" || stateValue === "Tamil Nadu" || stateValue === "Telangana") {
    apiUrl = 'https://script.google.com/macros/s/AKfycbx7R25HDuC3Qp-9x93HbBy2FKjYo92y5BFqPQnXCWAvH_zOzCZOkTSld3WOjFg5YyBW_A/exec';
  } else {
    alert("Invalid 'state' value. Data will not be saved.");
    deactivateLoader();
    if (submitBtn) submitBtn.disabled = false;
    return false;
  }

  const form = document.getElementById('dataForm');
  const formData = new FormData(form);
  const payload = new URLSearchParams();
  for (const pair of formData.entries()) {
    payload.append(pair[0], pair[1]);
  }

  fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: payload.toString()
  })
    .then(res => res.text())
    .then(data => {
      alert("Data Saved successfully");
      form.reset();
      updateFileCount(0);
      deactivateLoader();
      if (submitBtn) submitBtn.disabled = false;
    })
    .catch(error => {
      console.error(error);
      alert("An error occurred while saving data: " + error.message);
      deactivateLoader();
      if (submitBtn) submitBtn.disabled = false;
    });

  return false;
}

// No full-sheet download needed on page load; lookup happens per RO Code from server SQLite
function loaddata() {
  deactivateLoader();
}

// Alphanumeric, trimmed, case-insensitive RO Code lookup from self-hosted SQLite API
async function getSitedetails() {
  const roCodeInput = document.getElementById("ro_code");
  if (!roCodeInput) return;

  const enteredCode = String(roCodeInput.value || "").trim().toUpperCase();
  roCodeInput.value = enteredCode;

  if (enteredCode === "") {
    Resetname();
    return;
  }

  if (!/^[A-Z0-9]{1,30}$/.test(enteredCode)) {
    Resetname();
    alert("Invalid RO Code format");
    return;
  }

  if (activeLookupController) {
    activeLookupController.abort();
  }
  activeLookupController = new AbortController();

  activateLoader();

  try {
    const response = await fetch(
      `${FIELD_AUDIT_API_BASE}/nayara/ro/${encodeURIComponent(enteredCode)}`,
      {
        method: "GET",
        cache: "no-store",
        signal: activeLookupController.signal
      }
    );

    if (response.status === 204) {
      Resetname();
      alert("RO not found, contact your administrator");
      return;
    }

    if (!response.ok) {
      throw new Error(`Server returned HTTP ${response.status}`);
    }

    const result = await response.json();
    const record = result && result.found ? result.data : null;

    if (!record) {
      Resetname();
      alert("RO not found, contact your administrator");
      return;
    }

    const roNameEl = document.getElementById("ro_name");
    const stateEl = document.getElementById("state");
    const locationEl = document.getElementById("location");
    const regOfficeEl = document.getElementById("regional_office");

    const resolvedLocation = record.location || record.do_office || "";

    if (roNameEl) roNameEl.value = record.ro_name || "";
    if (stateEl) stateEl.value = record.state || "";
    if (locationEl) locationEl.value = resolvedLocation;
    if (regOfficeEl) regOfficeEl.value = resolvedLocation;

    if (!record.state || String(record.state).trim() === "") {
      alert("RO found, but State Office is not yet assigned in master database. Please update State first.");
    }
  } catch (err) {
    if (err.name === "AbortError") {
      return;
    }
    console.error("Nayara RO lookup error:", err);
    Resetname();
    alert("Unable to fetch RO details from server. Please check internet connection and try again.");
  } finally {
    deactivateLoader();
  }
}

function tankvs() {
  var tank = Number(document.getElementById("total_tank")?.value) || 0;
  var online = Number(document.getElementById("online_tank")?.value) || 0;
  var du = Number(document.getElementById("du_total")?.value) || 0;
  var duonline = Number(document.getElementById("du_online")?.value) || 0;
  var total = tank - online;
  var total1 = du - duonline;

  if (document.getElementById("offline_tank")) document.getElementById("offline_tank").value = total;
  if (document.getElementById("offline_du")) document.getElementById("offline_du").value = total1;

  if (total < 0) {
    if (document.getElementById("online_tank")) document.getElementById("online_tank").value = "";
    if (document.getElementById("offline_tank")) document.getElementById("offline_tank").value = "";
    alert("Tank Online Vs Offline not match");
  }
  if (total1 < 0) {
    if (document.getElementById("du_online")) document.getElementById("du_online").value = "";
    if (document.getElementById("offline_du")) document.getElementById("offline_du").value = "";
    alert("DU Online Vs Offline not match");
  }
}

function Resetname() {
  if (document.getElementById("ro_name")) document.getElementById("ro_name").value = "";
  if (document.getElementById("state")) document.getElementById("state").value = "";
  if (document.getElementById("location")) document.getElementById("location").value = "";
  if (document.getElementById("regional_office")) document.getElementById("regional_office").value = "";
}

function updateFileCount(count) {
  const fileInput = document.getElementById("imageFile");
  const fileInputLabel = document.getElementById("fileInputLabel");
  if (!fileInputLabel) return;

  const totalFiles = (typeof count === 'number') ? count : (fileInput ? fileInput.files.length : 0);
  if (totalFiles === 0) {
    fileInputLabel.textContent = "Attachment (0 files)";
  } else {
    fileInputLabel.textContent = `Attachment (${totalFiles} file${totalFiles > 1 ? 's' : ''})`;
  }
}

function activateLoader() {
  const loaderElem = document.getElementById('myLoader');
  const divElem = document.getElementById('myDiv');
  if (loaderElem) loaderElem.style.display = 'block';
  if (divElem) {
    divElem.style.filter = 'blur(2px)';
    divElem.style.pointerEvents = 'none';
  }
}

function deactivateLoader() {
  const loaderElem = document.getElementById('myLoader');
  const divElem = document.getElementById('myDiv');
  if (loaderElem) loaderElem.style.display = 'none';
  if (divElem) {
    divElem.style.filter = 'blur(0)';
    divElem.style.pointerEvents = 'auto';
  }
}

function highlightRequiredFields() {
  const requiredFields = document.querySelectorAll('[required]');
  requiredFields.forEach(field => {
    if (!field.value || !field.value.trim()) {
      field.style.border = '2px solid red';
    } else {
      field.style.border = '';
    }
  });
}

const imageFileInput = document.getElementById('imageFile');
if (imageFileInput) {
  imageFileInput.addEventListener('change', function () {
    const attachmentLink = document.getElementById("attachmentLink");
    if (this.files.length > 0) {
      if (attachmentLink && attachmentLink.value.trim() !== "") {
        attachmentLink.value = "";
      }
      updateFileCount();
      compressAndLoadAsBinary();
    }
  });
}

const fileLabel = document.querySelector('.fileInputLabel');
if (fileLabel && imageFileInput) {
  fileLabel.addEventListener('blur', function () {
    imageFileInput.dataset.processed = false;
  });
}

const submitBtn = document.getElementById('submit');
if (submitBtn) {
  submitBtn.addEventListener('click', saveData);
}
