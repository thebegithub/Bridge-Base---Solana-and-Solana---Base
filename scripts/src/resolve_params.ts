import bs58 from "bs58";
const { decode } = bs58;

// Parse args or env
const solanaAddr = process.argv[2] || process.env.SOLANA_SOL_RECEIVER || process.env.SOLANA_PRIVATE_KEY;

if (!solanaAddr) {
    console.error("Please provide a Solana address as argument or set SOLANA_SOL_RECEIVER in .env");
    process.exit(1);
}

// Attempt to decode
try {
    // If it's a private key (array-like string or base58), we might need to derive address, 
    // but for now let's assume the user passes the ADDRESS or the config has the ADDRESS.
    // The user's previous input was an address: 1FnVFKCsu9eLw9tQmw93KQfWLxN4fkRSAsMqe7L7CHb

    // Just decode base58
    const decoded = decode(solanaAddr);
    // Convert to hex
    const hex = "0x" + Buffer.from(decoded).toString("hex");

    console.log("\n--- SOLANA ADDRESS CONVERSION ---");
    console.log(`Original: ${solanaAddr}`);
    console.log(`Bytes32:  ${hex}`);
    console.log("\nAdd this to your .env file:");
    console.log(`SOLANA_SOL_RECEIVER=${hex}`);
} catch (e) {
    console.error("Failed to decode address:", e);
}
