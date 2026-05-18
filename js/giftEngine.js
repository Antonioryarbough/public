/**
 * Gift Animation Engine
 * Handles playback of gift animations (MP4 videos)
 */

export function playGiftAnimation(animationUrl, giftName = "Gift") {
  // Create overlay container
  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.top = "0";
  container.style.left = "0";
  container.style.width = "100vw";
  container.style.height = "100vh";
  container.style.pointerEvents = "none";
  container.style.display = "flex";
  container.style.alignItems = "center";
  container.style.justifyContent = "center";
  container.style.zIndex = "999999";
  container.style.background = "rgba(0, 0, 0, 0.3)";

  // Create video element
  const video = document.createElement("video");
  video.src = animationUrl;
  video.autoplay = true;
  video.playsInline = true;
  video.style.maxWidth = "70vw";
  video.style.maxHeight = "70vh";
  video.style.borderRadius = "12px";
  video.style.boxShadow = "0 0 40px rgba(255, 215, 0, 0.5)";
  video.style.pointerEvents = "auto";

  // Add click to close
  video.addEventListener("click", () => {
    container.remove();
  });

  container.appendChild(video);
  document.body.appendChild(container);

  // Auto-remove when video ends
  video.onended = () => {
    setTimeout(() => {
      if (container.parentNode) {
        container.remove();
      }
    }, 500);
  };

  // Handle errors
  video.onerror = (err) => {
    console.error("❌ Gift animation error:", err);
    container.remove();
  };

  console.log(`✅ Playing ${giftName} animation: ${animationUrl}`);
}

/**
 * Get gift display info
 */
export function getGiftInfo(giftId) {
  const gifts = {
    "rose-bouquet": {
      name: "Rose Bouquet",
      emoji: "🌹",
      price: "$5",
      animationUrl: "/assets/gifts/ROSE.mp4"
    },
    "heart-fireworks": {
      name: "Heart Fireworks",
      emoji: "💖",
      price: "$10",
      animationUrl: "/assets/gifts/HEART.mp4"
    },
    "champagne-toast": {
      name: "Champagne Toast",
      emoji: "🥂",
      price: "$15",
      animationUrl: "/assets/gifts/CHAMPAGNE.mp4"
    },
    "shooting-star": {
      name: "Shooting Star",
      emoji: "🌠",
      price: "$20",
      animationUrl: "/assets/gifts/STAR.mp4"
    }
  };

  return gifts[giftId] || null;
}

/**
 * Trigger gift received event
 */
export function triggerGiftReceived(giftId, fromUser = "Anonymous") {
  const giftInfo = getGiftInfo(giftId);
  if (!giftInfo) {
    console.error("❌ Unknown gift:", giftId);
    return;
  }

  // Play animation
  playGiftAnimation(giftInfo.animationUrl, giftInfo.name);

  // Dispatch custom event for other listeners
  window.dispatchEvent(
    new CustomEvent("gift-received", {
      detail: {
        giftId,
        giftName: giftInfo.name,
        giftEmoji: giftInfo.emoji,
        animationUrl: giftInfo.animationUrl,
        fromUser,
        timestamp: new Date()
      }
    })
  );

  console.log(`🎁 Gift received: ${giftInfo.name} from ${fromUser}`);
}

/**
 * Update gift history display
 */
export function updateGiftHistory(historyArray, displayElement) {
  if (!displayElement) return;

  displayElement.innerHTML = "";

  if (!historyArray || historyArray.length === 0) {
    displayElement.innerHTML = '<p class="text-gray-400 text-center py-4">No gifts yet</p>';
    return;
  }

  historyArray.forEach((gift) => {
    const giftDiv = document.createElement("div");
    giftDiv.className = "bg-gray-800 p-3 rounded-lg border-l-4 border-pink-500 mb-2";
    giftDiv.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-xl">${gift.emoji || "🎁"}</span>
        <div class="flex-1 ml-3">
          <p class="font-bold text-sm text-pink-200">${gift.name || "Gift"}</p>
          <p class="text-xs text-gray-400">From: ${gift.fromUser || "Anonymous"}</p>
        </div>
        <span class="text-xs text-gray-500">${gift.timestamp ? new Date(gift.timestamp).toLocaleString() : ""}</span>
      </div>
    `;
    displayElement.appendChild(giftDiv);
  });
}

export default {
  playGiftAnimation,
  getGiftInfo,
  triggerGiftReceived,
  updateGiftHistory
};
