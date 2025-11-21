// --- VARIABLES DU JEU ---
let score = 0;
let clickPower = 1;
let productionPerSecond = 0;
let autoMultiplier = 1;
let totalMultiplier = 1;

// --- GESTION DE L'INTRO ---
const startBtn = document.getElementById('start-game-btn');
if (startBtn) {
    startBtn.addEventListener('click', () => {
        document.getElementById('intro-modal').style.display = 'none';
    });
}

// --- LISTE DES AMÉLIORATIONS ---
const upgrades = [
    // ID 0 : Clic
    { 
        id: 0, name: "Campagne de Spam", baseCost: 50, effect: 2, type: "click", multiplier: 1.5, 
        hasBouncingHead: false 
    },
    
    // ID 1 : Abella
    { 
        id: 1, name: "Recruter Abella Danger", baseCost: 250, effect: 2, type: "auto", multiplier: 1.4, 
        hasBouncingHead: true, 
        headImage: 'assets/1.png' 
    },
    
    // ID 2 : Océane
    { 
        id: 2, name: "Recruter Océane Joachim", baseCost: 1500, effect: 10, type: "auto", multiplier: 1.5, 
        hasBouncingHead: true,
        headImage: 'assets/4.png'
    },
    
    // ID 3 : LittleAngel
    { 
        id: 3, name: "Recruter LittleAngel84", baseCost: 5000, effect: 25, type: "auto", multiplier: 1.6, 
        hasBouncingHead: true, 
        headImage: 'assets/2.png' 
    },
    
    // ID 4 : Sabine
    { 
        id: 4, name: "Recruter Sabine Beard", baseCost: 20000, effect: 100, type: "auto", multiplier: 1.7, 
        hasBouncingHead: true, 
        headImage: 'assets/3.png' 
    },

    // ID 5 : Mia Khalifa
    { 
        id: 5, name: "Recruter Mia Khalifa", baseCost: 100000, effect: 2, type: "multiplier", multiplier: 2.5,
        hasBouncingHead: true,
        headImage: 'assets/5.png'
    },
    
    // ID 6 : LA FIN DU JEU (Le mec à Khalamité)
    // ATTENTION : Comme c'est le dernier, pas de virgule après l'accolade fermante }
    { 
        id: 6, name: "Le mec à Khalamité", 
        baseCost: 10000000, 
        effect: 0, 
        type: "FINALE", 
        multiplier: 1, 
        hasBouncingHead: false,
        isFinal: true 
    }
];

let upgradeLevels = upgrades.map(() => 0);


// --- SYSTÈME DE TÊTES QUI REBONDISSENT ---
let bouncingHeads = [];

function spawnBouncingHead(imageSrc) {
    const container = document.getElementById('bouncing-heads-container');
    if (!container) return;

    const img = document.createElement('img');
    img.src = imageSrc;
    img.className = 'bouncing-head';
    
    let x = Math.random() * (window.innerWidth - 100);
    let y = Math.random() * (window.innerHeight - 100);
    let vx = (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random() * 3);
    let vy = (Math.random() > 0.5 ? 1 : -1) * (2 + Math.random() * 3);

    img.style.left = x + 'px';
    img.style.top = y + 'px';
    
    container.appendChild(img);
    bouncingHeads.push({ element: img, x: x, y: y, vx: vx, vy: vy });
}

function animateHeads() {
    const maxWidth = window.innerWidth;
    const maxHeight = window.innerHeight;

    bouncingHeads.forEach(head => {
        head.x += head.vx;
        head.y += head.vy;
        
        const width = head.element.offsetWidth || 100;
        const height = head.element.offsetHeight || 100;

        if (head.x <= 0) { head.x = 0; head.vx *= -1; }
        else if (head.x + width >= maxWidth) { head.x = maxWidth - width; head.vx *= -1; }

        if (head.y <= 0) { head.y = 0; head.vy *= -1; }
        else if (head.y + height >= maxHeight) { head.y = maxHeight - height; head.vy *= -1; }

        head.element.style.left = head.x + 'px';
        head.element.style.top = head.y + 'px';
    });
    requestAnimationFrame(animateHeads);
}


// --- MOTEUR DU JEU ---
function saveGame() {
    const gameState = {
        score: score,
        clickPower: clickPower,
        productionPerSecond: productionPerSecond,
        autoMultiplier: autoMultiplier,
        totalMultiplier: totalMultiplier,
        upgradeLevels: upgradeLevels
    };
    // J'ai changé le nom ici pour V4 pour éviter le plantage
    localStorage.setItem('empireXTycoonV4', JSON.stringify(gameState));
}

function loadGame() {
    // J'ai changé le nom ici aussi pour V4
    const savedState = localStorage.getItem('empireXTycoonV4');
    if (savedState) {
        const gameState = JSON.parse(savedState);
        
        // Petite sécurité supplémentaire : on vérifie si la sauvegarde correspond au code
        if (gameState.upgradeLevels.length === upgrades.length) {
            score = gameState.score || 0;
            clickPower = gameState.clickPower || 1;
            productionPerSecond = gameState.productionPerSecond || 0;
            autoMultiplier = gameState.autoMultiplier || 1;
            totalMultiplier = gameState.totalMultiplier || 1;
            upgradeLevels = gameState.upgradeLevels;
        } else {
            // Si ça ne correspond pas (tu as ajouté/supprimé des upgrades), on reset les niveaux pour éviter le crash
            console.log("Mise à jour du jeu détectée, réinitialisation des niveaux pour éviter le crash.");
            upgradeLevels = upgrades.map(() => 0);
        }
    }

    const container = document.getElementById('bouncing-heads-container');
    if (container) container.innerHTML = '';
    bouncingHeads = []; 

    upgradeLevels.forEach((level, index) => {
        // Petite sécurité : on vérifie que upgrades[index] existe bien
        if (upgrades[index] && upgrades[index].hasBouncingHead && level > 0) {
            for (let i = 0; i < level; i++) {
                spawnBouncingHead(upgrades[index].headImage);
            }
        }
    });

    updateDisplay();
    renderUpgrades();
}

function updateDisplay() {
    document.getElementById('score').textContent = Math.floor(score).toLocaleString('fr-FR');
    let realProduction = productionPerSecond * autoMultiplier * totalMultiplier;
    document.getElementById('auto-prod').textContent = realProduction.toLocaleString('fr-FR');
    let realClick = clickPower * totalMultiplier;
    const actionBtn = document.getElementById('main-action');
    if(actionBtn) actionBtn.textContent = `Lancer un Live (+${Math.floor(realClick)})`;

    upgrades.forEach((upgrade, index) => {
        const button = document.getElementById(`btn-${index}`);
        const costSpan = document.getElementById(`cost-${index}`);
        if (button) {
            const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.multiplier, upgradeLevels[index]));
            costSpan.textContent = cost.toLocaleString('fr-FR');
            button.disabled = score < cost;
        }
    });
}

function buyUpgrade(index) {
    const upgrade = upgrades[index];
    const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.multiplier, upgradeLevels[index]));

    if (score >= cost) {
        score -= cost;
        upgradeLevels[index]++;

        if (upgrade.isFinal) {
            triggerEndGame();
            return;
        }

        if (upgrade.type === "click") clickPower += upgrade.effect;
        if (upgrade.type === "auto") productionPerSecond += upgrade.effect;
        if (upgrade.type === "multiplier") autoMultiplier *= upgrade.effect;
        if (upgrade.type === "multiplier-total") totalMultiplier *= upgrade.effect;

        if (upgrade.hasBouncingHead) {
            spawnBouncingHead(upgrade.headImage);
        }

        updateDisplay();
        saveGame();
        renderUpgrades();
    }
}

function triggerEndGame() {
    const endModal = document.createElement('div');
    endModal.style.position = 'fixed';
    endModal.style.top = '0';
    endModal.style.left = '0';
    endModal.style.width = '100%';
    endModal.style.height = '100%';
    endModal.style.backgroundColor = 'rgba(0,0,0,0.95)';
    endModal.style.display = 'flex';
    endModal.style.flexDirection = 'column';
    endModal.style.justifyContent = 'center';
    endModal.style.alignItems = 'center';
    endModal.style.zIndex = '9999';
    endModal.style.color = '#ffd700'; 
    endModal.style.fontFamily = "'VT323', monospace";
    endModal.style.textAlign = 'center';

    endModal.innerHTML = `
        <h1 style="font-size: 4em; margin-bottom: 20px; text-shadow: 0 0 20px gold;">BRAVO !</h1>
        <p style="font-size: 2em; margin-bottom: 40px; color: #fff;">Vous avez plié le game.</p>
        <p style="font-size: 1.5em; margin-bottom: 40px; color: #ccc;">Le Mec à Khalamité est désormais à vos ordres.</p>
        <button id="show-end-img-btn" style="
            background: #ffd700; color: #000; border: none; padding: 20px 40px; 
            font-size: 2em; font-family: 'VT323', monospace; cursor: pointer; border-radius: 10px;
        ">VOIR LA FIN</button>
    `;

    document.body.appendChild(endModal);

    document.getElementById('show-end-img-btn').addEventListener('click', () => {
        document.body.innerHTML = `
            <img src="assets/end.png" style="width: 100%; height: 100vh; object-fit: cover; display: block;" alt="FIN">
        `;
        document.body.style.backgroundColor = "black";
        document.body.style.overflow = "hidden";
    });
}


function renderUpgrades() {
    const container = document.getElementById('upgrades-container');
    if (!container) return;
    container.innerHTML = "<h2>INVESTISSEMENTS</h2>";
    
    upgrades.forEach((u, i) => {
        const div = document.createElement('div');
        div.className = 'upgrade-item';
        
        let effectText = "";
        if (u.type === "click") effectText = `+${u.effect} Clic`;
        if (u.type === "auto") effectText = `+${u.effect} /sec`;
        if (u.type === "multiplier") effectText = `Auto x${u.effect}`;
        if (u.type === "multiplier-total") effectText = `TOUT x${u.effect}`;
        if (u.isFinal) effectText = "LA FIN DU JEU"; 

        const specialStyle = u.isFinal ? "color: gold; border-color: gold;" : "";

        div.innerHTML = `
            <div class="upgrade-info" style="${specialStyle}">
                <strong>${u.name} <small>(Nv ${upgradeLevels[i]})</small></strong>
                <span class="upgrade-effect">${effectText}</span>
            </div>
            <button id="btn-${i}" class="upgrade-button" onclick="buyUpgrade(${i})">
                Coût: <span id="cost-${i}">0</span>
            </button>
        `;
        container.appendChild(div);
    });
}

function gameLoop() {
    let gain = productionPerSecond * autoMultiplier * totalMultiplier;
    score += gain;
    updateDisplay();
    saveGame();
}

document.getElementById('main-action').addEventListener('click', () => {
    score += (clickPower * totalMultiplier);
    updateDisplay();
});

loadGame();
animateHeads();
setInterval(gameLoop, 1000);