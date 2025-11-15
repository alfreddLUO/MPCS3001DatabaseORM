import { initCommand } from "./commands/init";
import { fullLoadCommand } from "./commands/fullLoad";
import { incrementalCommand } from "./commands/incremental";
import { validateCommand } from "./commands/validate";

async function main() {
    const cmd = process.argv[2];

    if (cmd === "init") {
        await initCommand();
    } else if (cmd === "full-load") {
        await fullLoadCommand();
    } else if (cmd === "incremental") {
        await incrementalCommand();
    } else if (cmd === "validate") {
        await validateCommand();
    } else {
        console.log("Usage: node dist/cli.js [init|full-load|incremental|validate]");
    }

    process.exit(0);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});