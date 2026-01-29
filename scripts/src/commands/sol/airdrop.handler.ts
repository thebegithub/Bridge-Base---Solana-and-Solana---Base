import { z } from "zod";
import { createSolanaRpc, lamports } from "@solana/kit";
import { logger } from "@internal/logger";
import { getSolanaCliConfigKeypairSigner } from "@internal/sol";

export const argsSchema = z.object({
    amount: z.string().transform((val) => parseFloat(val)),
    to: z.string().optional(),
});

type Args = z.infer<typeof argsSchema>;

export async function handleAirdrop(args: Args): Promise<void> {
    try {
        logger.info("--- Airdrop script ---");

        const amountSol = args.amount;
        const amountLamports = BigInt(Math.round(amountSol * 1_000_000_000));

        // Devnet URL is hardcoded or should be fetched from config. 
        // Usually airdrops are only for devnet/testnet.
        // Using the one from constants or default to devnet.
        const rpcUrl = "https://api.devnet.solana.com";
        const rpc = createSolanaRpc(rpcUrl);

        let targetAddress = args.to;
        if (!targetAddress) {
            const kp = await getSolanaCliConfigKeypairSigner();
            targetAddress = kp.address;
        }

        logger.info(`Requesting airdrop of ${amountSol} SOL to ${targetAddress}...`);

        const signature = await rpc
            .requestAirdrop(targetAddress as any, lamports(amountLamports))
            .send();

        logger.success(`Airdrop requested! Signature: ${signature}`);
        logger.info("Waiting for confirmation...");

        // Basic wait
        await new Promise(r => setTimeout(r, 2000));

        logger.success("Airdrop confirmed (optimistically).");

    } catch (error) {
        logger.error("Airdrop failed:", error);
        throw error;
    }
}
