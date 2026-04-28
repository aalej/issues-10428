const { onRequest } = require("firebase-functions/https");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");

exports.helloWorldFromMainCodebase_00 = onRequest((request, response) => {
    response.send("Hello from Firebase! From helloWorldFromMainCodebase_00 - The deploy time is 2026-04-28T15:32:01.377Z");
});

exports.helloWorldFromMainCodebase_01 = onRequest((request, response) => {
    response.send("Hello from Firebase! From helloWorldFromMainCodebase_01 - The deploy time is 2026-04-28T15:32:01.377Z");
});

exports.makeUppercaseMainCodebase_00 = onDocumentCreated("makeUppercaseMainCodebase_00/{docId}", (event) => {
    const snapshot = event.data;
    if (!snapshot) {
        logger.log("No data associated with the event");
        return;
    }

    const originalData = snapshot.data();
    const originalText = originalData.text;

    const uppercaseText = originalText.toUpperCase();

    return snapshot.ref.set({ uppercase: uppercaseText }, { merge: true });
});

