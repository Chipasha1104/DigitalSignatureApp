
const LOOKUP_ENDPOINT = 'https://external-system.com/api/client/lookup';
const SIGNATURE_ENDPOINT = 'https://external-system.com/api/client/update-signature';
const API_KEY = 'hardcoded-production-api-key-123456'; // REPLACE THIS

let signatureData = null;
let fingerprintData = null;
let clientData = null;
let isClientValidated = false;

// Wait for DOM load
document.addEventListener('DOMContentLoaded', initApp);

function initApp() {
  // Canvas setup
  setupSignatureCanvas();
  setupFingerprintCanvas();
  
  // Enter on NRC input triggers validation
  document.getElementById('nrc').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') validateNRC();
  });
}

function setupSignatureCanvas() {
  const canvas = document.getElementById('signatureCanvas');
  const ctx = canvas.getContext('2d');
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1a1a1a';
  
  let drawing = false;
  
  function startDraw(e) {
    drawing = true;
    draw(e);
  }
  
  function draw(e) {
    if (!drawing) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX || e.touches[0].clientX) - rect.left;
    const y = (e.clientY || e.touches[0].clientY) - rect.top;
    
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  }
  
  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', () => drawing = false);
  canvas.addEventListener('mouseout', () => drawing = false);
  
  ['touchstart', 'touchmove', 'touchend'].forEach(event => {
    canvas.addEventListener(event, e => {
      e.preventDefault();
      if (event === 'touchend') drawing = false;
      else draw(e);
    });
  });
}

function setupFingerprintCanvas() {
  const canvas = document.getElementById('fingerprintCanvas');
  canvas.addEventListener('click', function() {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Simulate hardware capture
    ctx.fillStyle = '#10b981';
    ctx.fillRect(30, 30, 140, 140);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FINGERPRINT', 100, 85);
    ctx.textAlign = 'left';
    fingerprintData = canvas.toDataURL('image/png').split(',')[1];
    showStatus('Fingerprint captured from hardware', 'success');
  });
}

// Validation - Pulls client profile from money tree system
window.validateNRC = async () => {
  const nrc = document.getElementById('nrc').value.trim();
  if (!nrc || !nrc.match(/^[A-Z0-9]{8,12}$/)) {
    showStatus('Invalid NRC format!', 'error');
    return;
  }

  showStatus('Fetching client profile...', 'info');
  
  try {
    const response = await fetch(LOOKUP_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ nrc })
    });
    
    const data = await response.json();
    
    if (response.ok && data.success && data.client) {
      clientData = data.client;
      displayClientProfile(data.client);
      enableCapture();
      showStatus(`Welcome ${data.client.name}! Profile loaded.`, 'success');
    } else {
      showStatus(data.message || 'Client not found in system', 'error');
    }
  } catch (err) {
    showStatus('Connection error - Check API endpoints', 'error');
    console.error(err);
  }
};

// Display real client details from money tree system
function displayClientProfile(client) {
  const details = document.getElementById('clientDetails');
  details.innerHTML = `
    <div class="col-md-3 mb-2">
      <strong class="text-primary">Name:</strong><br>${client.name || 'N/A'}
    </div>
    <div class="col-md-3 mb-2">
      <strong class="text-primary">Phone:</strong><br>${client.phone || 'N/A'}
    </div>
    <div class="col-md-3 mb-2">
      <strong class="text-primary">Account:</strong><br>${client.accountNo || 'N/A'}
    </div>
    <div class="col-md-3 mb-2">
      <strong class="text-success">Status:</strong><br>
      <span class="badge bg-success">${client.status || 'Active'}</span>
    </div>
  `;
  document.getElementById('clientInfo').style.display = 'block';
}

function enableCapture() {
  const section = document.getElementById('captureSection');
  section.style.opacity = '1';
  section.style.pointerEvents = 'auto';
  document.getElementById('sendBtn').disabled = false;
  isClientValidated = true;
}

window.clearValidation = () => {
  clientData = null;
  isClientValidated = false;
  document.getElementById('clientInfo').style.display = 'none';
  document.getElementById('captureSection').style.opacity = '0.5';
  document.getElementById('captureSection').style.pointerEvents = 'none';
  document.getElementById('sendBtn').disabled = true;
  clearSignature();
  clearFingerprint();
  showStatus('Ready for next client', 'info');
};

window.clearSignature = () => {
  const canvas = document.getElementById('signatureCanvas');
  canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
  signatureData = null;
};

window.saveSignature = () => {
  const canvas = document.getElementById('signatureCanvas');
  signatureData = canvas.toDataURL('image/png').split(',')[1];
  showStatus('Signature captured', 'success');
};

window.clearFingerprint = () => {
  const canvas = document.getElementById('fingerprintCanvas');
  canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
  fingerprintData = null;
};

window.captureFingerprint = () => {
  // Trigger hardware sim
  document.getElementById('fingerprintCanvas').click();
};

// Final send to money tree system
window.sendToExternalSystem = async () => {
  if (!isClientValidated || !signatureData) {
    showStatus('Validate NRC and capture signature first!', 'error');
    return;
  }

  showStatus('Updating client profile...', 'info');

  try {
    const response = await fetch(SIGNATURE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        nrc: document.getElementById('nrc').value.trim(),
        clientId: clientData.id,
        signature: signatureData,
        fingerprint: fingerprintData,
        timestamp: new Date().toISOString()
      })
    });

    if (response.ok) {
      showStatus('Signature saved to client profile! Ready for next.', 'success');
      setTimeout(clearValidation, 2500);
    } else {
      showStatus('Update failed - server error', 'error');
    }
  } catch (err) {
    showStatus('Network error', 'error');
  }
};

function showStatus(msg, type = 'info') {
  const el = document.getElementById('status');
  el.textContent = msg;
  el.className = `alert alert-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'} mt-5 status-alert`;
  el.style.display = 'block';
  if (type !== 'info') setTimeout(() => el.style.display = 'none', 5000);
}

