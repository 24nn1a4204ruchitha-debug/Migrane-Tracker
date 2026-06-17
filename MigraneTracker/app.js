/* ==========================================
   MIGRAINE INTELLIGENCE PLATFORM
   APP.JS - PART 1
   CORE + STORAGE + AUTH + NAVIGATION
========================================== */

"use strict";

/* ==========================================
   STORAGE KEYS
========================================== */

const STORAGE_KEYS = {
    USER: "migraine_user",
    EPISODES: "migraine_episodes",
    SETTINGS: "migraine_settings"
};

/* ==========================================
   GLOBAL STATE
========================================== */

const state = {
    currentUser: null,
    episodes: [],
    settings: {}
};

/* ==========================================
   HELPERS
========================================== */

function $(id) {
    return document.getElementById(id);
}

function saveToStorage(key, value) {
    localStorage.setItem(
        key,
        JSON.stringify(value)
    );
}

function loadFromStorage(key, fallback) {

    try {

        const data =
            localStorage.getItem(key);

        return data
            ? JSON.parse(data)
            : fallback;

    } catch {

        return fallback;
    }
}

function formatDate(dateString) {

    if (!dateString)
        return "N/A";

    const date =
        new Date(dateString);

    return date.toLocaleDateString();
}

function showElement(el) {
    if(el) el.classList.remove("hidden");
}

function hideElement(el) {
    if(el) el.classList.add("hidden");
}

/* ==========================================
   LOAD APP DATA
========================================== */

function loadAppData() {

    state.currentUser =
        loadFromStorage(
            STORAGE_KEYS.USER,
            null
        );

    state.episodes =
        loadFromStorage(
            STORAGE_KEYS.EPISODES,
            []
        );

    state.settings =
        loadFromStorage(
            STORAGE_KEYS.SETTINGS,
            {}
        );
}

/* ==========================================
   SAVE APP DATA
========================================== */

function saveEpisodes() {

    saveToStorage(
        STORAGE_KEYS.EPISODES,
        state.episodes
    );
}

function saveSettings() {

    saveToStorage(
        STORAGE_KEYS.SETTINGS,
        state.settings
    );
}

function saveUser() {

    saveToStorage(
        STORAGE_KEYS.USER,
        state.currentUser
    );
}

/* ==========================================
   AUTH
========================================== */

function loginUser(email) {

    state.currentUser = {
        email: email,
        loginDate:
            new Date().toISOString()
    };

    saveUser();

    launchApp();
}

function registerUser(name, email) {

    state.currentUser = {
        name,
        email,
        createdAt:
            new Date().toISOString()
    };

    saveUser();

    launchApp();
}

function logoutUser() {

    localStorage.removeItem(
        STORAGE_KEYS.USER
    );

    state.currentUser = null;

    hideElement(
        $("appContainer")
    );

    showElement(
        $("authScreen")
    );
}

/* ==========================================
   LOGIN FORM
========================================== */

function initializeLogin() {

    const loginTab =
        $("loginTab");

    const registerTab =
        $("registerTab");

    const loginForm =
        $("loginForm");

    const registerForm =
        $("registerForm");

    if(loginTab) {

        loginTab.addEventListener(
            "click",
            () => {

                loginTab.classList.add(
                    "active"
                );

                registerTab.classList.remove(
                    "active"
                );

                showElement(
                    loginForm
                );

                hideElement(
                    registerForm
                );
            }
        );
    }

    if(registerTab) {

        registerTab.addEventListener(
            "click",
            () => {

                registerTab.classList.add(
                    "active"
                );

                loginTab.classList.remove(
                    "active"
                );

                showElement(
                    registerForm
                );

                hideElement(
                    loginForm
                );
            }
        );
    }

    if(loginForm) {

        loginForm.addEventListener(
            "submit",
            function(e){

                e.preventDefault();

                const email =
                    $("loginEmail").value.trim();

                if(!email){

                    alert(
                        "Please enter email."
                    );

                    return;
                }

                loginUser(email);
            }
        );
    }

    if(registerForm) {

        registerForm.addEventListener(
            "submit",
            function(e){

                e.preventDefault();

                const name =
                    $("registerName").value.trim();

                const email =
                    $("registerEmail").value.trim();

                if(!name || !email){

                    alert(
                        "Please complete all fields."
                    );

                    return;
                }

                registerUser(
                    name,
                    email
                );
            }
        );
    }
}

/* ==========================================
   APP LAUNCH
========================================== */

function launchApp() {

    hideElement(
        $("authScreen")
    );

    showElement(
        $("appContainer")
    );

    if(
        state.currentUser &&
        $("welcomeUser")
    ){

        $("welcomeUser").textContent =
            `Welcome ${
                state.currentUser.name ||
                state.currentUser.email
            }`;
    }

    updateDashboard();
}

/* ==========================================
   NAVIGATION
========================================== */

function initializeNavigation() {

    const buttons =
        document.querySelectorAll(
            ".nav-btn"
        );

    buttons.forEach(btn => {

        btn.addEventListener(
            "click",
            () => {

                buttons.forEach(b =>
                    b.classList.remove(
                        "active"
                    )
                );

                btn.classList.add(
                    "active"
                );

                const page =
                    btn.dataset.page;

                document
                    .querySelectorAll(".page")
                    .forEach(p =>
                        p.classList.remove(
                            "active-page"
                        )
                    );

                const target =
                    document.getElementById(
                        page + "Page"
                    );

                if(target){

                    target.classList.add(
                        "active-page"
                    );
                }
            }
        );
    });

    const logoutBtn =
        $("logoutBtn");

    if(logoutBtn){

        logoutBtn.addEventListener(
            "click",
            logoutUser
        );
    }
}

/* ==========================================
   DASHBOARD
========================================== */

function updateDashboard() {

    const count =
        state.episodes.length;

    if($("monthEpisodes")){

        $("monthEpisodes").textContent =
            count;
    }

    if($("lastEpisode")){

        const latest =
            state.episodes[
                state.episodes.length - 1
            ];

        $("lastEpisode").textContent =
            latest
            ? formatDate(
                latest.start
            )
            : "No Data";
    }

    if($("avgDuration")){

        $("avgDuration").textContent =
            calculateAverageDuration();
    }

    if($("riskScore")){

        $("riskScore").textContent =
            calculateRiskScore() + "%";
    }
}

/* ==========================================
   BASIC ANALYTICS
========================================== */

function calculateAverageDuration(){

    if(
        state.episodes.length === 0
    ){
        return "0h";
    }

    let total = 0;

    state.episodes.forEach(ep => {

        if(
            ep.start &&
            ep.end
        ){

            const start =
                new Date(ep.start);

            const end =
                new Date(ep.end);

            total +=
                (
                    end - start
                ) / 3600000;
        }
    });

    const avg =
        total /
        state.episodes.length;

    return avg.toFixed(1) + "h";
}

function calculateRiskScore(){

    let score = 10;

    const count =
        state.episodes.length;

    score += count * 5;

    if(score > 100)
        score = 100;

    return score;
}

/* ==========================================
   INITIALIZE
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    function(){

        loadAppData();

        initializeLogin();

        initializeNavigation();

        if(
            state.currentUser
        ){
            launchApp();
        }
    }
);

/* ==========================================
   END OF PART 1
   APPEND PART 2 BELOW THIS
========================================== */
/* ==========================================
   APP.JS - PART 2
   EPISODES + SAFETY + SETTINGS + CALENDAR
========================================== */

/* ==========================================
   EPISODE FORM
========================================== */

function initializeEpisodeForm() {

    const form =
        $("episodeForm");

    if(!form) return;

    form.addEventListener(
        "submit",
        function(e){

            e.preventDefault();

            const episode = {

                id:
                    Date.now(),

                start:
                    $("episodeStart")?.value || "",

                end:
                    $("episodeEnd")?.value || "",

                severity:
                    Number(
                        $("painSeverity")?.value || 0
                    ),

                migraineType:
                    $("migraineType")?.value || "",

                sleepHours:
                    Number(
                        $("sleepHours")?.value || 0
                    ),

                stressScore:
                    Number(
                        $("stressScore")?.value || 0
                    ),

                waterIntake:
                    Number(
                        $("waterIntake")?.value || 0
                    ),

                screenTime:
                    Number(
                        $("screenTime")?.value || 0
                    ),

                medicine:
                    $("medicineName")?.value || "",

                dose:
                    $("medicineDose")?.value || "",

                relief:
                    $("medicineRelief")?.value || "",

                periodCycle:
                    $("periodCycle")?.checked || false,

                locations:
                    getCheckedValues(
                        ".glass-card input[type='checkbox']"
                    ),

                createdAt:
                    new Date().toISOString()
            };

            state.episodes.push(
                episode
            );

            saveEpisodes();

            updateDashboard();

            generateCalendar();

            evaluateSafety(
                episode
            );

            alert(
                "Episode saved successfully."
            );

            form.reset();
        }
    );
}

/* ==========================================
   CHECKBOX COLLECTOR
========================================== */

function getCheckedValues(
    selector
){

    const checked = [];

    document
        .querySelectorAll(selector)
        .forEach(item => {

            if(item.checked){

                checked.push(
                    item.value ||
                    item.parentElement
                        ?.textContent
                        ?.trim()
                );
            }

        });

    return checked;
}

/* ==========================================
   QUICK ACTIONS
========================================== */

function initializeQuickActions(){

    const startBtn =
        $("startEpisodeBtn");

    const endBtn =
        $("endEpisodeBtn");

    if(startBtn){

        startBtn.addEventListener(
            "click",
            () => {

                const field =
                    $("episodeStart");

                if(field){

                    field.value =
                        new Date()
                        .toISOString()
                        .slice(0,16);
                }

                alert(
                    "Episode start time captured."
                );
            }
        );
    }

    if(endBtn){

        endBtn.addEventListener(
            "click",
            () => {

                const field =
                    $("episodeEnd");

                if(field){

                    field.value =
                        new Date()
                        .toISOString()
                        .slice(0,16);
                }

                alert(
                    "Episode end time captured."
                );
            }
        );
    }
}

/* ==========================================
   SAFETY SYSTEM
========================================== */

function evaluateSafety(
    episode
){

    let warning = "";

    if(
        episode.severity >= 9
    ){

        warning +=
        "Severe migraine detected.\n";
    }

    if(
        episode.stressScore >= 9
    ){

        warning +=
        "Very high stress detected.\n";
    }

    if(
        episode.sleepHours <= 4
    ){

        warning +=
        "Dangerously low sleep.\n";
    }

    if(
        state.episodes.length >= 15
    ){

        warning +=
        "Frequent migraine pattern detected.\n";
    }

    if(warning){

        if($("safetyStatus")){

            $("safetyStatus").innerHTML =
                `
                <strong>
                Medical Review Recommended
                </strong>
                `;
        }

        alert(
            warning +
            "\nConsider consulting a healthcare professional."
        );
    }
    else{

        if($("safetyStatus")){

            $("safetyStatus").textContent =
                "Stable";
        }
    }
}

/* ==========================================
   SETTINGS
========================================== */

function initializeSettings(){

    const profileName =
        $("profileName");

    const emergencyContact =
        $("emergencyContact");

    if(
        state.settings.profileName &&
        profileName
    ){

        profileName.value =
            state.settings.profileName;
    }

    if(
        state.settings.emergencyContact &&
        emergencyContact
    ){

        emergencyContact.value =
            state.settings.emergencyContact;
    }

    if(profileName){

        profileName.addEventListener(
            "input",
            function(){

                state.settings.profileName =
                    this.value;

                saveSettings();
            }
        );
    }

    if(emergencyContact){

        emergencyContact.addEventListener(
            "input",
            function(){

                state.settings.emergencyContact =
                    this.value;

                saveSettings();
            }
        );
    }
}

/* ==========================================
   CALENDAR
========================================== */

function generateCalendar(){

    const container =
        $("calendarContainer");

    if(!container)
        return;

    container.innerHTML = "";

    const days = 35;

    for(
        let i = 1;
        i <= days;
        i++
    ){

        const cell =
            document.createElement(
                "div"
            );

        cell.className =
            "calendar-day";

        const hasEpisode =
            state.episodes.some(
                ep => {

                    if(!ep.start)
                        return false;

                    const d =
                        new Date(
                            ep.start
                        ).getDate();

                    return d === i;
                }
            );

        if(hasEpisode){

            cell.classList.add(
                "day-high"
            );
        }

        cell.innerHTML =
            `
            <strong>${i}</strong>
            `;

        container.appendChild(
            cell
        );
    }
}

/* ==========================================
   MEDICATION HISTORY
========================================== */

function renderMedicationHistory(){

    const list =
        $("medicationList");

    if(!list)
        return;

    list.innerHTML = "";

    state.episodes.forEach(
        ep => {

            if(!ep.medicine)
                return;

            const row =
                document.createElement(
                    "div"
                );

            row.style.marginBottom =
                "16px";

            row.innerHTML =
            `
            <strong>
            ${ep.medicine}
            </strong>
            <br>
            Dose: ${ep.dose}
            <br>
            Relief: ${ep.relief}
            <hr>
            `;

            list.appendChild(
                row
            );
        }
    );
}

/* ==========================================
   LOAD EVERYTHING
========================================== */

function initializePart2(){

    initializeEpisodeForm();

    initializeQuickActions();

    initializeSettings();

    generateCalendar();

    renderMedicationHistory();
}

document.addEventListener(
    "DOMContentLoaded",
    function(){

        initializePart2();
    }
);

/* ==========================================
   END OF PART 2
   APPEND PART 3 BELOW THIS
========================================== */
/* ==========================================
   APP.JS - PART 3
   ANALYTICS + PREDICTION + REPORTS
========================================== */

/* ==========================================
   TRIGGER ANALYSIS
========================================== */

function getTriggerStats() {

    const triggers = {};

    state.episodes.forEach(ep => {

        if (!ep.locations) return;

        ep.locations.forEach(item => {

            triggers[item] =
                (triggers[item] || 0) + 1;

        });

    });

    return triggers;
}

/* ==========================================
   ADVANCED RISK SCORE
========================================== */

function calculateAdvancedRiskScore() {

    let score = 0;

    const latest =
        state.episodes[
            state.episodes.length - 1
        ];

    if (!latest) {
        return 10;
    }

    if (latest.stressScore >= 8)
        score += 25;

    if (latest.sleepHours <= 5)
        score += 25;

    if (latest.screenTime >= 8)
        score += 15;

    if (latest.waterIntake <= 1)
        score += 10;

    if (latest.periodCycle)
        score += 10;

    if (latest.severity >= 8)
        score += 15;

    return Math.min(score, 100);
}

/* ==========================================
   PREDICTION ENGINE
========================================== */

function updatePredictionCenter() {

    const score =
        calculateAdvancedRiskScore();

    const scoreEl =
        $("predictionScore");

    const reasonsEl =
        $("predictionReasons");

    if (scoreEl) {

        scoreEl.textContent =
            score + "%";
    }

    if (reasonsEl) {

        const latest =
            state.episodes[
                state.episodes.length - 1
            ];

        if (!latest) {

            reasonsEl.innerHTML =
                "Not enough data.";

            return;
        }

        const reasons = [];

        if (latest.sleepHours <= 5)
            reasons.push(
                "Poor sleep detected"
            );

        if (latest.stressScore >= 8)
            reasons.push(
                "High stress level"
            );

        if (latest.screenTime >= 8)
            reasons.push(
                "Excessive screen exposure"
            );

        if (latest.waterIntake <= 1)
            reasons.push(
                "Low hydration"
            );

        if (latest.periodCycle)
            reasons.push(
                "Period cycle correlation"
            );

        reasonsEl.innerHTML =
            reasons.length
                ? reasons.join("<br>")
                : "Low risk pattern.";
    }
}

/* ==========================================
   DASHBOARD INSIGHTS
========================================== */

function generateInsights() {

    if (
        state.episodes.length < 3
    ) {
        return [
            "Track more episodes to unlock insights."
        ];
    }

    const insights = [];

    const severe =
        state.episodes.filter(
            ep => ep.severity >= 8
        ).length;

    if (
        severe >
        state.episodes.length * 0.5
    ) {

        insights.push(
            "More than half of recorded migraines are severe."
        );
    }

    const poorSleep =
        state.episodes.filter(
            ep => ep.sleepHours <= 5
        ).length;

    if (
        poorSleep >
        state.episodes.length * 0.4
    ) {

        insights.push(
            "Poor sleep appears frequently before attacks."
        );
    }

    const highStress =
        state.episodes.filter(
            ep => ep.stressScore >= 8
        ).length;

    if (
        highStress >
        state.episodes.length * 0.4
    ) {

        insights.push(
            "High stress is a recurring trigger."
        );
    }

    return insights;
}

/* ==========================================
   DOCTOR REPORT
========================================== */

function generateDoctorReport() {

    const output =
        $("doctorReportOutput");

    if (!output)
        return;

    const episodes =
        state.episodes.length;

    const avgDuration =
        calculateAverageDuration();

    const risk =
        calculateAdvancedRiskScore();

    const insights =
        generateInsights();

    output.innerHTML =
    `
    <div>

        <h3>
        Migraine Summary Report
        </h3>

        <p>
        Total Episodes:
        <strong>${episodes}</strong>
        </p>

        <p>
        Average Duration:
        <strong>${avgDuration}</strong>
        </p>

        <p>
        Current Risk:
        <strong>${risk}%</strong>
        </p>

        <hr>

        <h4>
        Clinical Insights
        </h4>

        <ul>
            ${insights
                .map(
                    item =>
                    `<li>${item}</li>`
                )
                .join("")
            }
        </ul>

    </div>
    `;
}

/* ==========================================
   REPORT BUTTON
========================================== */

function initializeReportButton() {

    const button =
        $("generateReportBtn");

    if (!button)
        return;

    button.addEventListener(
        "click",
        generateDoctorReport
    );
}

/* ==========================================
   ANALYTICS REFRESH
========================================== */

function refreshAnalytics() {

    updatePredictionCenter();

    renderMedicationHistory();

    updateDashboard();
}

/* ==========================================
   AUTO REFRESH
========================================== */

function startAutoRefresh() {

    setInterval(
        refreshAnalytics,
        5000
    );
}

/* ==========================================
   FINAL INITIALIZATION
========================================== */

function initializePart3() {

    updatePredictionCenter();

    initializeReportButton();

    refreshAnalytics();

    startAutoRefresh();
}

document.addEventListener(
    "DOMContentLoaded",
    function () {

        initializePart3();

    }
);

/* ==========================================
   END OF PART 3
========================================== */
/* ==========================================
   APP.JS - PART 4
   CHARTS + NEXT MIGRAINE ESTIMATION
========================================== */

let severityChart = null;
let triggerChart = null;

/* ==========================================
   SEVERITY CHART
========================================== */

function renderSeverityChart(){

    const canvas =
        document.getElementById(
            "episodeChart"
        );

    if(
        !canvas ||
        typeof Chart === "undefined"
    ){
        return;
    }

    const labels =
        state.episodes.map(
            (ep,index)=>
            `#${index+1}`
        );

    const data =
        state.episodes.map(
            ep=>ep.severity || 0
        );

    if(severityChart){

        severityChart.destroy();
    }

    severityChart =
        new Chart(
            canvas,
            {
                type:"line",

                data:{
                    labels,

                    datasets:[
                        {
                            label:
                                "Migraine Severity",

                            data,

                            borderWidth:3,

                            tension:.4
                        }
                    ]
                },

                options:{
                    responsive:true
                }
            }
        );
}

/* ==========================================
   TRIGGER CHART
========================================== */

function renderTriggerChart(){

    const canvas =
        document.getElementById(
            "triggerChart"
        );

    if(
        !canvas ||
        typeof Chart === "undefined"
    ){
        return;
    }

    const triggerMap = {};

    state.episodes.forEach(ep=>{

        if(!ep.locations)
            return;

        ep.locations.forEach(location=>{

            triggerMap[location] =
                (
                    triggerMap[location] || 0
                ) + 1;
        });
    });

    if(triggerChart){

        triggerChart.destroy();
    }

    triggerChart =
        new Chart(
            canvas,
            {
                type:"bar",

                data:{
                    labels:
                        Object.keys(
                            triggerMap
                        ),

                    datasets:[
                        {
                            label:
                                "Occurrences",

                            data:
                                Object.values(
                                    triggerMap
                                )
                        }
                    ]
                },

                options:{
                    responsive:true
                }
            }
        );
}

/* ==========================================
   NEXT MIGRAINE ESTIMATION
========================================== */

function estimateNextMigraine(){

    const prediction =
        $("predictionReasons");

    if(!prediction)
        return;

    if(
        state.episodes.length < 2
    ){

        prediction.innerHTML =
            `
            Record at least
            2 migraine episodes
            for prediction.
            `;

        return;
    }

    const sorted =
        [...state.episodes]
        .filter(ep=>ep.start)
        .sort(
            (a,b)=>
            new Date(a.start) -
            new Date(b.start)
        );

    const gaps = [];

    for(
        let i=1;
        i<sorted.length;
        i++
    ){

        const prev =
            new Date(
                sorted[i-1].start
            );

        const current =
            new Date(
                sorted[i].start
            );

        gaps.push(
            (
                current -
                prev
            ) / 86400000
        );
    }

    const avgGap =
        gaps.reduce(
            (a,b)=>a+b,
            0
        ) / gaps.length;

    const lastDate =
        new Date(
            sorted[
                sorted.length-1
            ].start
        );

    const nextDate =
        new Date(lastDate);

    nextDate.setDate(
        nextDate.getDate() +
        Math.round(avgGap)
    );

    prediction.innerHTML =
        `
        <strong>
        Estimated Next Migraine
        </strong>

        <br><br>

        ${nextDate.toDateString()}

        <br><br>

        Average Interval:
        ${avgGap.toFixed(1)}
        days
        `;
}

/* ==========================================
   CHART REFRESH
========================================== */

function refreshCharts(){

    renderSeverityChart();

    renderTriggerChart();

    estimateNextMigraine();
}

document.addEventListener(
    "DOMContentLoaded",
    function(){

        setTimeout(
            refreshCharts,
            1000
        );
    }
);