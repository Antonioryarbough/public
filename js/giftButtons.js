/**
 * Gift Button System
 * Wires up the gift shop and gift sending interface
 */

import { triggerGiftReceived, getGiftInfo, updateGiftHistory } from "./giftEngine.js";
import { showMessage } from "./ui.js";

// Store unlocked gifts
let unlockedGifts = new Set();
let giftHistory = [];

export function wireGiftButtons(container = null) {
  if (!container) {
    // Initialize for the full page
    wireGiftShop();
    wireGiftManagement();
    return;
  }

  // Initialize for tab content
  wireGiftShop(container);
  wireGiftManagement(container);
}

function wireGiftShop(container = null) {
  const root = container || document;

  // Buy gift buttons
  const buyGiftBtns = root.querySelectorAll(".buy-gift-btn");
  buyGiftBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const giftId = btn.dataset.giftId;
      const stripeUrl = btn.dataset.stripeUrl;

      if (stripeUrl) {
        // Redirect to Stripe checkout
        window.location.href = stripeUrl;
      } else {
        // Unlock gift locally for testing
        unlockGift(giftId);
        showMessage(`🎁 Gift unlocked: ${giftId}`);
      }
    });
  });
}

function wireGiftManagement(container = null) {
  const root = container || document;

  // Get elements
  const recipientSelector = root.querySelector("#gift-recipient-selector");
  const giftSelector = root.querySelector("#gift-selector");
  const sendGiftBtn = root.querySelector("#send-selected-gift-btn");
  const giftHistoryDisplay = root.querySelector("#gift-history-display");
  const unlockedGiftsDisplay = root.querySelector("#unlocked-gifts-display");

  // View buttons
  const viewSentBtn = root.querySelector("#view-sent-gifts-btn");
  const viewReceivedBtn = root.querySelector("#view-received-gifts-btn");
  const viewStatsBtn = root.querySelector("#view-monthly-stats-btn");
  const viewDealsBtn = root.querySelector("#view-label-deals-btn");

  if (!giftSelector || !sendGiftBtn) return;

  // Populate gift selector when gift is selected
  giftSelector.addEventListener("change", () => {
    sendGiftBtn.disabled = !giftSelector.value || !recipientSelector.value;
  });

  // Populate recipient selector (mock data)
  if (recipientSelector) {
    recipientSelector.addEventListener("click", () => {
      if (recipientSelector.children.length <= 1) {
        // Load mock recipients
        recipientSelector.innerHTML = `
          <option value="">-- Select Recipient --</option>
          <option value="user-1">Producer</option>
          <option value="user-2">GoodDGirl</option>
          <option value="user-3">RayDEntertainment</option>
        `;
      }
    });

    recipientSelector.addEventListener("change", () => {
      if (recipientSelector.value) {
        populateGiftSelector(giftSelector);
        sendGiftBtn.disabled = !giftSelector.value;
      } else {
        giftSelector.innerHTML = '<option value="">-- Select Gift to Send --</option>';
        giftSelector.disabled = true;
        sendGiftBtn.disabled = true;
      }
    });
  }

  // Send gift button
  if (sendGiftBtn) {
    sendGiftBtn.addEventListener("click", () => {
      const recipientId = recipientSelector?.value;
      const giftId = giftSelector.value;

      if (!recipientId || !giftId) {
        showMessage("Please select both a recipient and a gift");
        return;
      }

      sendGift(giftId, recipientId, giftHistoryDisplay, unlockedGiftsDisplay);
      sendGiftBtn.disabled = true;
      giftSelector.value = "";
      recipientSelector.value = "";
    });
  }

  // View buttons
  if (viewSentBtn) {
    viewSentBtn.addEventListener("click", () => {
      displayGiftHistory("sent", giftHistoryDisplay);
    });
  }

  if (viewReceivedBtn) {
    viewReceivedBtn.addEventListener("click", () => {
      displayGiftHistory("received", giftHistoryDisplay);
    });
  }

  if (viewStatsBtn) {
    viewStatsBtn.addEventListener("click", () => {
      displayGiftStats(giftHistoryDisplay);
    });
  }

  if (viewDealsBtn) {
    viewDealsBtn.addEventListener("click", () => {
      displayLabelDeals(giftHistoryDisplay);
    });
  }

  // Update unlocked gifts display
  updateUnlockedGiftsDisplay(unlockedGiftsDisplay);
}

function unlockGift(giftId) {
  unlockedGifts.add(giftId);
  const elem = document.querySelector("#unlocked-gifts-display");
  if (elem) {
    updateUnlockedGiftsDisplay(elem);
  }
}

function updateUnlockedGiftsDisplay(displayElement) {
  if (!displayElement) return;

  if (unlockedGifts.size === 0) {
    displayElement.innerHTML = '<span class="text-sm text-gray-500">No gifts unlocked yet.</span>';
    return;
  }

  displayElement.innerHTML = "";
  unlockedGifts.forEach((giftId) => {
    const info = getGiftInfo(giftId);
    if (info) {
      const btn = document.createElement("button");
      btn.className = "px-2 py-1 rounded bg-pink-600 hover:bg-pink-700 text-white text-xs";
      btn.textContent = `${info.emoji} ${info.name}`;
      displayElement.appendChild(btn);
    }
  });
}

function populateGiftSelector(selector) {
  selector.innerHTML = '<option value="">-- Select Gift to Send --</option>';
  selector.disabled = false;

  unlockedGifts.forEach((giftId) => {
    const info = getGiftInfo(giftId);
    if (info) {
      const option = document.createElement("option");
      option.value = giftId;
      option.textContent = `${info.emoji} ${info.name} (${info.price})`;
      selector.appendChild(option);
    }
  });

  if (unlockedGifts.size === 0) {
    selector.innerHTML = '<option value="">No gifts unlocked</option>';
    selector.disabled = true;
  }
}

function sendGift(giftId, recipientId, historyDisplay, unlockedDisplay) {
  const giftInfo = getGiftInfo(giftId);
  if (!giftInfo) {
    showMessage("Invalid gift");
    return;
  }

  // Add to history
  giftHistory.push({
    giftId,
    name: giftInfo.name,
    emoji: giftInfo.emoji,
    fromUser: "You",
    toUser: recipientId,
    timestamp: new Date(),
    type: "sent"
  });

  // Play animation
  triggerGiftReceived(giftId, "You");

  // Update display
  if (historyDisplay) {
    updateGiftHistory("sent", historyDisplay);
  }

  showMessage(`✅ Gift sent! ${giftInfo.emoji} ${giftInfo.name}`);
  console.log(`🎁 Gift sent:`, { giftId, recipientId, ...giftInfo });
}

function displayGiftHistory(type, displayElement) {
  if (!displayElement) return;

  const filtered = giftHistory.filter(
    (g) => (type === "sent" ? g.type === "sent" : g.type === "received")
  );

  if (filtered.length === 0) {
    displayElement.innerHTML = `<p class="text-gray-400 text-center py-4">No ${type} gifts yet</p>`;
    return;
  }

  displayElement.innerHTML = "";
  filtered.forEach((gift) => {
    const div = document.createElement("div");
    div.className = "bg-gray-800 p-3 rounded-lg border-l-4 border-pink-500 mb-2";
    div.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-xl">${gift.emoji}</span>
        <div class="flex-1 ml-3">
          <p class="font-bold text-sm text-pink-200">${gift.name}</p>
          <p class="text-xs text-gray-400">${type === "sent" ? "To: " : "From: "} ${gift.toUser || gift.fromUser}</p>
        </div>
        <span class="text-xs text-gray-500">${gift.timestamp.toLocaleString()}</span>
      </div>
    `;
    displayElement.appendChild(div);
  });
}

function displayGiftStats(displayElement) {
  if (!displayElement) return;

  const sentCount = giftHistory.filter((g) => g.type === "sent").length;
  const receivedCount = giftHistory.filter((g) => g.type === "received").length;
  const totalValue = giftHistory.reduce((sum, g) => {
    const info = getGiftInfo(g.giftId);
    return sum + (parseInt(info?.price) || 0);
  }, 0);

  displayElement.innerHTML = `
    <div class="space-y-2 text-sm">
      <div class="bg-blue-800 p-3 rounded-lg">
        <p class="text-gray-300">Gifts Sent: <strong class="text-blue-200">${sentCount}</strong></p>
      </div>
      <div class="bg-pink-800 p-3 rounded-lg">
        <p class="text-gray-300">Gifts Received: <strong class="text-pink-200">${receivedCount}</strong></p>
      </div>
      <div class="bg-purple-800 p-3 rounded-lg">
        <p class="text-gray-300">Total Value: <strong class="text-purple-200">$${totalValue}</strong></p>
      </div>
    </div>
  `;
}

function displayLabelDeals(displayElement) {
  if (!displayElement) return;

  const totalReceived = giftHistory.filter((g) => g.type === "received").length;
  const dealThreshold = 100000;
  const milestoneMet = totalReceived >= dealThreshold;

  displayElement.innerHTML = `
    <div class="space-y-3">
      <div class="bg-yellow-800 p-4 rounded-lg border-l-4 border-yellow-500">
        <p class="font-bold text-yellow-200 mb-2">🏆 Recording Deal Milestone</p>
        <p class="text-sm text-yellow-100">Receive ${dealThreshold.toLocaleString()} total gifts to unlock:</p>
        <ul class="text-xs text-yellow-100 mt-2 ml-3 list-disc">
          <li>$100,000 Recording Deal</li>
          <li>Official Label Membership</li>
          <li>Featured Artist Status</li>
        </ul>
      </div>
      <div class="bg-gray-800 p-3 rounded-lg">
        <p class="text-sm text-gray-300">Progress: <strong class="text-white">${totalReceived.toLocaleString()}/${dealThreshold.toLocaleString()}</strong></p>
        <div class="w-full bg-gray-700 rounded-full h-2 mt-2">
          <div class="bg-green-500 h-2 rounded-full" style="width: ${Math.min((totalReceived / dealThreshold) * 100, 100)}%"></div>
        </div>
      </div>
      ${milestoneMet ? '<div class="bg-green-800 p-3 rounded-lg"><p class="text-green-200 font-bold">✅ Deal Unlocked!</p></div>' : ""}
    </div>
  `;
}

export function getGiftInfo(giftId) {
  const gifts = {
    "rose-bouquet": {
      name: "Rose Bouquet",
      emoji: "🌹",
      price: "5"
    },
    "heart-fireworks": {
      name: "Heart Fireworks",
      emoji: "💖",
      price: "10"
    },
    "champagne-toast": {
      name: "Champagne Toast",
      emoji: "🥂",
      price: "15"
    },
    "shooting-star": {
      name: "Shooting Star",
      emoji: "🌠",
      price: "20"
    }
  };
  return gifts[giftId] || null;
}

export default {
  wireGiftButtons,
  unlockGift,
  sendGift,
  getGiftInfo
};
