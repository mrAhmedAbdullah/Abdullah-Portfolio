// js/main.js
document.getElementById('contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn  = document.getElementById('submitBtn');
    const formAlert  = document.getElementById('formAlert');
    const nameEl     = document.getElementById('name');
    const emailEl    = document.getElementById('email');
    const phoneEl    = document.getElementById('phone');
    const messageEl  = document.getElementById('message');

    if (!nameEl || !emailEl || !phoneEl || !messageEl || !submitBtn || !formAlert) return;

    const payload = {
        name:    nameEl.value.trim(),
        email:   emailEl.value.trim(),
        phone:   phoneEl.value.trim(),      // ✅ restored
        message: messageEl.value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';
    formAlert.className = 'mt-3 d-none';

    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        // Safe parse — handles non-JSON error pages from Vercel
        const rawText = await response.text();
        let data = {};
        try {
            data = rawText ? JSON.parse(rawText) : {};
        } catch {
            data = { message: `Unexpected server response (HTTP ${response.status}).` };
        }

        if (response.ok && data.success) {
            formAlert.className = 'alert alert-success mt-3 mb-0';
            formAlert.textContent = data.message || 'Message sent successfully.';
            e.target.reset();
        } else {
            throw new Error(data.message || `Request failed (HTTP ${response.status}).`);
        }
    } catch (error) {
        formAlert.className = 'alert alert-danger mt-3 mb-0';
        formAlert.textContent = error.message || 'Unable to reach server. Please try again later.';
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-send me-2"></i>Send Message';
    }
});