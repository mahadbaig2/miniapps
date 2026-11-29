# Tablemaker

Paste a table into the editor and style it in the live preview. Plain-text rows can use tabs or pipes to separate columns.

For text with missing separators, set `GROQ_API_KEY` in the ignored `.env.local` file or in your deployment’s server environment. The app sends those pastes to Groq to infer table boundaries. Restart the dev server after changing the key.

Run locally with `npm install` and `npm run dev`, then open [localhost:3000](http://localhost:3000).
