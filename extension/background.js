chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "checkTruthGuard",
        title: "Check with TruthGuard AI",
        contexts: ["selection"]
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "checkTruthGuard") {
        const selectedText = info.selectionText;
        
        // Save text to storage so popup can read it
        chrome.storage.local.set({ truthGuardText: selectedText }, () => {
            // Because Manifest V3 blocks opening popups programmatically from context menu easily,
            // we will open the popup.html in a new small window for instant feedback
            chrome.windows.create({
                url: chrome.runtime.getURL("popup.html"),
                type: "popup",
                width: 400,
                height: 500
            });
        });
    }
});
