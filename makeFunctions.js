const { readFileSync, writeFileSync } = require("fs");

const HTTP_FUNCTION_COUNT = 2;
const FIRESTORE_FUNCTION_COUNT = 1;

const firebaseConfig = JSON.parse(readFileSync("firebase.json"));
const codebaseSourceMap = Object.fromEntries(firebaseConfig.functions.map((f) => [f.codebase, f.source]));
const functionCodebases = firebaseConfig.functions.map((f) => f.codebase);
const currentTime = new Date().toISOString();

function kebabCaseToPascalCase(str) {
    const parts = str.split("-");
    let pascalCase = "";
    for (let i = 0; i < parts.length; i++) {
        pascalCase += parts[i].charAt(0).toUpperCase() + parts[i].slice(1);
    }
    return pascalCase;
}

for (const codebaseName of functionCodebases) {
    let template = `const { onRequest } = require("firebase-functions/https");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");\n\n`;

    for (let i = 0; i < HTTP_FUNCTION_COUNT; i++) {
        const functionName = `helloWorldFrom${kebabCaseToPascalCase(codebaseName)}_${i.toString().padStart(2, "0")}`;
        template += `exports.${functionName} = onRequest((request, response) => {\n`;
        template += `    response.send("Hello from Firebase! From ${functionName} - The deploy time is ${currentTime}");\n`;
        template += `});\n\n`;
    }
    for (let i = 0; i < FIRESTORE_FUNCTION_COUNT; i++) {
        const functionName = `makeUppercase${kebabCaseToPascalCase(codebaseName)}_${i.toString().padStart(2, "0")}`;
        template += `exports.${functionName} = onDocumentCreated("${functionName}/{docId}", (event) => {`;
        template += `
    const snapshot = event.data;
    if (!snapshot) {
        logger.log("No data associated with the event");
        return;
    }

    const originalData = snapshot.data();
    const originalText = originalData.text;

    const uppercaseText = originalText.toUpperCase();

    return snapshot.ref.set({ uppercase: uppercaseText }, { merge: true });
});\n\n`;
    }

    const source = codebaseSourceMap[codebaseName];
    writeFileSync(`${source}/index.js`, template);
}
