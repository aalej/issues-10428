const { readFileSync, writeFileSync } = require("fs");

const HTTP_FUNCTION_COUNT = 2;

const firebaseConfig = JSON.parse(readFileSync("firebase.json"));
const functionCodebases = firebaseConfig.functions.map((f) => f.codebase);

function kebabCaseToPascalCase(str) {
    const parts = str.split("-");
    let pascalCase = "";
    for (let i = 0; i < parts.length; i++) {
        pascalCase += parts[i].charAt(0).toUpperCase() + parts[i].slice(1);
    }
    return pascalCase;
}

async function main() {
    for (const codebaseName of functionCodebases) {
        const URL_TEMPLATE = "https://us-central1-{{PROJECT_ID}}.cloudfunctions.net/{{FUNCTION_NAME}}";
        for (let i = 0; i < HTTP_FUNCTION_COUNT; i++) {
            const functionName = `helloWorldFrom${kebabCaseToPascalCase(codebaseName)}_${i.toString().padStart(2, "0")}`;
            const url = URL_TEMPLATE.replace("{{PROJECT_ID}}", process.env.TEST_PROJECT_ID).replace("{{FUNCTION_NAME}}", functionName);
            const res = await fetch(url);
            const text = await res.text();

            const expectedResponse = `Hello from Firebase! From ${functionName}`

            if (text !== expectedResponse) {
                console.error(`Unexpected response from ${functionName}: ${text}`);
                throw Error("BRUH")
            } else {
                console.log(`Received expected response from ${functionName}: ${text}`);
            }
        }
    }
}

main()