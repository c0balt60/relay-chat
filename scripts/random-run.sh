# Start Vite on a random port and pass it to Tauri
cd ../src-tauri || exit
PORT=$((3000 + RANDOM % 1000))
cargo tauri dev --config "{\"build\": {\"devUrl\": \"http://localhost:$PORT\"}}"

cd .. || exit
pnpm dev
