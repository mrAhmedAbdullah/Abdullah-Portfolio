(function () {
    const projects = window.PORTFOLIO_PROJECTS || [];
    const topSlot = document.getElementById('wheelTopCard');
    const arcSlot = document.getElementById('wheelArc');
    const inspectorSlot = document.getElementById('projectInspector');

    if (!projects.length || !topSlot || !arcSlot || !inspectorSlot) return;

    const AUTO_INTERVAL_MS = 4000;
    const VISIBLE_ARC_SLOTS = 9;
    const SPREAD_DEG = 120;

    let activeIndex = 0;
    let dragOffsetDeg = 0;
    let inspectedProject = projects[0];

    let isDragging = false;
    let movedDuringDrag = false;
    let lastPointerAngle = 0;
    let lastMoveTime = 0;
    let velocityDegPerMs = 0;
    let inertiaRafId = null;
    let autoTimer = null;

    function modIndex(idx) {
        const n = projects.length;
        return ((idx % n) + n) % n;
    }

    function getPivot() {
        const rect = arcSlot.getBoundingClientRect();
        return {
            x: rect.left + rect.width / 2,
            y: rect.bottom + 105
        };
    }

    function pointerAngleDeg(clientX, clientY) {
        const pivot = getPivot();
        return (Math.atan2(clientY - pivot.y, clientX - pivot.x) * 180) / Math.PI;
    }

    function normalizeDelta(delta) {
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        return delta;
    }

    function renderInspector(project) {
        const badges = project.stack
            .map(tech => `<span class="badge bg-info devicon-${tech==='Spring Boot' ? 'spring-original-wordmark' : tech==='Spring Cloud' ? 'spring-original' : tech.toLowerCase()+'-plain'} colored bg-dark  fs-3 me-1 m-1 "> </span>`)
            .join('');

        inspectorSlot.innerHTML = `
            <h4 class="text-info fw-bold">${project.title}</h4>
            <p class="text-light opacity-75">${project.summary}</p>
            <p class="small text-warning mb-3">${project.highlight || ''}</p>
            <div class="mb-3">${badges}</div>
            <a href="${project.repo}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-info">
                GitHub Repository
            </a>
        `;
    }

    function renderWheel() {
        const count = Math.min(projects.length, VISIBLE_ARC_SLOTS);
        const step = count > 1 ? SPREAD_DEG / (count - 1) : 24;

        const shiftedSteps = Math.round(-dragOffsetDeg / step);
        const previewIndex = modIndex(activeIndex + shiftedSteps);
        const active = projects[previewIndex];

        topSlot.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-1">
                <small class="text-info fw-semibold">Active on Wheel (${previewIndex + 1}/${projects.length})</small>
                <small class="text-light opacity-50">${isDragging ? 'Dragging' : 'Auto 4s'}</small>
            </div>
            <h5 class="fw-bold text-white mb-1">${active.title}</h5>
            <p class="small text-light opacity-75 mb-0">${active.summary}</p>
        `;

        arcSlot.innerHTML = '';
        for (let i = 0; i < count; i++) {
            const offset = i - Math.floor(count / 2);
            const projectIndex = modIndex(activeIndex + offset);
            const project = projects[projectIndex];
            const angle = offset * step + dragOffsetDeg;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `wheel-card ${projectIndex === previewIndex ? 'is-active' : ''}`;
            btn.style.transform = `rotate(${angle}deg)`;
            btn.dataset.projectIndex = String(projectIndex);
            btn.innerHTML = `
                <div class="small fw-bold text-info text-truncate">${project.title}</div>
                <div class="text-light opacity-75 mt-1" style="font-size: 0.72rem;">
                    ${project.stack.slice(0, 2).join(' · ')}
                </div>
            `;

            arcSlot.appendChild(btn);
        }
    }

    function stopAutoSpin() {
        if (autoTimer !== null) {
            clearInterval(autoTimer);
            autoTimer = null;
        }
    }

    function stopInertia() {
        if (inertiaRafId !== null) {
            cancelAnimationFrame(inertiaRafId);
            inertiaRafId = null;
        }
        arcSlot.classList.remove('is-coasting');
    }

    function startAutoSpin() {
        stopAutoSpin();
        autoTimer = setInterval(() => {
            if (isDragging || inertiaRafId !== null) return;
            activeIndex = modIndex(activeIndex + 1);
            dragOffsetDeg = 0;
            renderWheel();
        }, AUTO_INTERVAL_MS);
    }

    arcSlot.addEventListener('pointerdown', (e) => {
        isDragging = true;
        movedDuringDrag = false;
        arcSlot.classList.add('is-dragging');
        arcSlot.setPointerCapture(e.pointerId);
        lastPointerAngle = pointerAngleDeg(e.clientX, e.clientY);
        lastMoveTime = performance.now();
        velocityDegPerMs = 0;
        stopAutoSpin();
        stopInertia();
    });

    arcSlot.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        const currentAngle = pointerAngleDeg(e.clientX, e.clientY);
        const delta = normalizeDelta(currentAngle - lastPointerAngle);

        if (Math.abs(delta) > 1.5) {
            movedDuringDrag = true;
        }

        const now = performance.now();
        const dt = Math.max(now - lastMoveTime, 1);
        lastMoveTime = now;

        lastPointerAngle = currentAngle;
        dragOffsetDeg += delta;
        velocityDegPerMs = velocityDegPerMs * 0.6 + (delta / dt) * 0.4;
        renderWheel();
    });

    function finishDrag(e) {
        if (!isDragging) return;
        isDragging = false;
        arcSlot.classList.remove('is-dragging');

        if (arcSlot.hasPointerCapture(e.pointerId)) {
            arcSlot.releasePointerCapture(e.pointerId);
        }

        const cardTarget = e.target.closest('.wheel-card');
        if (!movedDuringDrag && cardTarget) {
            const idx = Number(cardTarget.dataset.projectIndex);
            if (!Number.isNaN(idx) && projects[idx]) {
                inspectedProject = projects[idx];
                renderInspector(inspectedProject);
            }
        }

        const count = Math.min(projects.length, VISIBLE_ARC_SLOTS);
        const step = count > 1 ? SPREAD_DEG / (count - 1) : 24;
        let angularVel = velocityDegPerMs * 16;
        let prevFrameTime = performance.now();

        function coastStep(now) {
            const frameScale = Math.min((now - prevFrameTime) / 16.67, 2.5);
            prevFrameTime = now;

            dragOffsetDeg += angularVel * frameScale;
            angularVel *= Math.pow(0.93, frameScale);

            while (dragOffsetDeg <= -step / 2) {
                activeIndex = modIndex(activeIndex + 1);
                dragOffsetDeg += step;
            }
            while (dragOffsetDeg >= step / 2) {
                activeIndex = modIndex(activeIndex - 1);
                dragOffsetDeg -= step;
            }

            renderWheel();

            if (Math.abs(angularVel) > 0.25) {
                inertiaRafId = requestAnimationFrame(coastStep);
            } else {
                dragOffsetDeg = 0;
                inertiaRafId = null;
                arcSlot.classList.remove('is-coasting');
                renderWheel();
                startAutoSpin();
            }
        }

        if (Math.abs(angularVel) > 0.8) {
            arcSlot.classList.add('is-coasting');
            inertiaRafId = requestAnimationFrame(coastStep);
        } else {
            const shiftedSteps = Math.round(-dragOffsetDeg / step);
            activeIndex = modIndex(activeIndex + shiftedSteps);
            dragOffsetDeg = 0;
            renderWheel();
            startAutoSpin();
        }
    }

    arcSlot.addEventListener('pointerup', finishDrag);
    arcSlot.addEventListener('pointercancel', finishDrag);

    renderInspector(inspectedProject);
    renderWheel();
    startAutoSpin();
})();