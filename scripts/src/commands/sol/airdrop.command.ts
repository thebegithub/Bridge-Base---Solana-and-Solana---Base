import { Command } from "commander";
import { z } from "zod";

import { handleAirdrop } from "./airdrop.handler";

export const airdropCommand = new Command("airdrop")
    .description("Request an airdrop of SOL")
    .option("-a, --amount <amount>", "Amount of SOL to airdrop", "1")
    .option("-t, --to <address>", "Address to airdrop to")
    .action(async (options) => {
        await handleAirdrop(options);
    });
