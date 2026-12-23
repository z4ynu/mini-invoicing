import { createApp } from "./app";
import { createDb } from "./db";

const PORT = 3001;
const app = createApp(await createDb());
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
