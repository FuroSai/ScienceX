/* =====================================================
           1️⃣ ELEMENT REFERENCES (gom tất cả DOM ở đây)
        ===================================================== */

const voltageSlider = document.getElementById("voltage");
const resistanceSlider = document.getElementById("resistance");
const voltageInput = document.getElementById("voltageInput");
const resistanceInput = document.getElementById("resistanceInput");

const currentDisplay = document.getElementById("current");

const bulbGlow = document.getElementById("bulbGlow");
const resistorVisual = document.querySelector("rect[x='200']");

/* =====================================================
    🔊 SOUND SYSTEM
===================================================== */

const soundSlider = new Audio("sound/freesound_community-fartie-107647.mp3");
const soundBulbOn = new Audio("sound/dragon-studio-light-switch-382712.mp3");
const soundBurn = new Audio("sound/kakaist-lightbulb-break-sfx-320646.mp3");

soundSlider.volume = 0.4;
soundBulbOn.volume = 0.8;
soundBurn.volume = 0.6;

let bulbWasOn = false;
let bulbWasBurned = false;

/* =====================================================
    🎮 GAME SYSTEM
===================================================== */

let score = 0;
let level = 1;
let targetCurrent = 0;

const scoreDisplay = document.getElementById("score");
const levelDisplay = document.getElementById("level");
const targetDisplay = document.getElementById("targetCurrent");
const gameMessage = document.getElementById("gameMessage");

function generateTarget() {
    targetCurrent = parseFloat((Math.random() * 4 + 0.5).toFixed(2));
    targetDisplay.innerText = targetCurrent;
}

function submitAnswer() {

    const V = Number(voltageSlider.value);
    const R = Number(resistanceSlider.value);
    const I = calculateCurrent(V, R);

    // 💥 Nếu cháy
    if (V >= 18) {
        gameMessage.innerText = "💥 Bulb burned! -5 points";
        score -= 5;
        updateScore();
        return;
    }

    const difference = Math.abs(I - targetCurrent);

    if (difference < 0.1) {
        score += 10;
        level++;
        gameMessage.innerText = "🎉 Perfect! +10 points";
    }
    else if (difference < 0.3) {
        score += 5;
        gameMessage.innerText = "👍 Close! +5 points";
    }
    else {
        score -= 2;
        gameMessage.innerText = "❌ Too far! -2 points";
    }

    updateScore();
    generateTarget();
}

function updateScore() {
    scoreDisplay.innerText = score;
    levelDisplay.innerText = level;
}


/* =====================================================
   2️⃣ CORE PHYSICS CALCULATION
===================================================== */

function calculateCurrent(V, R) {
    return V / R;
}

function calculateTemperature(I, R) {
    return 25 + (I * I * R * 1.5);  // mô phỏng đơn giản
}

/* =====================================================
   3️⃣ VISUAL UPDATE (bóng đèn + điện trở)
===================================================== */
function calculatePower(voltage, current) {
    const power = voltage * current;
    
    // Returning rounded to 2 decimal places for a clean UI
    return parseInt(power.toFixed(2));
}

function updateBulb(I, V) {
    const BURN_THRESHOLD = 18; // voltage
    const bulb = document.getElementById('bulb');

    // burn out
    if (V >= BURN_THRESHOLD) {
        if (!bulbWasBurned) {
            soundBurn.currentTime = 0;
            soundBurn.play();
            bulbWasBurned = true;
        }

        // update bulb styling
        bulb.style.filter = "grayscale(100%) brightness(0.6)"; // Blacked out
        bulb.style.textShadow = "none"; // Remove all glow
        bulb.style.color = "black";
        return;
    }

    // glow
    const maxCurrent = 5;
    const MAXPOWER = maxCurrent * BURN_THRESHOLD;
    const power = calculatePower(V, I);
    const brightness = power / MAXPOWER;
    const glowRadius = power;

    if (brightness > 0.15) {
        if (!bulbWasOn) {
            soundBulbOn.currentTime = 0;
            soundBulbOn.play();
            bulbWasOn = true;
        }
        const gray = 100 * (1 - brightness);
        // light
        bulb.style.filter = `grayscale(${gray}%) brightness(${1 + brightness})`;
        bulb.style.textShadow = `0 0 ${glowRadius}px #ffca28, 0 0 ${glowRadius/2}px #ffa000`;
        bulb.style.color = "#ffca28";

    } else {
        bulbWasOn = false;
        // off
        bulb.style.filter = `grayscale(100%)`;
        bulb.style.textShadow = `none`;
        bulb.style.color = "#fff";
    }

    bulbWasBurned = false;
}
function updateBulb1(I, V) {

    const maxCurrent = 5;
    const brightness = Math.min(I / maxCurrent, 1);
    console.log(brightness)

    // 💥 Nếu cháy
    if (V >= 18) {

        if (!bulbWasBurned) {
            soundBurn.currentTime = 0;
            soundBurn.play();
            bulbWasBurned = true;
        }

        bulbGlow.style.opacity = 0.1;
        bulbGlow.style.filter = "none";
        bulbGlow.setAttribute("fill", "#444");

        bulbWasOn = false;
        return;
    }

    // 💡 Nếu sáng
    if (brightness > 0.15) {
        if (!bulbWasOn) {
            soundBulbOn.currentTime = 0;
            soundBulbOn.play();
            bulbWasOn = true;
        }
    } else {
        bulbWasOn = false;
    }

    bulbWasBurned = false;

    bulbGlow.setAttribute("fill", "yellow");
    bulbGlow.style.opacity = 0.2 + brightness * 0.8;
    bulbGlow.style.filter = `blur(${brightness * 12}px)`;
}

function updateResistorTemp(temp) {

    if (temp > 120) {
        resistorVisual.setAttribute("fill", "#ff3b3b");
    }
    else if (temp > 80) {
        resistorVisual.setAttribute("fill", "#ff884d");
    }
    else {
        resistorVisual.setAttribute("fill", "#ddd");
    }
}

/* =====================================================
   📈 GRAPH SYSTEM
===================================================== */

const ctx1 = document.getElementById('graphV').getContext('2d');
const ctx2 = document.getElementById('graphR').getContext('2d');

let mode = "V";

// GRAPH 1: V → I
const graph1 = new Chart(ctx1, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Current (A)',
            data: [],
            borderColor: 'green',
            tension: 0.3,
            pointRadius: (ctx) =>
                ctx.dataIndex === ctx.dataset.data.length - 1 ? 6 : 2
        }]
    },
    options: {
        plugins: {
            title: {
                display: true,
                text: 'Voltage ↑ → Current ↑'
            }
        },
        scales: {
            x: { title: { display: true, text: 'Voltage (V)' } },
            y: { title: { display: true, text: 'Current (A)' } }
        }
    }
});

// GRAPH 2: R → I
const graph2 = new Chart(ctx2, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Current (A)',
            data: [],
            borderColor: 'red',
            tension: 0.3,
            pointRadius: (ctx) =>
                ctx.dataIndex === ctx.dataset.data.length - 1 ? 6 : 2
        }]
    },
    options: {
        plugins: {
            title: {
                display: true,
                text: 'Resistance ↑ → Current ↓'
            }
        },
        scales: {
            x: { title: { display: true, text: 'Resistance (Ω)' } },
            y: { title: { display: true, text: 'Current (A)' } }
        }
    }
});

// UPDATE FUNCTIONS
function updateGraphV(V, I) {
    graph1.data.labels.push(V.toFixed(1));
    graph1.data.datasets[0].data.push(Number(I.toFixed(2)));

    if (graph1.data.labels.length > 10) {
        graph1.data.labels.shift();
        graph1.data.datasets[0].data.shift();
    }

    graph1.update();
}

function updateGraphR(R, I) {
    graph2.data.labels.push(R.toFixed(1));
    graph2.data.datasets[0].data.push(Number(I.toFixed(2)));

    if (graph2.data.labels.length > 10) {
        graph2.data.labels.shift();
        graph2.data.datasets[0].data.shift();
    }

    graph2.update();
}

// SWITCH BUTTON
const btnV = document.getElementById("btnV");
const btnR = document.getElementById("btnR");

const graphVCanvas = document.getElementById("graphV");
const graphRCanvas = document.getElementById("graphR");

const explain = document.getElementById("explain");

btnV.onclick = () => {
    mode = "V";

    btnV.classList.add("active");
    btnR.classList.remove("active");

    graphVCanvas.classList.add("active");
    graphRCanvas.classList.remove("active");

    explain.innerText = "Increase Voltage → Current increases";

    graph1.resize();
};

btnR.onclick = () => {
    mode = "R";

    btnR.classList.add("active");
    btnV.classList.remove("active");

    graphRCanvas.classList.add("active");
    graphVCanvas.classList.remove("active");

    explain.innerText = "Increase Resistance → Current decreases";

    graph2.resize();
};

function updateGraph(V, R, I) {
    if (mode === "V") {
        updateGraphV(V, I);
    } else {
        updateGraphR(R, I);
    }
}

/* =====================================================
   4️⃣ MAIN UPDATE FUNCTION
===================================================== */

function updateExperiment() {

    const V = Number(voltageSlider.value);
    const R = Number(resistanceSlider.value);

    const I = calculateCurrent(V, R);
    currentDisplay.innerText = I.toFixed(2);

    const temp = calculateTemperature(I, R);

    updateBulb(I, V);
    updateResistorTemp(temp);

    updateGraph(V, R, I);

}

/* =====================================================
   5️⃣ EVENT LISTENERS
===================================================== */

voltageInput.addEventListener("input", () => {

    let value = voltageInput.value;

    // Nếu đang xoá dở thì cho phép
    if (value === "") return;

    let num = parseFloat(value);

    if (isNaN(num)) return;

    // ❌ Không cho vượt 20 ngay lập tức
    if (num > 20) {
        num = 20;
        voltageInput.value = 20;
    }

    // ❌ Không cho nhỏ hơn 1
    if (num < 1) {
        num = 1;
        voltageInput.value = 1;
    }

    voltageSlider.value = num;
    updateExperiment();
});


voltageInput.addEventListener("blur", () => {

    let value = parseFloat(voltageInput.value);

    if (isNaN(value)) value = 1;

    value = Math.max(1, Math.min(20, value));

    voltageInput.value = value.toFixed(1);
    voltageSlider.value = value;

    updateExperiment();
});

resistanceInput.addEventListener("input", () => {

    let value = resistanceInput.value;

    if (value === "") return;

    let num = parseFloat(value);
    if (isNaN(num)) return;

    if (num > 20) {
        num = 20;
        resistanceInput.value = 20;
    }

    if (num < 1) {
        num = 1;
        resistanceInput.value = 1;
    }

    resistanceSlider.value = num;
    updateExperiment();
});


resistanceInput.addEventListener("blur", () => {

    let value = parseFloat(resistanceInput.value);

    if (isNaN(value)) value = 1;

    value = Math.max(1, Math.min(20, value));

    resistanceInput.value = value.toFixed(1);
    resistanceSlider.value = value;

    updateExperiment();
});

voltageSlider.addEventListener("input", () => {

    const value = parseFloat(voltageSlider.value);

    // 🔁 Sync ngược lại input
    voltageInput.value = value.toFixed(1);

    soundSlider.currentTime = 0;
    soundSlider.play();

    updateExperiment();
});

resistanceSlider.addEventListener("input", () => {

    const value = parseFloat(resistanceSlider.value);

    // 🔁 Sync ngược lại input
    resistanceInput.value = value.toFixed(1);

    soundSlider.currentTime = 0;
    soundSlider.play();

    updateExperiment();
});


/* =====================================================
   6️⃣ CURRICULUM MODAL LOGIC
===================================================== */

let currentProgram = "cam";

function openCurriculum() {
    document.getElementById("curriculumModal").style.display = "block";
    showCurriculum("cam");
}

document.querySelector(".close-btn").onclick = function () {
    document.getElementById("curriculumModal").style.display = "none";
};

window.onclick = function (e) {
    const modal = document.getElementById("curriculumModal");
    if (e.target === modal) {
        modal.style.display = "none";
    }
};

function showCurriculum(id) {
    currentProgram = id;
    document.getElementById("cam").style.display = "none";
    document.getElementById("vn").style.display = "none";
    document.getElementById(id).style.display = "block";
}




/* =====================================================
   7️⃣ PLATFORM ADVANTAGE SLIDE
===================================================== */

const platformSection = document.getElementById("platformAdvantage");
const closeBtnPlatform = document.getElementById("closePlatform");
const showAgainBtn = document.getElementById("showAgain");

let isClosed = false;

window.addEventListener("scroll", () => {

    if (isClosed) return;

    const scrollPosition = window.innerHeight + window.scrollY;
    const pageHeight = document.documentElement.scrollHeight;

    if (scrollPosition >= pageHeight - 150) {
        platformSection.classList.add("show");
    } else {
        platformSection.classList.remove("show");
    }
});

closeBtnPlatform.addEventListener("click", () => {
    platformSection.classList.remove("show");
    isClosed = true;
    showAgainBtn.style.display = "block";
});

showAgainBtn.addEventListener("click", () => {
    isClosed = false;
    platformSection.classList.add("show");
    showAgainBtn.style.display = "none";
});


generateTarget();
updateScore();

/* =====================================================
   8 AI
===================================================== */

document.addEventListener("DOMContentLoaded", function(){

    const openAI = document.getElementById("openAI");
    const popup = document.getElementById("aiPopup");
    const closeAI = document.getElementById("closeAI");

    openAI.addEventListener("click", function(){
        popup.style.display = "flex";
    });

    closeAI.addEventListener("click", function(){
        popup.style.display = "none";
    });

});

