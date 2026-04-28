ONLY=$(node -e "import { readFileSync } from 'fs'; const firebaseConfig = JSON.parse(readFileSync('firebase.json')); console.log(firebaseConfig.functions.map(f => 'functions:' + f.codebase).join(','))")
echo "deploying only: $ONLY"
firebase deploy --force --only "$ONLY" --project "$TEST_PROJECT_ID"