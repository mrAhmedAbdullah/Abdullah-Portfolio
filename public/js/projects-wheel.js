(function () {
    const projects = window.PORTFOLIO_PROJECTS || [];
    const topSlot = document.getElementById('wheelTopCard');
    const arcSlot = document.getElementById('wheelArc');
    const inspectorSlot = document.getElementById('projectInspector');

    if (!projects.length || !topSlot || !arcSlot || !inspectorSlot) return;

    let activeIndex = 0;
    let inspectedProject = projects[0];
    const VISIBLE_ARC_SLOTS = 9; // 52 cards ho tab bhi arc clean dikhe

    function renderInspector(project) {
        const badges = project.stack
            .map(tech => `<span class="badge bg-dark me-1 mb-1 fs-4 devicon-${tech==='Spring Boot' || tech==='Spring Cloud'     ? 'spring' : tech.toLowerCase()}-plain colored"> </span>`)
            .join('');

        inspectorSlot.innerHTML = `
            <span class="badge bg-secondary mb-2">Selected Project</span>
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
        const active = projects[activeIndex];
        // 
        topSlot.innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-1">
                <small class="text-info fw-semibold">Active on Wheel (${activeIndex + 1}/${projects.length})</small>
            </div>
            <h5 class="fw-bold text-white mb-1">${active.title}</h5>
            <p class="small text-light opacity-75 mb-0">${active.summary}</p>
        `;

        arcSlot.innerHTML = '';
        const count = Math.min(projects.length, VISIBLE_ARC_SLOTS);
        const spreadDeg = 120; // half-wheel fan spread
        const step = count > 1 ? spreadDeg / (count - 1) : 0;

        for (let i = 0; i < count; i++) {
            const offset = i - Math.floor(count / 2);
            const projectIndex = (activeIndex + offset + projects.length * 100) % projects.length;
            const project = projects[projectIndex];
            const angle = offset * step;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `wheel-card ${projectIndex === activeIndex ? 'is-active' : ''}`;
            btn.style.transform = `rotate(${angle}deg)`;
            btn.innerHTML = `
                <div class="small fw-bold text-info text-truncate">${project.title}</div>
                <div class="text-light opacity-75 mt-1" style="font-size: 0.72rem;">
                    ${project.stack.slice(0, 2).join(' · ')}
                </div>
            `;

            // Click sirf side inspector update karega; 5s interval nahi rukega
            btn.addEventListener('click', () => {
                inspectedProject = project;
                renderInspector(inspectedProject);
            });

            arcSlot.appendChild(btn);
        }
    }

    renderInspector(inspectedProject);
    renderWheel();

    setInterval(() => {
        activeIndex = (activeIndex + 1) % projects.length;
        renderWheel();
    }, 5000);
})();