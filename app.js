// GARSHESP GAME

// Load saved data
let coins = Number(localStorage.getItem("coins") ?? 0);

let tapLevel = Math.min(10, Math.max(1, Number(localStorage.getItem("tapLevel") ?? 1)));
let capacityLevel = Math.min(10, Math.max(1, Number(localStorage.getItem("capacityLevel") ?? 1)));
let rechargeLevel = Math.min(10, Math.max(1, Number(localStorage.getItem("rechargeLevel") ?? 1)));

let botOwned = localStorage.getItem("botOwned") === "true";

let maxEnergy = 1000 + capacityLevel * 250;
let energy = Number(localStorage.getItem("energy") ?? maxEnergy);

energy = Math.min(energy, maxEnergy);

// Upgrade prices
// Cost to upgrade from the current level to the next level
const UPGRADE_COSTS = [
    50,
    200,
    1000,
    2000,
    3000,
    5000,
    7500,
    10000,
    11000
];

const MAX_UPGRADE_LEVEL = 10;

function upgradeCost(level) {
    if (level >= MAX_UPGRADE_LEVEL) return null;
    return UPGRADE_COSTS[level - 1] ?? null;
}

function tapCost() {
    return upgradeCost(tapLevel);
}

function capacityCost() {
    return upgradeCost(capacityLevel);
}

function rechargeCost() {
    return upgradeCost(rechargeLevel);
}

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

    // Show prices or MAX
    document.getElementById("tap-cost").textContent =
        tapCost() === null ? "MAX" : tapCost().toLocaleString();

    document.getElementById("capacity-cost").textContent =
        capacityCost() === null ? "MAX" : capacityCost().toLocaleString();

    document.getElementById("recharge-cost").textContent =
        rechargeCost() === null ? "MAX" : rechargeCost().toLocaleString();

    const tapButton = document.getElementById("buy-tap");
    const capacityButton = document.getElementById("buy-capacity");
    const rechargeButton = document.getElementById("buy-recharge");
    const botButton = document.getElementById("buy-bot");

    // Disable upgrades at MAX level
    tapButton.disabled =
        tapLevel >= MAX_UPGRADE_LEVEL || coins < tapCost();

    capacityButton.disabled =
        capacityLevel >= MAX_UPGRADE_LEVEL || coins < capacityCost();

    rechargeButton.disabled =
        rechargeLevel >= MAX_UPGRADE_LEVEL || coins < rechargeCost();

    // Auto Bot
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

// Tap to earn - Server
let tapInProgress = false;

document.getElementById("coin").addEventListener("click", async () => {
    if (tapInProgress) return;

    const tg = window.Telegram?.WebApp;
    if (!tg?.initData) {
        alert("Please open the game inside Telegram.");
        return;
    }

    tapInProgress = true;

    try {
        const response = await fetch(
            "https://zhhbzlldeghghxdrvhci.supabase.co/functions/v1/garshesp-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    initData: tg.initData,
                    action: "tap"
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Tap failed");
        }

        coins = Number(result.coins);
        tapLevel = Number(result.tapLevel);
        energy = Number(result.energy);
if (result.dailyTasks) {
    dailyTasks = {
        taps: Number(result.dailyTasks.taps || 0),
        earned: Number(result.dailyTasks.earned || 0),
        upgrades: Number(result.dailyTasks.upgrades || 0),
        claimed: {
            tap: Boolean(result.dailyTasks.claimed_tap),
            earn: Boolean(result.dailyTasks.claimed_earn),
            upgrade: Boolean(result.dailyTasks.claimed_upgrade)
        }
    };
}

renderTasks();
        updateUI();
        saveGame();

    } catch (error) {
        console.error("Server tap error:", error);
        alert("Tap failed. Please try again.");
    } finally {
        tapInProgress = false;
    }
});

// Buy Tap Power
let tapUpgradeInProgress = false;

document.getElementById("buy-tap").addEventListener("click", async () => {
    if (tapUpgradeInProgress) return;

    const tg = window.Telegram?.WebApp;
    if (!tg?.initData) {
        alert("Please open the game inside Telegram.");
        return;
    }

    tapUpgradeInProgress = true;

    try {
        const response = await fetch(
            "https://zhhbzlldeghghxdrvhci.supabase.co/functions/v1/garshesp-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    initData: tg.initData,
                    action: "upgrade",
                    upgradeType: "tap"
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Upgrade failed");
        }

        coins = Number(result.coins);
        tapLevel = Number(result.tapLevel);
        capacityLevel = Number(result.capacityLevel);
        rechargeLevel = Number(result.rechargeLevel);
        energy = Number(result.energy);
        botOwned = Boolean(result.botOwned);
if (result.dailyTasks) {
    dailyTasks = {
        taps: Number(result.dailyTasks.taps || 0),
        earned: Number(result.dailyTasks.earned || 0),
        upgrades: Number(result.dailyTasks.upgrades || 0),
        claimed: {
            tap: Boolean(result.dailyTasks.claimed_tap),
            earn: Boolean(result.dailyTasks.claimed_earn),
            upgrade: Boolean(result.dailyTasks.claimed_upgrade)
        }
    };
}

renderTasks();
        updateUI();
        saveGame();

    } catch (error) {
        console.error("Tap upgrade error:", error);
        alert(error.message);
    } finally {
        tapUpgradeInProgress = false;
    }
});

// Buy Energy Capacity
let capacityUpgradeInProgress = false;

document.getElementById("buy-capacity").addEventListener("click", async () => {
    if (capacityUpgradeInProgress) return;

    const tg = window.Telegram?.WebApp;
    if (!tg?.initData) {
        alert("Please open the game inside Telegram.");
        return;
    }

    capacityUpgradeInProgress = true;

    try {
        const response = await fetch(
            "https://zhhbzlldeghghxdrvhci.supabase.co/functions/v1/garshesp-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    initData: tg.initData,
                    action: "upgrade",
                    upgradeType: "capacity"
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Upgrade failed");
        }

        coins = Number(result.coins);
        tapLevel = Number(result.tapLevel);
        capacityLevel = Number(result.capacityLevel);
        rechargeLevel = Number(result.rechargeLevel);
        energy = Number(result.energy);
        botOwned = Boolean(result.botOwned);

if (result.dailyTasks) {
    dailyTasks = {
        taps: Number(result.dailyTasks.taps || 0),
        earned: Number(result.dailyTasks.earned || 0),
        upgrades: Number(result.dailyTasks.upgrades || 0),
        claimed: {
            tap: Boolean(result.dailyTasks.claimed_tap),
            earn: Boolean(result.dailyTasks.claimed_earn),
            upgrade: Boolean(result.dailyTasks.claimed_upgrade)
        }
    };

    renderTasks();
}

        maxEnergy = 1000 + capacityLevel * 250;

        updateUI();
        saveGame();

    } catch (error) {
        console.error("Capacity upgrade error:", error);
        alert(error.message);
    } finally {
        capacityUpgradeInProgress = false;
    }
});

// Buy Energy Recharge
let rechargeUpgradeInProgress = false;

document.getElementById("buy-recharge").addEventListener("click", async () => {
    if (rechargeUpgradeInProgress) return;

    const tg = window.Telegram?.WebApp;
    if (!tg?.initData) {
        alert("Please open the game inside Telegram.");
        return;
    }

    rechargeUpgradeInProgress = true;

    try {
        const response = await fetch(
            "https://zhhbzlldeghghxdrvhci.supabase.co/functions/v1/garshesp-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    initData: tg.initData,
                    action: "upgrade",
                    upgradeType: "recharge"
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Upgrade failed");
        }

        coins = Number(result.coins);
        tapLevel = Number(result.tapLevel);
        capacityLevel = Number(result.capacityLevel);
        rechargeLevel = Number(result.rechargeLevel);
        energy = Number(result.energy);
        botOwned = Boolean(result.botOwned);
if (result.dailyTasks) {
    dailyTasks = {
        taps: Number(result.dailyTasks.taps || 0),
        earned: Number(result.dailyTasks.earned || 0),
        upgrades: Number(result.dailyTasks.upgrades || 0),
        claimed: {
            tap: Boolean(result.dailyTasks.claimed_tap),
            earn: Boolean(result.dailyTasks.claimed_earn),
            upgrade: Boolean(result.dailyTasks.claimed_upgrade)
        }
    };
}

renderTasks();
        maxEnergy = 1000 + capacityLevel * 250;

        updateUI();
        saveGame();

    } catch (error) {
        console.error("Recharge upgrade error:", error);
        alert(error.message);
    } finally {
        rechargeUpgradeInProgress = false;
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


let dailyTasks = {
    taps: 0,
    earned: 0,
    upgrades: 0,
    claimed: {
        tap: false,
        earn: false,
        upgrade: false
    }
};

function saveDailyTasks() {
    // Daily tasks are now stored on the server.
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
            completed: dailyTasks.taps >= 100
        },
        {
            id: "earn",
            button: "claim-earn",
            completed: dailyTasks.earned >= 5000
        },
        {
            id: "upgrade",
            button: "claim-upgrade",
            completed: dailyTasks.upgrades >= 1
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
    if (energy >= 1) {
       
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
        

        previousTaskLevels = {
            tap: tapLevel,
            capacity: capacityLevel,
            recharge: rechargeLevel
        };

        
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

async function claimTask(taskId) {
    if (dailyTasks.claimed[taskId]) return;

    const completed =
        taskId === "tap" ? dailyTasks.taps >= 100 :
        taskId === "earn" ? dailyTasks.earned >= 5000 :
        taskId === "upgrade" ? dailyTasks.upgrades >= 1 :
        false;

    if (!completed) return;

    const buttons = {
        tap: "claim-tap",
        earn: "claim-earn",
        upgrade: "claim-upgrade"
    };

    const button = document.getElementById(buttons[taskId]);
    button.disabled = true;

    try {
        const response = await fetch(
            "https://zhhbzlldeghghxdrvhci.supabase.co/functions/v1/garshesp-api",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    initData: tg.initData,
                    action: "claim_task",
                    taskType: taskId
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.error || "Claim failed");
        }

        coins = Number(result.coins);
        tapLevel = Number(result.tapLevel);
        capacityLevel = Number(result.capacityLevel);
        rechargeLevel = Number(result.rechargeLevel);
        energy = Number(result.energy);
        botOwned = Boolean(result.botOwned);
        maxEnergy = 1000 + capacityLevel * 250;

        if (result.dailyTasks) {
            dailyTasks = {
                taps: Number(result.dailyTasks.taps || 0),
                earned: Number(result.dailyTasks.earned || 0),
                upgrades: Number(result.dailyTasks.upgrades || 0),
                claimed: {
                    tap: Boolean(result.dailyTasks.claimed_tap),
                    earn: Boolean(result.dailyTasks.claimed_earn),
                    upgrade: Boolean(result.dailyTasks.claimed_upgrade)
                }
            };
        }

        updateUI();
        renderTasks();

    } catch (error) {
        console.error("Claim error:", error);
        alert("دریافت جایزه انجام نشد. دوباره تلاش کن.");
        renderTasks();
    }
}

document.getElementById("claim-tap").addEventListener("click", () => {
    claimTask("tap");
});

document.getElementById("claim-earn").addEventListener("click", () => {
    claimTask("earn");
});

document.getElementById("claim-upgrade").addEventListener("click", () => {
    claimTask("upgrade");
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

    if (telegramId) {
        const inviteLink =
            `https://t.me/Garshesp_Bot?startapp=ref_${telegramId}`;

        if (inviteLinkElement) {
            inviteLinkElement.textContent = inviteLink;
            inviteLinkElement.value = inviteLink;
        }

        if (copyButton) {
            copyButton.disabled = false;

            copyButton.onclick = async () => {
                try {
                    await navigator.clipboard.writeText(inviteLink);
                    copyButton.textContent = "COPIED!";
                } catch (error) {
                    console.error(error);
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

// Load player data from Supabase
coins = Number(result.coins);
tapLevel = Number(result.tapLevel);
capacityLevel = Number(result.capacityLevel);
rechargeLevel = Number(result.rechargeLevel);
energy = Number(result.energy);
botOwned = Boolean(result.botOwned);

maxEnergy = 1000 + capacityLevel * 250;

updateUI();

console.log("GARSHESP connected to Supabase!");
console.log("Server balance:", coins);

    } catch (error) {
        console.error("GARSHESP connection error:", error);
    }
})();
