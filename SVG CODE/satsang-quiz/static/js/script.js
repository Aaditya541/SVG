/* ============================================================
   static/js/script.js  —  Satsang Quiz Frontend
   Email-based login: each user sees only their own profile.
   ============================================================ */

(function () {

    /* ── App State ─────────────────────────────────────────── */
    let questions = [], userAnswers = [], visitedQuestions = [];
    let currentQuestionIndex = 0, startTime;
    let questionCount = 20;
    let myChart = null;
    let usersCache = [];
    // Store logged-in user id AND email in localStorage
    let activeUserId = parseInt(localStorage.getItem('satsangActiveUserId')) || null;
    let activeEmail  = localStorage.getItem('satsangActiveEmail') || null;
    let currentUserData = null;

    /* ── Location Data (client-side dropdowns) ─────────────── */
    const countryCodes = {
        "India": "+91", "USA": "+1", "UK": "+44", "Dubai (UAE)": "+971",
        "Canada": "+1", "Germany": "+49", "Australia": "+61", "Malaysia": "+60"
    };

    const locationData = {
        "India": {
            "Gujarat":       ["Godhra","Ahmedabad","Surat","Vadodara","Rajkot","Anand","Nadiad","Bhavnagar","Jamnagar","Junagadh","Gandhinagar","Bharuch","Navsari","Valsad","Mehsana","Bhuj","Porbandar","Amreli","Surendranagar","Himatnagar","Patan","Dahod","Morbi","Botad","Veraval"],
            "Maharashtra":   ["Mumbai","Pune","Nagpur","Thane","Nashik","Kalyan","Aurangabad","Navi Mumbai","Solapur","Amravati"],
            "Rajasthan":     ["Jaipur","Jodhpur","Kota","Bikaner","Ajmer","Udaipur","Bhilwara","Alwar","Sikar"],
            "Delhi":         ["New Delhi","Dwarka","Rohini","Shahdara"],
            "Karnataka":     ["Bengaluru","Mysuru","Mangaluru","Hubballi","Belagavi"],
            "Tamil Nadu":    ["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem"],
            "Uttar Pradesh": ["Lucknow","Kanpur","Ghaziabad","Agra","Varanasi","Meerut","Prayagraj","Bareilly","Aligarh"],
            "West Bengal":   ["Kolkata","Howrah","Asansol","Siliguri","Durgapur"],
            "Madhya Pradesh":["Indore","Bhopal","Jabalpur","Gwalior","Ujjain"],
            "Punjab":        ["Ludhiana","Amritsar","Jalandhar","Patiala"],
            "Haryana":       ["Faridabad","Gurugram","Panipat","Ambala"],
            "Andhra Pradesh":["Visakhapatnam","Vijayawada","Guntur","Nellore"],
            "Telangana":     ["Hyderabad","Warangal","Nizamabad"],
            "Kerala":        ["Thiruvananthapuram","Kochi","Kozhikode"],
            "Bihar":         ["Patna","Gaya","Bhagalpur"],
            "Assam":         ["Guwahati","Silchar"],
            "Odisha":        ["Bhubaneswar","Cuttack"],
            "Chhattisgarh":  ["Raipur","Bhilai"],
            "Uttarakhand":   ["Dehradun","Haridwar"],
            "Jharkhand":     ["Ranchi","Jamshedpur"],
            "Himachal Pradesh":["Shimla","Dharamshala"],
            "Goa":           ["Panaji","Margao"],
            "Jammu & Kashmir":["Srinagar","Jammu"],
            "Chandigarh":    ["Chandigarh"],
            "Puducherry":    ["Puducherry"],
            "Tripura":       ["Agartala"],
            "Meghalaya":     ["Shillong"]
        },
        "USA":        { "California": ["Los Angeles","San Francisco","San Jose","San Diego"], "Texas": ["Houston","Dallas","Austin","San Antonio"], "New York": ["New York City","Buffalo","Albany"], "Florida": ["Miami","Orlando","Tampa"] },
        "UK":         { "England": ["London","Birmingham","Manchester","Leeds","Liverpool"], "Scotland": ["Glasgow","Edinburgh"], "Wales": ["Cardiff"], "Northern Ireland": ["Belfast"] },
        "Dubai (UAE)":{ "Dubai": ["Dubai City","Jebel Ali","Deira"], "Abu Dhabi": ["Abu Dhabi City","Al Ain"], "Sharjah": ["Sharjah City"] },
        "Canada":     { "Ontario": ["Toronto","Ottawa","Brampton"], "British Columbia": ["Vancouver","Victoria"], "Quebec": ["Montreal","Quebec City"] },
        "Germany":    { "Bavaria": ["Munich","Nuremberg"], "Berlin": ["Berlin"], "Hesse": ["Frankfurt"] },
        "Australia":  { "New South Wales": ["Sydney"], "Victoria": ["Melbourne"], "Queensland": ["Brisbane"] },
        "Malaysia":   { "Kuala Lumpur": ["Kuala Lumpur"], "Selangor": ["Petaling Jaya"], "Penang": ["George Town"] }
    };

    /* ── DOM references ────────────────────────────────────── */
    const ui = {
        appContainer:       document.getElementById('app-container'),
        profileScreen:      document.getElementById('profile-screen'),
        profileList:        document.getElementById('profile-list'),
        loginScreen:        document.getElementById('login-screen'),
        loginTitle:         document.getElementById('login-title'),
        editUserId:         document.getElementById('edit-user-id'),
        playerNameInput:    document.getElementById('player-name'),
        playerCountryInput: document.getElementById('player-country'),
        playerStateInput:   document.getElementById('player-state'),
        playerCityInput:    document.getElementById('player-city'),
        playerPhoneInput:   document.getElementById('player-phone'),
        countryCodeDisplay: document.getElementById('country-code-display'),
        playerDobInput:     document.getElementById('player-dob'),
        qualifiedContainer: document.getElementById('qualified-container'),
        qualifiedCheckbox:  document.getElementById('qualified-level2'),
        saveLoginBtn:       document.getElementById('save-login-btn'),
        backToProfilesBtn:  document.getElementById('back-to-profiles-btn'),
        loginError:         document.getElementById('login-error'),
        startScreen:        document.getElementById('start-screen'),
        displayName:        document.getElementById('display-name'),
        userLevelBadge:     document.getElementById('user-level-badge'),
        switchProfileBtn:   document.getElementById('switch-profile-btn'),
        editProfileBtn:     document.getElementById('edit-profile-btn'),
        viewLeaderboardBtn: document.getElementById('view-leaderboard-btn'),
        statRank:           document.getElementById('stat-rank'),
        statMatches:        document.getElementById('stat-matches'),
        statCorrects:       document.getElementById('stat-corrects'),
        quizScreen:         document.getElementById('quiz-screen'),
        quizActiveUserName: document.getElementById('quiz-active-user-name'),
        resultScreen:       document.getElementById('result-screen'),
        leaderboardScreen:  document.getElementById('leaderboard-screen'),
        closeLbBtn:         document.getElementById('close-lb-btn'),
        lbContainer:        document.getElementById('lb-container'),
        lbGlobalBtn:        document.getElementById('lb-filter-global'),
        lbCountryBtn:       document.getElementById('lb-filter-country'),
        lbStateBtn:         document.getElementById('lb-filter-state'),
        lbCityBtn:          document.getElementById('lb-filter-city'),
        adminScreen:        document.getElementById('admin-screen'),
        closeAdminBtn:      document.getElementById('close-admin-btn'),
        adminTableBody:     document.getElementById('admin-table-body'),
        adminSearchName:    document.getElementById('admin-search-name'),
        adminFilterCountry: document.getElementById('admin-filter-country'),
        adminFilterState:   document.getElementById('admin-filter-state'),
        adminFilterCity:    document.getElementById('admin-filter-city'),
        adminDetailPanel:   document.getElementById('admin-detail-panel'),
        adminDetailUsername:document.getElementById('admin-detail-username'),
        adminDetailMeta:    document.getElementById('admin-detail-meta'),
        adminDetailLogs:    document.getElementById('admin-detail-logs'),
        startBtn:           document.getElementById('start-btn'),
        restartBtn:         document.getElementById('restart-btn'),
        fullscreenBtn:      document.getElementById('fullscreen-btn'),
        fullscreenReview:   document.getElementById('fullscreen-review'),
        fullscreenContent:  document.getElementById('fullscreen-content'),
        closeFullscreenBtn: document.getElementById('close-fullscreen-btn'),
        paletteToggleBtn:   document.getElementById('palette-toggle-btn'),
        paletteContainer:   document.getElementById('palette-container'),
        paletteIcon:        document.getElementById('palette-icon'),
        questionGrid:       document.getElementById('question-grid'),
        countAnswered:      document.getElementById('count-answered'),
        countNotAnswered:   document.getElementById('count-not-answered'),
        countNotVisited:    document.getElementById('count-not-visited'),
        questionCounter:    document.getElementById('question-counter'),
        questionText:       document.getElementById('question-text'),
        optionsContainer:   document.getElementById('options-container'),
        backBtn:            document.getElementById('back-btn'),
        nextBtn:            document.getElementById('next-btn'),
        progressBar:        document.getElementById('progress-bar'),
        finalScore:         document.getElementById('final-score'),
        finalPercentage:    document.getElementById('final-percentage'),
        finalTime:          document.getElementById('final-time'),
        resultMessage:      document.getElementById('result-message'),
        answersList:        document.getElementById('answers-list'),
        quizTopicSelector:  document.getElementById('quiz-topic-selector'),
        questionCountSelector: document.getElementById('question-count-selector'),
        resultChart:        document.getElementById('resultChart'),
        formError:          document.getElementById('form-error'),
        // Email login elements
        emailLoginScreen:   document.getElementById('email-login-screen'),
        emailInput:         document.getElementById('email-input'),
        emailLoginBtn:      document.getElementById('email-login-btn'),
        emailRegisterBtn:   document.getElementById('email-register-btn'),
        emailError:         document.getElementById('email-error'),
        playerEmailInput:   document.getElementById('player-email'),
    };

    /* ── API helpers ───────────────────────────────────────── */
    async function apiGet(path) {
        const r = await fetch(path);
        if (!r.ok) throw new Error(`GET ${path} → ${r.status}`);
        return r.json();
    }
    async function apiPost(path, body) {
        const r = await fetch(path, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
        return r.json();
    }
    async function apiPut(path, body) {
        const r = await fetch(path, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
        return r.json();
    }

    /* ── Screen helpers ────────────────────────────────────── */
    const SCREENS = ['profileScreen','loginScreen','startScreen','quizScreen','resultScreen'];
    function showScreen(screen) {
        SCREENS.forEach(s => ui[s]?.classList.add('hidden'));
        screen?.classList.remove('hidden');
    }
    function showOverlay(el) { el.style.display = 'flex'; }
    function hideOverlay(el) { el.style.display = 'none'; }

    /* ── Boot: splash 3s → profile screen ───────────────── */
    setTimeout(async () => {
        document.getElementById('splash-screen').style.opacity = '0';
        await new Promise(r => setTimeout(r, 400));
        document.getElementById('splash-screen').style.display = 'none';
        ui.appContainer.classList.remove('hidden');
        await loadUsers();
    }, 3000);

    async function loadUsers() {
        try {
            const data = await apiGet('/api/users');
            usersCache = data.users || [];
        } catch { usersCache = []; }

        if (activeUserId) currentUserData = usersCache.find(u => u.id === activeUserId) || null;

        if (currentUserData) {
            await showStartScreen();
        } else {
            renderProfileList();
            showScreen(ui.profileScreen);
        }
    }

    /* ── Profile list ──────────────────────────────────────── */
    function renderProfileList() {
        ui.profileList.innerHTML = '';
        usersCache.forEach(user => {
            const initials = user.name.trim().split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
            const card = document.createElement('div');
            card.className = 'profile-card';
            card.innerHTML = `
                <div class="profile-avatar">${initials}</div>
                <div class="profile-name">${user.name}</div>
                <div class="text-xs text-gray-400">${user.city}</div>`;
            card.onclick = () => selectProfile(user.id);
            ui.profileList.appendChild(card);
        });
        const addCard = document.createElement('div');
        addCard.className = 'profile-card';
        addCard.innerHTML = `<div class="profile-avatar profile-add-avatar" style="font-size:2.5rem">+</div><div class="profile-name">નવી પ્રોફાઇલ</div>`;
        addCard.onclick = openLoginForNew;
        ui.profileList.appendChild(addCard);
    }

    async function selectProfile(userId) {
        activeUserId = userId;
        localStorage.setItem('satsangActiveUserId', userId);
        currentUserData = usersCache.find(u => u.id === userId);
        await showStartScreen();
    }

    /* ── Login / Edit ──────────────────────────────────────── */
    function openLoginForNew() {
        ui.loginTitle.textContent = 'નવી પ્રોફાઇલ';
        ui.editUserId.value = '';
        ui.playerNameInput.value = '';
        ui.playerPhoneInput.value = '';
        ui.playerDobInput.value = '';
        ui.qualifiedCheckbox.checked = false;
        ui.loginError.textContent = '';
        ui.saveLoginBtn.textContent = 'પ્રોફાઇલ સેવ કરો';
        populateCountry();
        ui.playerCountryInput.value = '';
        ui.playerStateInput.innerHTML = '<option value="">પહેલા દેશ પસંદ કરો</option>';
        ui.playerStateInput.disabled = true;
        ui.playerCityInput.innerHTML  = '<option value="">પહેલા રાજ્ય પસંદ કરો</option>';
        ui.playerCityInput.disabled   = true;
        showScreen(ui.loginScreen);
    }

    function openLoginForEdit() {
        const u = currentUserData;
        if (!u) return;
        ui.loginTitle.textContent = 'પ્રોફાઇલ એડિટ';
        ui.editUserId.value        = u.id;
        ui.playerNameInput.value   = u.name;
        ui.playerPhoneInput.value  = u.phone;
        ui.playerDobInput.value    = u.dob || '';
        ui.qualifiedCheckbox.checked = !!u.qualified_level2;
        ui.countryCodeDisplay.textContent = countryCodes[u.country] || '+91';
        ui.loginError.textContent  = '';
        ui.saveLoginBtn.textContent = 'ફેરફાર સેવ કરો';
        populateCountry();
        ui.playerCountryInput.value = u.country;
        populateState(u.country);
        ui.playerStateInput.value = u.state;
        populateCity(u.country, u.state);
        ui.playerCityInput.value  = u.city;
        showScreen(ui.loginScreen);
    }

    /* ── Location dropdowns ────────────────────────────────── */
    function populateCountry() {
        ui.playerCountryInput.innerHTML = '<option value="">દેશ પસંદ કરો</option>';
        Object.keys(locationData).forEach(c => {
            const o = document.createElement('option');
            o.value = c; o.textContent = c;
            ui.playerCountryInput.appendChild(o);
        });
    }
    function populateState(country) {
        ui.playerStateInput.innerHTML = '<option value="">રાજ્ય પસંદ કરો</option>';
        ui.playerStateInput.disabled  = !country;
        if (!country || !locationData[country]) return;
        Object.keys(locationData[country]).forEach(s => {
            const o = document.createElement('option');
            o.value = s; o.textContent = s;
            ui.playerStateInput.appendChild(o);
        });
    }
    function populateCity(country, state) {
        ui.playerCityInput.innerHTML = '<option value="">શહેર પસંદ કરો</option>';
        ui.playerCityInput.disabled  = !state;
        if (!country || !state) return;
        ((locationData[country] || {})[state] || []).forEach(c => {
            const o = document.createElement('option');
            o.value = c; o.textContent = c;
            ui.playerCityInput.appendChild(o);
        });
    }

    populateCountry();
    ui.playerCountryInput.addEventListener('change', () => {
        const c = ui.playerCountryInput.value;
        ui.countryCodeDisplay.textContent = countryCodes[c] || '+';
        populateState(c); populateCity(c, null);
    });
    ui.playerStateInput.addEventListener('change', () => {
        populateCity(ui.playerCountryInput.value, ui.playerStateInput.value);
    });

    /* ── Save profile ──────────────────────────────────────── */
    ui.saveLoginBtn.addEventListener('click', async () => {
        const name    = ui.playerNameInput.value.trim();
        const country = ui.playerCountryInput.value;
        const state   = ui.playerStateInput.value;
        const city    = ui.playerCityInput.value;
        const phone   = ui.playerPhoneInput.value.trim();
        const dob     = ui.playerDobInput.value || null;
        const qual    = ui.qualifiedCheckbox.checked;

        if (!name || !country || !state || !city || !phone) {
            ui.loginError.textContent = 'કૃપા કરી બધી માહિતી ભરો.';
            return;
        }
        ui.loginError.textContent = '';
        ui.saveLoginBtn.disabled  = true;

        const payload = { name, country, state, city, phone, dob, qualified_level2: qual };
        const editId  = parseInt(ui.editUserId.value);

        try {
            let resp;
            if (editId) {
                resp = await apiPut(`/api/users/${editId}`, payload);
            } else {
                resp = await apiPost('/api/users', payload);
            }
            if (!resp.success) { ui.loginError.textContent = resp.error || 'Error'; return; }

            const userId = editId || resp.user_id;
            activeUserId = userId;
            localStorage.setItem('satsangActiveUserId', userId);

            const data = await apiGet('/api/users');
            usersCache = data.users || [];
            currentUserData = usersCache.find(u => u.id === userId);
            await showStartScreen();
        } catch (e) {
            ui.loginError.textContent = 'Server error. Flask ચાલુ છે?';
        } finally {
            ui.saveLoginBtn.disabled = false;
        }
    });

    ui.backToProfilesBtn.addEventListener('click', () => {
        renderProfileList();
        showScreen(ui.profileScreen);
    });

    /* ── Start screen ──────────────────────────────────────── */
    async function showStartScreen() {
        if (!currentUserData) return;

        try {
            const data = await apiGet(`/api/users/${currentUserData.id}`);
            if (data.success) currentUserData = { ...currentUserData, ...data.user };
        } catch { /* keep cached */ }

        ui.displayName.textContent   = currentUserData.name;
        ui.statMatches.textContent   = currentUserData.total_matches  || 0;
        ui.statCorrects.textContent  = currentUserData.total_corrects || 0;

        // Global rank
        try {
            const lb   = await apiGet('/api/leaderboard?filter=global');
            const rank = (lb.leaderboard || []).findIndex(u => u.id === currentUserData.id) + 1;
            ui.statRank.textContent = rank > 0 ? rank : '-';
        } catch { ui.statRank.textContent = '-'; }

        // Level badge
        const m = currentUserData.total_matches || 0;
        let lv  = 'નવો સભ્ય 🌱';
        if      (m >= 50) lv = 'Level 3 – Master 🏆';
        else if (m >= 20) lv = 'Level 2 – Intermediate ⭐';
        else if (m >= 5)  lv = 'Level 1 – Beginner 🎯';
        ui.userLevelBadge.textContent = lv;

        // Topics from server
        try {
            const qdata  = await apiGet('/api/questions');
            const topics = qdata.topics || ['Sawal-Jawab'];
            buildTopicSelector(topics);
        } catch {
            buildTopicSelector(['Sawal-Jawab']);
        }

        buildQuestionCountSelector();
        showScreen(ui.startScreen);
    }

    function buildTopicSelector(topics) {
        ui.quizTopicSelector.innerHTML = '';
        topics.forEach(topic => {
            const id      = `topic-${topic.replace(/\s+/g,'-')}`;
            const wrapper = document.createElement('div');
            // NO "checked" — user must manually select topic
            wrapper.innerHTML = `
                <input type="checkbox" class="topic-checkbox-input" id="${id}" value="${topic}">
                <label class="topic-checkbox-label" for="${id}">
                    <span class="custom-checkbox"></span>
                    <span class="topic-name">${topic}</span>
                </label>`;
            ui.quizTopicSelector.appendChild(wrapper);
        });
    }

    function buildQuestionCountSelector() {
        ui.questionCountSelector.querySelectorAll('.selection-card').forEach(card => {
            card.addEventListener('click', () => {
                ui.questionCountSelector.querySelectorAll('.selection-card').forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                questionCount = parseInt(card.dataset.value);
            });
        });
    }

    /* ── Start quiz ────────────────────────────────────────── */
    ui.startBtn.addEventListener('click', async () => {
        const checked = [...ui.quizTopicSelector.querySelectorAll('input:checked')].map(i => i.value);
        if (!checked.length) { ui.formError.textContent = 'કૃપા કરી ઓછામાં ઓછો એક વિષય પસંદ કરો.'; return; }

        ui.formError.textContent = '';
        ui.startBtn.disabled     = true;
        ui.startBtn.innerHTML    = '<i class="fas fa-spinner fa-spin mr-2"></i>લોડ...';

        try {
            const data = await apiGet('/api/questions');
            let pool   = (data.questions || []).filter(q => checked.includes(q.topic));

            if (!pool.length) {
                ui.formError.textContent = 'DB માં questions નથી. python app.py ફરી ચલાવો.';
                return;
            }

            pool = pool.sort(() => Math.random() - 0.5).slice(0, questionCount);
            questions        = pool;
            userAnswers      = new Array(questions.length).fill(null);
            visitedQuestions = new Array(questions.length).fill(false);
            currentQuestionIndex = 0;
            startTime        = new Date();

            ui.quizActiveUserName.textContent = currentUserData.name;
            showScreen(ui.quizScreen);
            displayQuestion(0);
        } catch (e) {
            ui.formError.textContent = 'Server error. Flask ચાલુ છે?';
        } finally {
            ui.startBtn.disabled  = false;
            ui.startBtn.innerHTML = 'ક્વિઝ શરૂ કરો <i class="fas fa-play ml-2"></i>';
        }
    });

    /* ── Display question ──────────────────────────────────── */
    function displayQuestion(idx) {
        visitedQuestions[idx] = true;
        const q = questions[idx];
        ui.questionCounter.textContent = `પ્રશ્ન ${idx + 1} / ${questions.length}`;
        ui.progressBar.style.width     = `${((idx + 1) / questions.length) * 100}%`;
        ui.questionText.textContent    = q.question;
        ui.optionsContainer.innerHTML  = '';

        const prefixes = ['A','B','C','D'];
        q.options.forEach((opt, i) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.style.animationDelay = `${i * 0.07}s`;
            if (userAnswers[idx] === i) btn.classList.add('selected');
            btn.innerHTML = `<span class="option-prefix">${prefixes[i]}.</span> ${opt}`;
            btn.addEventListener('click', () => selectAnswer(idx, i));
            ui.optionsContainer.appendChild(btn);
        });

        updatePalette();
        ui.backBtn.style.visibility = idx === 0 ? 'hidden' : 'visible';
        ui.nextBtn.textContent = idx === questions.length - 1 ? 'સબમિટ કરો' : 'આગળનો પ્રશ્ન';
    }

    function selectAnswer(qIdx, optIdx) {
        userAnswers[qIdx] = optIdx;
        document.querySelectorAll('.option-btn').forEach((b, i) => b.classList.toggle('selected', i === optIdx));
        updatePalette();
    }

    /* ── Navigation ────────────────────────────────────────── */
    ui.nextBtn.addEventListener('click', () => {
        if (currentQuestionIndex < questions.length - 1) {
            displayQuestion(++currentQuestionIndex);
        } else {
            submitQuiz();
        }
    });
    ui.backBtn.addEventListener('click', () => {
        if (currentQuestionIndex > 0) displayQuestion(--currentQuestionIndex);
    });

    /* ── Palette ───────────────────────────────────────────── */
    ui.paletteToggleBtn.addEventListener('click', () => {
        ui.paletteContainer.classList.toggle('hidden');
        ui.paletteIcon.classList.toggle('fa-chevron-down');
        ui.paletteIcon.classList.toggle('fa-chevron-up');
    });

    function updatePalette() {
        ui.questionGrid.innerHTML = '';
        let answered = 0, notAnswered = 0, notVisited = 0;
        questions.forEach((_, i) => {
            const btn = document.createElement('button');
            btn.className = 'palette-btn';
            btn.textContent = i + 1;
            if (i === currentQuestionIndex)      btn.classList.add('current');
            if (!visitedQuestions[i])            { btn.classList.add('not-visited');  notVisited++; }
            else if (userAnswers[i] !== null)     { btn.classList.add('answered');     answered++;   }
            else                                  { btn.classList.add('not-answered'); notAnswered++;}
            btn.addEventListener('click', () => { currentQuestionIndex = i; displayQuestion(i); });
            ui.questionGrid.appendChild(btn);
        });
        ui.countAnswered.textContent    = answered;
        ui.countNotAnswered.textContent = notAnswered;
        ui.countNotVisited.textContent  = notVisited;
    }

    /* ── Submit ────────────────────────────────────────────── */
    async function submitQuiz() {
        const secs   = Math.floor((new Date() - startTime) / 1000);
        const timeStr = `${Math.floor(secs/60)}m ${secs%60}s`;
        let score = 0;
        questions.forEach((q, i) => { if (userAnswers[i] === q.correctAnswer) score++; });
        const pct = ((score / questions.length) * 100).toFixed(1);

        try {
            await apiPost('/api/game-log', {
                user_id:    currentUserData.id,
                score,
                total:      questions.length,
                percentage: parseFloat(pct),
                topics:     [...new Set(questions.map(q => q.topic))].join(', '),
                time_taken: timeStr,
            });
            const d = await apiGet(`/api/users/${currentUserData.id}`);
            if (d.success) currentUserData = { ...currentUserData, ...d.user };
        } catch { /* non-blocking */ }

        showResultScreen(score, pct, timeStr);
    }

    /* ── Result ────────────────────────────────────────────── */
    function showResultScreen(score, pct, timeStr) {
        showScreen(ui.resultScreen);
        ui.finalScore.textContent      = `${score} / ${questions.length}`;
        ui.finalPercentage.textContent = `${pct}%`;
        ui.finalTime.textContent       = `⏱ સમય: ${timeStr}`;

        const p = parseFloat(pct);
        if      (p >= 90) ui.resultMessage.textContent = '🏆 અદ્ભુત! ભગવાન રાજી!';
        else if (p >= 70) ui.resultMessage.textContent = '👍 સારું! વધુ અભ્યાસ ચાલુ!';
        else if (p >= 50) ui.resultMessage.textContent = '📚 ઠીક છે. ફરી પ્રેક્ટિસ!';
        else              ui.resultMessage.textContent = '💪 ફરી કોશિશ કરો!';

        if (myChart) { myChart.destroy(); myChart = null; }
        if (typeof Chart !== 'undefined') {
            myChart = new Chart(ui.resultChart, {
                type: 'doughnut',
                data: {
                    labels: ['સાચા','ખોટા'],
                    datasets: [{ data: [score, questions.length - score], backgroundColor: ['#22c55e','#ef4444'], borderWidth: 0 }]
                },
                options: { plugins: { legend: { position: 'bottom' } } }
            });
        }

        ui.answersList.innerHTML = '';
        questions.forEach((q, i) => {
            const correct = userAnswers[i] === q.correctAnswer;
            const div = document.createElement('div');
            div.className = 'review-item';
            div.innerHTML = `<p class="review-question">${i+1}. ${q.question}</p>
                <p class="review-answer user-answer ${correct ? '' : 'incorrect'}">
                    તમારો: ${q.options[userAnswers[i]] ?? '(ઉત્તર નથી)'}
                </p>
                ${!correct ? `<p class="review-answer correct-answer">સાચો: ${q.options[q.correctAnswer]}</p>` : ''}`;
            ui.answersList.appendChild(div);
        });
    }

    ui.restartBtn.addEventListener('click', () => showStartScreen());
    ui.fullscreenBtn.addEventListener('click', () => {
        ui.fullscreenContent.innerHTML = ui.answersList.innerHTML;
        showOverlay(ui.fullscreenReview);
    });
    ui.closeFullscreenBtn.addEventListener('click', () => hideOverlay(ui.fullscreenReview));

    /* ── Leaderboard ───────────────────────────────────────── */
    ui.viewLeaderboardBtn.addEventListener('click', () => { showOverlay(ui.leaderboardScreen); loadLeaderboard('global'); });
    ui.closeLbBtn.addEventListener('click', () => hideOverlay(ui.leaderboardScreen));

    [ui.lbGlobalBtn, ui.lbCountryBtn, ui.lbStateBtn, ui.lbCityBtn].forEach(btn => {
        btn.addEventListener('click', () => {
            [ui.lbGlobalBtn, ui.lbCountryBtn, ui.lbStateBtn, ui.lbCityBtn].forEach(b => {
                b.classList.remove('bg-indigo-600','text-white');
                b.classList.add('bg-gray-100','text-gray-700');
            });
            btn.classList.add('bg-indigo-600','text-white');
            btn.classList.remove('bg-gray-100','text-gray-700');
            loadLeaderboard(btn.id.replace('lb-filter-',''));
        });
    });

    async function loadLeaderboard(filter) {
        ui.lbContainer.innerHTML = '<p class="text-center p-4 text-gray-500">લોડ...</p>';
        try {
            const uid  = currentUserData?.id || '';
            const data = await apiGet(`/api/leaderboard?filter=${filter}&user_id=${uid}`);
            const list = data.leaderboard || [];
            if (!list.length) { ui.lbContainer.innerHTML = '<p class="text-center p-4 text-gray-500">કોઈ ડેટા નથી</p>'; return; }
            ui.lbContainer.innerHTML = list.map((u, i) => `
                <div class="lb-row ${i < 3 ? 'lb-top3' : ''}">
                    <div class="lb-rank">${i===0?'🥇':i===1?'🥈':i===2?'🥉':i+1}</div>
                    <div class="lb-name">${u.name} <span class="text-xs text-gray-400">(${u.city})</span></div>
                    <div class="lb-score">${u.total_corrects} ✓</div>
                </div>`).join('');
        } catch { ui.lbContainer.innerHTML = '<p class="text-center p-4 text-red-500">Error</p>'; }
    }

    /* ── Admin (5-tap footer) ──────────────────────────────── */
    let tapCount = 0, tapTimer;
    document.querySelector('.footer-text')?.addEventListener('click', () => {
        tapCount++;
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => { tapCount = 0; }, 2000);
        if (tapCount >= 5) { tapCount = 0; showOverlay(ui.adminScreen); loadAdminUsers(); }
    });

    ui.closeAdminBtn.addEventListener('click', () => hideOverlay(ui.adminScreen));

    async function loadAdminUsers() {
        const p = new URLSearchParams({
            name:    ui.adminSearchName.value.trim(),
            country: ui.adminFilterCountry.value,
            state:   ui.adminFilterState.value,
            city:    ui.adminFilterCity.value,
        });
        try {
            const data  = await apiGet(`/api/admin/users?${p}`);
            const users = data.users || [];
            ui.adminTableBody.innerHTML = users.map(u => `
                <tr class="admin-clickable-row" onclick="window._adminDetail(${u.id})">
                    <td>${u.name}</td>
                    <td>${u.city}, ${u.state}</td>
                    <td>${u.phone}</td>
                    <td>${u.dob || '-'}</td>
                    <td>${u.total_matches}</td>
                    <td>${u.total_corrects}</td>
                </tr>`).join('');
        } catch { /* ignore */ }
    }

    window._adminDetail = async (userId) => {
        try {
            const data = await apiGet(`/api/users/${userId}`);
            if (!data.success) return;
            const u = data.user;
            ui.adminDetailPanel.classList.remove('hidden');
            ui.adminDetailUsername.textContent = u.name;
            ui.adminDetailMeta.innerHTML = `
                <div>📍 ${u.city}, ${u.state}, ${u.country}</div>
                <div>📞 ${u.phone}</div>
                <div>🎂 ${u.dob || '-'}</div>
                <div>🎮 રમ્યા: ${u.total_matches} | સાચા: ${u.total_corrects}</div>`;
            ui.adminDetailLogs.innerHTML = (u.logs || []).map(l =>
                `<div class="log-pill">📅 ${String(l.played_at).split('T')[0]} &nbsp;|&nbsp; ✅ ${l.score}/${l.total} (${l.percentage}%) &nbsp;|&nbsp; ⏱ ${l.time_taken}</div>`
            ).join('') || '<p class="text-sm text-gray-400">ઇતિહાસ નથી</p>';
        } catch { /* ignore */ }
    };

    ui.adminSearchName.addEventListener('input', loadAdminUsers);
    ui.adminFilterCountry.addEventListener('change', loadAdminUsers);

    ui.switchProfileBtn.addEventListener('click', () => {
        activeUserId = null;
        localStorage.removeItem('satsangActiveUserId');
        currentUserData = null;
        renderProfileList();
        showScreen(ui.profileScreen);
    });

    ui.editProfileBtn.addEventListener('click', openLoginForEdit);

})();
