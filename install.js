/**
 * Progressive Web App (PWA) Install Prompt Controller
 * Handles beforeinstallprompt events and controls Material Design 3 install banners
 */

let deferredInstallPrompt = null;

// Listen for beforeinstallprompt event from browser
window.addEventListener("beforeinstallprompt", (event) => {
  console.log("[PWA Install] beforeinstallprompt event fired!");
  
  // Prevent default browser install banner/bar
  event.preventDefault();
  
  // Save event for later execution
  deferredInstallPrompt = event;
  
  // Display the MD3-style Custom Install Banner
  const installBanner = document.getElementById("pwa-install-banner");
  if (installBanner) {
    installBanner.classList.remove("hidden");
    installBanner.classList.add("flex");
  }
});

// Attach event listeners when DOM is loaded
window.addEventListener("DOMContentLoaded", () => {
  const installBtn = document.getElementById("pwa-install-btn");
  if (installBtn) {
    installBtn.addEventListener("click", async () => {
      if (!deferredInstallPrompt) return;
      
      console.log("[PWA Install] User triggered installation");
      
      // Trigger browser install popup
      deferredInstallPrompt.prompt();
      
      // Wait for user reaction
      const choiceResult = await deferredInstallPrompt.userChoice;
      console.log(`[PWA Install] User choice response: ${choiceResult.outcome}`);
      
      // Reset deferred prompt variable
      deferredInstallPrompt = null;
      
      // Hide banner as user reacted
      dismissInstallBanner();
    });
  }
});

// Function to dismiss install banner manually
window.dismissInstallBanner = function() {
  const installBanner = document.getElementById("pwa-install-banner");
  if (installBanner) {
    installBanner.classList.add("hidden");
    installBanner.classList.remove("flex");
  }
};

// Listen for successful appinstalled event
window.addEventListener("appinstalled", (event) => {
  console.log("[PWA Install] Application successfully installed!");
  
  // Clear deferred install prompt
  deferredInstallPrompt = null;
  
  // Auto-hide install banner
  dismissInstallBanner();
  
  // Trigger modern notification
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("LVS Soundbox Installed", {
      body: "LVS Soundbox is now running in native standalone standalone app mode with offline capabilities.",
      icon: "https://img.icons8.com/fluency/192/000000/speaker.png"
    });
  }
});
