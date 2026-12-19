document.getElementById('contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const formAlert = document.getElementById('formAlert');
    const payload = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        message: document.getElementById('message').value.trim()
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

        const data = await response.json();

        if (response.ok) {
            formAlert.className = 'alert alert-success mt-3 mb-0';
            formAlert.textContent = data.message || 'Message bhej diya gaya hai!';
            document.getElementById('contactForm').reset();
        } else {
            throw new Error(data.message || 'Kuch error aa gaya.');
        }
    } catch (error) {
        formAlert.className = 'alert alert-danger mt-3 mb-0';
        formAlert.textContent = error.message || 'Server se connect nahi ho paya. Baad mein try karein.';
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-send me-2"></i>Send Message';
    }
});