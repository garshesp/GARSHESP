
// GARSHESP GAME

// Load saved data
let coins = Number(localStorage.getItem("coins") ?? 0);

let tapLevel = Number(localStorage.getItem("tapLevel") ?? 1);
let capacityLevel = Number(localStorage.getItem("capacityLevel") ?? 0);
let rechargeLevel = Number(localStorage.getItem("rechargeLevel") ?? 1);

let botOwned = localStorage.getItem("botOwned") === "true";

let maxEnergy = 1000 + capacityLevel * 250;
let energy = Number(localStorage.getItem("energy") ?? maxEnergy);

energy = Math.min(energy, maxEnergy);

// Offline earnings
const now = Date.now();
const lastSeen = Number(localStorage.getItem("lastSeen") ?? now);
const offlineSeconds = Math.max(0, Math.floor((now - lastSeen) / 1000));

if (botOwned) {
    coins += offlineSeconds;
}

energy = Math.min(
    maxEnergy,
    energy + offlineSeconds * rechargeLevel
);

// Upgrade prices
function tapCost() {
    return Math.floor(50 * Math.pow(1.7, tapLevel - 1));
}

function capacityCost() {
    return Math.floor(200 * Math.pow(1.8, capacityLevel));
}

function rechargeCost() {
    return Math.floor(300 * Math.pow(1.8, rechargeLevel));
}

// Save game
function saveGame() {
    localStorage.setItem("coins", coins);
    localStorage.setItem("energy", energy);
    localStorage.setItem("tapLevel", tapLevel);
    localStorage.setItem("capacityLevel", capacityLevel);
    localStorage.setItem("rechargeLevel", rechargeLevel);
    localStorage.setItem("botOwned", botOwned);
    localStorage.setItem("lastSeen", Date.now());
}

// Update screen
function updateUI() {
    maxEnergy = 1000 + capacityLevel * 250;
    energy = Math.min(energy, maxEnergy);

    document.getElementById("coins").textContent =
        Math.floor(coins).toLocaleString();

    document.getElementById("energy").textContent =
        `${Math.floor(energy)} / ${maxEnergy}`;

    document.getElementById("energy-bar").style.width =
        `${(energy / maxEnergy) * 100}%`;

    document.getElementById("tap-power").textContent = tapLevel;

    document.getElementById("tap-level").textContent = tapLevel;
    document.getElementById("capacity-level").textContent = capacityLevel;
    document.getElementById("recharge-level").textContent = rechargeLevel;

    document.getElementById("tap-cost").textContent =
        tapCost().toLocaleString();

    document.getElementById("capacity-cost").textContent =
        capacityCost().toLocaleString();

    document.getElementById("recharge-cost").textContent =
        rechargeCost().toLocaleString();

    const tapButton = document.getElementById("buy-tap");
    const capacityButton = document.getElementById("buy-capacity");
    const rechargeButton = document.getElementById("buy-recharge");
    const botButton = document.getElementById("buy-bot");

    tapButton.disabled = coins < tapCost();
    capacityButton.disabled = coins < capacityCost();
    rechargeButton.disabled = coins < rechargeCost();

    if (botOwned) {
        botButton.textContent = "PURCHASED";
        botButton.disabled = true;
        document.getElementById("bot-status").textContent =
            "Active: +1 coin per second";
    } else {
        botButton.textContent = "100000 G";
        botButton.disabled = coins < 100000;
        document.getElementById("bot-status").textContent =
            "Not purchased";
    }
}

// Tap to earn
document.getElementById("coin").addEventListener("click", () => {
    if (energy >= 1) {
        coins += tapLevel;
        energy -= 1;

        updateUI();
        saveGame();
    }
});

// Buy Tap Power
document.getElementById("buy-tap").addEventListener("click", () => {
    const cost = tapCost();

    if (coins >= cost) {
        coins -= cost;
        tapLevel++;

        updateUI();
        saveGame();
    }
});

// Buy Energy Capacity
document.getElementById("buy-capacity").addEventListener("click", () => {
    const cost = capacityCost();

    if (coins >= cost) {
        coins -= cost;
        capacityLevel++;

        maxEnergy = 1000 + capacityLevel * 250;
        energy = Math.min(maxEnergy, energy + 250);

        updateUI();
        saveGame();
    }
});

// Buy Energy Recharge
document.getElementById("buy-recharge").addEventListener("click", () => {
    const cost = rechargeCost();

    if (coins >= cost) {
        coins -= cost;
        rechargeLevel++;

        updateUI();
        saveGame();
    }
});

// Buy Auto Bot
document.getElementById("buy-bot").addEventListener("click", () => {
    if (coins >= 100000 && !botOwned) {
        coins -= 100000;
        botOwned = true;

        updateUI();
        saveGame();
    }
});

// Energy recharge and Auto Bot
setInterval(() => {
if (energy < maxEnergy) {
    energy = Math.min(maxEnergy, energy + 1 + rechargeLevel);
}

    if (botOwned) {
        coins += 1;
    }

    updateUI();
    saveGame();
}, 1000);

// Bottom navigation
const navButtons = document.querySelectorAll(".nav-button");
const pages = document.querySelectorAll(".page");

navButtons.forEach(button => {
    button.addEventListener("click", () => {
        const target = button.dataset.target;

        pages.forEach(page => {
            page.classList.remove("active");
        });

        navButtons.forEach(nav => {
            nav.classList.remove("active");
        });

        document.getElementById(target).classList.add("active");
        button.classList.add("active");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
});

// First screen update
updateUI();
saveGame();

// DAILY TASK SYSTEM

const taskToday = () => {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

function createDailyTasks() {
    return {
        date: taskToday(),
        taps: 0,
        earned: 0,
        upgrades: 0,
        claimed: {
            tap: false,
            earn: false,
            upgrade: false
        }
    };
}

let dailyTasks;

try {
    dailyTasks = JSON.parse(
        localStorage.getItem("garshespDailyTasks")
    );
} catch {
    dailyTasks = null;
}

if (!dailyTasks || dailyTasks.date !== taskToday()) {
    dailyTasks = createDailyTasks();
}

function saveDailyTasks() {
    localStorage.setItem(
        "garshespDailyTasks",
        JSON.stringify(dailyTasks)
    );
}

function renderTasks() {
    const tapProgress = Math.min(dailyTasks.taps, 100);
    const earnProgress = Math.min(dailyTasks.earned, 5000);
    const upgradeProgress = Math.min(dailyTasks.upgrades, 1);

    document.getElementById("tap-task-progress").textContent =
        `${tapProgress} / 100`;

    document.getElementById("earn-task-progress").textContent =
        `${earnProgress.toLocaleString()} / 5000`;

    document.getElementById("upgrade-task-progress").textContent =
        `${upgradeProgress} / 1`;

    document.getElementById("tap-task-bar").style.width =
        `${tapProgress}%`;

    document.getElementById("earn-task-bar").style.width =
        `${earnProgress / 5000 * 100}%`;

    document.getElementById("upgrade-task-bar").style.width =
        `${upgradeProgress * 100}%`;

    const tasks = [
        {
            id: "tap",
            button: "claim-tap",
            completed: dailyTasks.taps >= 100,
            reward: 2000
        },
        {
            id: "earn",
            button: "claim-earn",
            completed: dailyTasks.earned >= 5000,
            reward: 3000
        },
        {
            id: "upgrade",
            button: "claim-upgrade",
            completed: dailyTasks.upgrades >= 1,
            reward: 1000
        }
    ];

    tasks.forEach(task => {
        const button = document.getElementById(task.button);
        const claimed = dailyTasks.claimed[task.id];

        button.disabled = !task.completed || claimed;

        button.textContent = claimed
            ? "CLAIMED"
            : "CLAIM";
    });
}

// Count taps
document.getElementById("coin").addEventListener("click", () => {
    if (energy >= 0) {
        dailyTasks.taps++;
        dailyTasks.earned += tapLevel;

        saveDailyTasks();
        renderTasks();
    }
});

// Count successful upgrades
let previousTaskLevels = {
    tap: tapLevel,
    capacity: capacityLevel,
    recharge: rechargeLevel
};

function checkTaskUpgrade() {
    const changed =
        tapLevel > previousTaskLevels.tap ||
        capacityLevel > previousTaskLevels.capacity ||
        rechargeLevel > previousTaskLevels.recharge;

    if (changed) {
        dailyTasks.upgrades++;

        previousTaskLevels = {
            tap: tapLevel,
            capacity: capacityLevel,
            recharge: rechargeLevel
        };

        saveDailyTasks();
        renderTasks();
    }
}

document.getElementById("buy-tap")
    .addEventListener("click", checkTaskUpgrade);

document.getElementById("buy-capacity")
    .addEventListener("click", checkTaskUpgrade);

document.getElementById("buy-recharge")
    .addEventListener("click", checkTaskUpgrade);

// Count Auto Bot earnings
setInterval(() => {
    if (botOwned) {
        dailyTasks.earned++;

        saveDailyTasks();
        renderTasks();
    }
}, 1000);

// Claim rewards
function claimTask(taskId, reward, requirement) {
    if (dailyTasks.claimed[taskId]) return;
    if (!requirement) return;

    dailyTasks.claimed[taskId] = true;
    coins += reward;

    updateUI();
    saveGame();
    saveDailyTasks();
    renderTasks();
}

document.getElementById("claim-tap").addEventListener("click", () => {
    claimTask("tap", 2000, dailyTasks.taps >= 100);
});

document.getElementById("claim-earn").addEventListener("click", () => {
    claimTask("earn", 3000, dailyTasks.earned >= 5000);
});

document.getElementById("claim-upgrade").addEventListener("click", () => {
    claimTask("upgrade", 1000, dailyTasks.upgrades >= 1);
});

// Initial task display
renderTasks();
// TELEGRAM + SUPABASE CONNECTION

(async function connectGarshesp() {
    const tg = window.Telegram?.WebApp;

    if (!tg || !tg.initData) {
        console.log("Please open GARSHESP inside Telegram.");
        return;
    }

    tg.ready();
    tg.expand();
// FRIEND INVITE LINK

const telegramId = tg.initDataUnsafe?.user?.id;

const inviteLinkElement = document.getElementById("invite-link");
const copyButton = document.getElementById("copy-invite");

if (telegramId && inviteLinkElement && copyButton) {
    const inviteLink =
        `https://t.me/Garshesp_Bot?startapp=ref_${telegramId}`;

    inviteLinkElement.textContent = inviteLink;

    copyButton.disabled = false;

    copyButton.onclick = async () => {
        try {
            await navigator.clipboard.writeText(inviteLink);
            copyButton.textContent = "COPIED!";
        } catch (error) {
            console.error(error);
            alert("Copy failed");
        }
    };
}

if (telegramId) {
    const inviteLink =
        `https://t.me/Garshesp_Bot?startapp=ref_${telegramId}`;

    const inviteInput = document.getElementById("invite-link");
    const copyButton = document.getElementById("copy-invite");

    if (inviteInput) {
        inviteInput.value = inviteLink;
        inviteInput.textContent = inviteLink;
    }

    if (copyButton) {
        copyButton.disabled = false;

        copyButton.onclick = async () => {
            try {
                await navigator.clipboard.writeText(inviteLink);
                copyButton.textContent = "COPIED!";
            } catch {
                alert("Could not copy invite link.");
            }
        };
    }
}
    const API_URL =
        "https://zhhbzlldeghghxdrvhci.supabase.co/functions/v1/garshesp-api";

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                initData: tg.initData
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Connection failed");
        }

        console.log("GARSHESP connected successfully!");
        console.log("Player coins on server:", result.coins);

    } catch (error) {
        console.error("GARSHESP connection error:", error);
    }
})();
