(function () {
    const spinner = document.getElementById('fanSpinner');
    const api = window.ProjectsWheel;
    if (!spinner || !api) return;

    let angle = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    function applyDelta(dx, dy) {
        // Horizontal drag + vertical tilt ka simple CW/ACW delta
        const delta = (dx - dy * 0.35) * 0.6;
        angle = (angle + delta) % 360;
        spinner.style.transform = `rotate(${angle * 0.15}deg)`;
        api.setManualOffset(angle);
    }

    spinner.addEventListener('pointerdown', (e) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        spinner.setPointerCapture(e.pointerId);
    });

    spinner.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        applyDelta(dx, dy);
    });

    const stopDrag = () => { dragging = false; };
    spinner.addEventListener('pointerup', stopDrag);
    spinner.addEventListener('pointercancel', stopDrag);

    // Keyboard support (Left = ACW, Right = CW)
    spinner.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { angle += 18; api.setManualOffset(angle); }
        if (e.key === 'ArrowLeft')  { angle -= 18; api.setManualOffset(angle); }
    });
})();