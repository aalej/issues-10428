const { execSync } = require("child_process");
const { readFileSync } = require("fs");

const HTTP_FUNCTION_COUNT = 2;
const FIRESTORE_FUNCTION_COUNT = 1;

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

const functionNames = []

for (const codebaseName of functionCodebases) {
    for (let i = 0; i < HTTP_FUNCTION_COUNT; i++) {
        const functionName = `helloWorldFrom${kebabCaseToPascalCase(codebaseName)}_${i.toString().padStart(2, "0")}`;
        functionNames.push(functionName);
    }
    for (let i = 0; i < FIRESTORE_FUNCTION_COUNT; i++) {
        const functionName = `makeUppercase${kebabCaseToPascalCase(codebaseName)}_${i.toString().padStart(2, "0")}`;
        functionNames.push(functionName);
    }
}

const deletedFunctions = []

for (const functionName of functionNames) {
    try {
        const output = execSync(`firebase functions:delete ${functionName} --force --project ${process.env.TEST_PROJECT_ID}`, { encoding: "utf-8", });
        console.log(`--- successfully deleted function ${functionName}:`, output);
        deletedFunctions.push(functionName);
    } catch (error) {
        const output = error.stdout;
        console.error(`--- error occurred while deleting function ${functionName}:`, output);
    }
}

console.log("Deleted functions:", deletedFunctions);