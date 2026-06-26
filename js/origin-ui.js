// origin-ui.js —






(function () {

    const detailIcon  = document.getElementById('detailIcon');
    const detailTitle = document.getElementById('detailTitle');
    const detailBody  = document.getElementById('detailBody');
    const detailBack  = document.getElementById('detailBack');
    const badge       = document.getElementById('badge');

    const structureBody   = document.getElementById('structureBody');
    const seismicBody     = document.getElementById('seismicBody');
    const volcanoBody     = document.getElementById('volcanoBody');
    const structureToggle = document.getElementById('structureToggle');
    const seismicToggle   = document.getElementById('seismicToggle');
    const volcanoToggle   = document.getElementById('volcanoToggle');

    let currentDetailMode = null;
    const expanded = { structure: false, seismic: false, volcano: false };
    let toggleLock = false;

    function setDetail(icon, title, html) {
        detailIcon.textContent  = icon;
        detailTitle.textContent = title;
        detailBody.innerHTML    = html;
        detailBody.scrollTop    = 0;
    }

    /* ══════════════════════════════════════
       关闭所有模式，回到原始地球
    ══════════════════════════════════════ */
    function resetAll() {
        /* 关闭3D模式 */
        window._earthClearMode?.();

        /* 收起所有面板 */
        Object.keys(expanded).forEach(k => {
            if (expanded[k]) {
                expanded[k] = false;
                updateToggle(k);
                renderPanelIntro(k);
            }
        });

        /* 关闭底部按钮 */
        btns.forEach(x => x.classList.remove('on'));
        activeM = null;
        badge.style.display = 'none';

        showWelcome();
    }

    /* ══════════════════════════════════════
       欢迎页
    ══════════════════════════════════════ */
    function showWelcome() {
        currentDetailMode = null;
        detailBack.style.display = 'none';
        setDetail('', '地球科学导览', `
            <div class="welcome-block">
                <h3 class="welcome-h">欢迎探索地球</h3>
                <p class="welcome-hint">地球是太阳系中密度最大的行星，拥有复杂的内部圈层结构、活跃的板块构造和丰富的地质现象。</p>
                <div class="welcome-facts">
                    <div class="wf-item"><span class="wf-label">半径</span><span class="wf-val">6,371 km</span></div>
                    <div class="wf-item"><span class="wf-label">质量</span><span class="wf-val">5.97×10²⁴ kg</span></div>
                    <div class="wf-item"><span class="wf-label">年龄</span><span class="wf-val">~45.4 亿年</span></div>
                    <div class="wf-item"><span class="wf-label">板块</span><span class="wf-val">7 大板块</span></div>
                    <div class="wf-item"><span class="wf-label">内核温度</span><span class="wf-val">5000–6000°C</span></div>
                    <div class="wf-item"><span class="wf-label">活火山</span><span class="wf-val">1500+ 座</span></div>
                </div>
                <p class="welcome-sub">点击左右面板或底部按钮开始探索。</p>
            </div>`);
        clearAllActive();
    }

    /* ══════════════════════════════════════
       面板渲染
    ══════════════════════════════════════ */
    function renderStructureIntro() {
        structureBody.innerHTML = `
            <div class="intro-view" id="structureIntroClick">
                <div class="intro-title">地球内部结构模式</div>
                <div class="intro-desc">地球由外到内分为地壳、岩石圈、软流层、地幔、外核和内核六大圈层，每层都有独特的物理特征和化学组成。</div>
                <div class="intro-grid">
                    <div class="intro-grid-item"><span class="intro-grid-label">总半径</span><span class="intro-grid-val" style="color:var(--blue4)">6,371 km</span></div>
                    <div class="intro-grid-item"><span class="intro-grid-label">圈层数</span><span class="intro-grid-val" style="color:var(--blue4)">6 层</span></div>
                    <div class="intro-grid-item"><span class="intro-grid-label">最高温</span><span class="intro-grid-val" style="color:var(--amber)">6000°C</span></div>
                    <div class="intro-grid-item"><span class="intro-grid-label">最高压</span><span class="intro-grid-val" style="color:var(--coral)">360万atm</span></div>
                </div>
                <div class="intro-hint">点击展开圈层列表</div>
            </div>`;
        document.getElementById('structureIntroClick')?.addEventListener('click', () => togglePanel('structure'));
    }

    function renderStructureList() {
        structureBody.innerHTML = `
            <div class="list-view">
                <div class="layer-bars">
                    ${D.LAYERS.map(l => `
                        <div class="lb-item lb-clickable" data-layer="${l.id}" style="--c:${l.color}">
                            <span class="lb-dot"></span>
                            <span class="lb-name">${l.name}</span>
                            <span class="lb-depth">${l.depth}</span>
                            <div class="lb-bar"><div class="lb-fill" style="width:${(l.r*100).toFixed(0)}%"></div></div>
                        </div>`).join('')}
                </div>
                <p class="info-note">由外到内温度和压力急剧增大，内核温度达5000–6000°C。</p>
            </div>`;
        structureBody.querySelectorAll('.lb-clickable').forEach(el => {
            el.addEventListener('click', () => window._clickLayer(el.dataset.layer));
        });
    }

    function renderSeismicIntro() {
        seismicBody.innerHTML = `
            <div class="intro-view" id="seismicIntroClick">
                <div class="intro-title">地震带探索模式</div>
                <div class="intro-desc">全球三大地震带与板块边界高度重合，每年发生超过50万次可探测地震，是地球最活跃的地质活动区域。</div>
                <div class="intro-grid">
                    <div class="intro-grid-item"><span class="intro-grid-label">主要地震带</span><span class="intro-grid-val" style="color:#ff3333">3 条</span></div>
                    <div class="intro-grid-item"><span class="intro-grid-label">年均地震</span><span class="intro-grid-val" style="color:#ff8800">500k+</span></div>
                    <div class="intro-grid-item"><span class="intro-grid-label">最强记录</span><span class="intro-grid-val" style="color:var(--amber)">M9.5</span></div>
                    <div class="intro-grid-item"><span class="intro-grid-label">能量占比</span><span class="intro-grid-val" style="color:var(--coral)">80%</span></div>
                </div>
                <div class="intro-hint">点击展开地震带列表</div>
            </div>`;
        document.getElementById('seismicIntroClick')?.addEventListener('click', () => togglePanel('seismic'));
    }

    function renderSeismicList() {
        seismicBody.innerHTML = `
            <div class="list-view">
                <div class="info-stat-row">
                    <div class="info-stat"><span class="stat-n" style="color:#ff3333">3</span><span class="stat-l">主要地震带</span></div>
                    <div class="info-stat"><span class="stat-n" style="color:#ff8800">500k+</span><span class="stat-l">年均地震</span></div>
                    <div class="info-stat"><span class="stat-n" style="color:var(--amber)">80%</span><span class="stat-l">能量占比</span></div>
                </div>
                <div class="info-zones">
                    ${D.ZONES.map(z => `
                        <div class="iz-item iz-clickable" data-zone="${z.id}" style="--c:${z.color}">
                            <span class="iz-dot"></span>
                            <span class="iz-name">${z.name}</span>
                            <span class="iz-pct">${z.pct}</span>
                        </div>`).join('')}
                </div>
                <p class="info-note">地震带分布与板块边界高度重合。</p>
            </div>`;
        seismicBody.querySelectorAll('.iz-clickable').forEach(el => {
            el.addEventListener('click', () => window._clickZone(el.dataset.zone));
        });
    }

    function renderVolcanoIntro() {
        volcanoBody.innerHTML = `
            <div class="intro-view" id="volcanoIntroClick">
                <div class="intro-title">火山分布探索模式</div>
                <div class="intro-desc">全球有超过1500座活跃火山，80%位于环太平洋火山带。火山喷发既是自然灾害，也是地球内部能量释放的重要过程。</div>
                <div class="intro-grid">
                    <div class="intro-grid-item"><span class="intro-grid-label">活跃火山</span><span class="intro-grid-val" style="color:var(--coral)">1500+</span></div>
                    <div class="intro-grid-item"><span class="intro-grid-label">年均喷发</span><span class="intro-grid-val" style="color:var(--amber)">50+</span></div>
                    <div class="intro-grid-item"><span class="intro-grid-label">环太平洋</span><span class="intro-grid-val" style="color:var(--amber2)">80%</span></div>
                    <div class="intro-grid-item"><span class="intro-grid-label">海底火山</span><span class="intro-grid-val" style="color:var(--blue3)">~75%</span></div>
                </div>
                <div class="intro-hint">点击展开火山列表</div>
            </div>`;
        document.getElementById('volcanoIntroClick')?.addEventListener('click', () => togglePanel('volcano'));
    }

    function renderVolcanoList() {
        volcanoBody.innerHTML = `
            <div class="list-view">
                <div class="volcano-list">
                    ${D.VOLCANOS.map(v => `
                        <div class="vl-item" data-name="${v.name}">
                            <span class="vl-name">${v.name}</span>
                            <span class="vl-status ${v.on ? 'vl-on' : 'vl-off'}">${v.on ? '活跃' : '休眠'}</span>
                        </div>`).join('')}
                </div>
                <p class="info-note">火山活动与地震带高度重合。</p>
            </div>`;
        volcanoBody.querySelectorAll('.vl-item').forEach(el => {
            el.addEventListener('click', () => {
                const v = D.VOLCANOS.find(x => x.name === el.dataset.name);
                if (v) window._clickVolcano(v);
            });
        });
    }

    /* ══════════════════════════════════════
       面板展开/收起
    ══════════════════════════════════════ */
    function togglePanel(mode) {
        if (toggleLock) return;
        toggleLock = true;
        setTimeout(() => { toggleLock = false; }, 300);

        expanded[mode] = !expanded[mode];
        updateToggle(mode);
        if (expanded[mode]) {
            renderPanelList(mode);
            ensureMode(mode);
        } else {
            renderPanelIntro(mode);
        }
    }

    function ensureMode(mode) {
        const btn = document.querySelector(`.btn[data-m="${mode}"]`);
        if (btn && !btn.classList.contains('on')) {
            btn.click();
        }
    }

    function updateToggle(mode) {
        const map = { structure: structureToggle, seismic: seismicToggle, volcano: volcanoToggle };
        const btn = map[mode]; if (!btn) return;
        btn.textContent = expanded[mode] ? '收起 ‹' : '展开 ›';
        btn.classList.toggle('expanded', expanded[mode]);
    }

    function renderPanelIntro(m) {
        ({ structure:renderStructureIntro, seismic:renderSeismicIntro, volcano:renderVolcanoIntro })[m]?.();
    }
    function renderPanelList(m) {
        ({ structure:renderStructureList, seismic:renderSeismicList, volcano:renderVolcanoList })[m]?.();
    }

    structureToggle.addEventListener('click', () => togglePanel('structure'));
    seismicToggle.addEventListener('click', () => togglePanel('seismic'));
    volcanoToggle.addEventListener('click', () => togglePanel('volcano'));

    /* ══════════════════════════════════════
       高亮
    ══════════════════════════════════════ */
    function clearAllActive() {
        document.querySelectorAll('.lb-clickable.active,.iz-clickable.active,.vl-item.active,.panel-card.panel-active')
            .forEach(e => e.classList.remove('active','panel-active'));
    }
    function clearItemActive() {
        document.querySelectorAll('.lb-clickable.active,.iz-clickable.active,.vl-item.active')
            .forEach(e => e.classList.remove('active'));
    }
    function activatePanel(id) {
        document.querySelectorAll('.panel-card.panel-active').forEach(e => e.classList.remove('panel-active'));
        document.getElementById(id)?.classList.add('panel-active');
    }

    /* ══════════════════════════════════════
       点击圈层
    ══════════════════════════════════════ */
    window._clickLayer = function(id) {
        const l = D.LAYERS.find(x => x.id === id); if (!l) return;
        if (!expanded.structure) {
            expanded.structure = true;
            updateToggle('structure');
            renderStructureList();
        }
        ensureMode('structure');

        currentDetailMode = 'structure';
        clearItemActive();
        activatePanel('cardStructure');
        document.querySelector(`.lb-clickable[data-layer="${id}"]`)?.classList.add('active');
        detailBack.style.display = '';
        window._earthHL?.(id);

        setDetail('', l.name, `
            <div class="d-tag" style="background:${l.color}18;border:1px solid ${l.color}40;color:${l.color}">${l.en} · ${l.depth}</div>
            <div class="d-h" style="color:${l.color}">${l.name}</div>
            <div class="d-sub">${l.brief}</div>
            <p class="d-p">${l.desc}</p>
            <div class="d-sec" style="background:rgba(224,136,80,.04);border:1px solid rgba(224,136,80,.12)">
                <div class="d-sec-t" style="color:var(--amber)">与地震的关系</div>
                <p>${l.eq}</p>
            </div>
            <div class="d-sec" style="background:rgba(92,164,212,.04);border:1px solid rgba(92,164,212,.1)">
                <div class="d-sec-t" style="color:var(--blue3)">延伸知识</div>
                <p>${l.extra}</p>
            </div>`);
    };

    /* ══════════════════════════════════════
       点击地震带
    ══════════════════════════════════════ */
    window._clickZone = function(id) {
        const z = D.ZONES.find(x => x.id === id); if (!z) return;
        if (!expanded.seismic) {
            expanded.seismic = true;
            updateToggle('seismic');
            renderSeismicList();
        }
        ensureMode('seismic');

        currentDetailMode = 'seismic';
        clearItemActive();
        activatePanel('cardSeismic');
        document.querySelector(`.iz-clickable[data-zone="${id}"]`)?.classList.add('active');
        detailBack.style.display = '';

        setDetail('', z.name, `
            <div class="d-tag" style="background:${z.color}18;border:1px solid ${z.color}40;color:${z.color}">全球占比 ${z.pct} · 风险${z.risk}</div>
            <div class="d-h" style="color:${z.color}">${z.name}</div>
            <p class="d-p">${z.desc}</p>
            <div class="d-sec" style="background:rgba(92,164,212,.04);border:1px solid rgba(92,164,212,.1)">
                <div class="d-sec-t" style="color:var(--blue3)">成因分析</div>
                <p>${z.cause}</p>
            </div>
            <div class="d-sec-t" style="color:var(--amber);margin:6px 0 8px">历史重大地震</div>
            <table class="d-table">
                <thead><tr><th>事件</th><th>震级</th><th>影响</th></tr></thead>
                <tbody>${z.quakes.map(q => `
                    <tr><td style="white-space:nowrap">${q.n}</td>
                    <td style="color:${magC(q.m)};font-weight:700;white-space:nowrap">M${q.m}</td>
                    <td>${q.note}</td></tr>`).join('')}
                </tbody>
            </table>`);
    };

    /* ══════════════════════════════════════
       点击火山
    ══════════════════════════════════════ */
    window._clickVolcano = function(v) {
        if (!expanded.volcano) {
            expanded.volcano = true;
            updateToggle('volcano');
            renderVolcanoList();
        }
        ensureMode('volcano');

        currentDetailMode = 'volcano';
        clearItemActive();
        activatePanel('cardVolcano');
        document.querySelectorAll('.vl-item').forEach(el => {
            if (el.dataset.name === v.name) el.classList.add('active');
        });
        detailBack.style.display = '';

        setDetail('', v.name, `
            <div class="d-tag" style="background:${v.on ? 'rgba(224,136,80,.08)' : 'rgba(100,100,100,.08)'};
                border:1px solid ${v.on ? 'rgba(224,136,80,.2)' : 'rgba(100,100,100,.15)'};
                color:${v.on ? 'var(--amber)' : 'var(--text2)'}">${v.on ? '活跃' : '休眠'} · ${v.region}</div>
            <div class="d-h" style="color:${v.on ? 'var(--amber)' : 'var(--text)'}">${v.name}</div>
            <div class="d-sub">${v.type} · 海拔 ${v.elev} · 末次喷发: ${v.lastErupt}</div>
            <p class="d-p">${v.desc}</p>
            <div class="d-data-grid">
                <div class="d-data-item">
                    <span class="d-data-label">海拔</span>
                    <span class="d-data-val" style="color:${v.on ? 'var(--amber)' : 'var(--text)'}">${v.elev}</span>
                </div>
                <div class="d-data-item">
                    <span class="d-data-label">类型</span>
                    <span class="d-data-val" style="color:${v.on ? 'var(--amber)' : 'var(--text)'};font-size:12px;font-family:inherit">${v.type}</span>
                </div>
                <div class="d-data-item">
                    <span class="d-data-label">坐标</span>
                    <span class="d-data-val" style="color:var(--text2);font-size:11px">${v.lat.toFixed(1)}°N ${v.lng.toFixed(1)}°E</span>
                </div>
                <div class="d-data-item">
                    <span class="d-data-label">末次喷发</span>
                    <span class="d-data-val" style="color:var(--text2);font-size:11px">${v.lastErupt}</span>
                </div>
            </div>`);
    };

    /* ══════════════════════════════════════
       返回
    ══════════════════════════════════════ */
    detailBack.addEventListener('click', () => showWelcome());

    /* ══════════════════════════════════════
       底部按钮
    ══════════════════════════════════════ */
    const btns = document.querySelectorAll('.btn[data-m]');
    let activeM = null;
    const labelMap = { structure:'内部结构', seismic:'地震带', volcano:'火山分布' };

    btns.forEach(b => {
        b.addEventListener('click', () => {
            const m = b.dataset.m;

            if (activeM === m) {
                b.classList.remove('on');
                activeM = null;
                badge.style.display = 'none';
                window._earthClearMode?.();
                showWelcome();
                if (expanded[m]) {
                    expanded[m] = false;
                    updateToggle(m);
                    renderPanelIntro(m);
                }
                return;
            }

            /* 关闭其他面板 */
            Object.keys(expanded).forEach(k => {
                if (k !== m && expanded[k]) {
                    expanded[k] = false;
                    updateToggle(k);
                    renderPanelIntro(k);
                }
            });

            btns.forEach(x => x.classList.remove('on'));
            b.classList.add('on');
            activeM = m;
            badge.textContent = labelMap[m];
            badge.style.display = 'block';
            window._earthSetMode?.(m);

            if (!expanded[m]) {
                expanded[m] = true;
                updateToggle(m);
                renderPanelList(m);
            }

            showModeDetail(m);
        });
    });

    function showModeDetail(mode) {
        currentDetailMode = mode;
        detailBack.style.display = 'none';
        const hints = {
            structure: '点击左上面板中的圈层，或直接点击3D切面模型查看各层详情。',
            seismic:   '点击左下面板中的地震带，或直接点击地球上的线条查看详情。',
            volcano:   '点击右下面板中的火山，或直接点击地球上的标记查看详情。'
        };
        setDetail('', labelMap[mode] + '模式', `
            <div class="welcome-block" style="padding-top:20px">
                <h3 class="welcome-h" style="font-size:16px">${labelMap[mode]}模式</h3>
                <p class="welcome-hint">${hints[mode]}</p>
            </div>`);
    }

    /* ══════════════════════════════════════
       重置视角按钮
    ══════════════════════════════════════ */
    document.getElementById('btnReset').onclick = () => window._earthReset?.();

    /* ══════════════════════════════════════
       自转按钮——点击回到原始自转地球
    ══════════════════════════════════════ */
    const btnR = document.getElementById('btnRot');
    btnR.onclick = () => {
        /* 如果当前有模式，关闭一切回到自转地球 */
        if (activeM) {
            resetAll();
        }
        /* 确保自转开启 */
        window._earthSetRotate?.(true);
        btnR.classList.add('on');
    };

    /* 初始化 */
    renderStructureIntro();
    renderSeismicIntro();
    renderVolcanoIntro();
    showWelcome();
    window.UI = { setDetail, showWelcome, resetAll };
})();
