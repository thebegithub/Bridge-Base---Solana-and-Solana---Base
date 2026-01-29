import { existsSync, mkdirSync, writeFileSync } from "fs";
import { homedir } from "os";
import { join } from "path";
import { createKeyPairFromPrivateKeyBytes } from "@solana/keys";
import { getAddressFromPublicKey } from "@solana/addresses";

import { logger } from "@internal/logger";

export async function handleGenerateKeypair(): Promise<void> {
  try {
    logger.info("--- Generate keypair script ---");

    const privateKeyBytes = new Uint8Array(32);
    crypto.getRandomValues(privateKeyBytes);

    const { publicKey } =
      await createKeyPairFromPrivateKeyBytes(privateKeyBytes);

    const publicKeyBytes = new Uint8Array(
      await crypto.subtle.exportKey("raw", publicKey)
    );

    const fullKeypairBytes = new Uint8Array([
      ...privateKeyBytes,
      ...publicKeyBytes,
    ]);

    const address = await getAddressFromPublicKey(publicKey);

    // Ensure directory exists
    const homeDir = homedir();
    const configDir = join(homeDir, ".config", "solana");
    const keypairPath = join(configDir, "id.json");

    if (!existsSync(configDir)) {
      mkdirSync(configDir, { recursive: true });
    }

    writeFileSync(keypairPath, JSON.stringify(Array.from(fullKeypairBytes)));

    logger.success(`Keypair generated and saved to ${keypairPath}`);
    logger.info(`Address: ${address}`);
  } catch (error) {
    logger.error("Failed to generate keypair:", error);
    throw error;
  }
}
