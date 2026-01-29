#!/bin/bash

# Warna
GREEN='\033[0;32m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${CYAN}=========================================${NC}"
echo -e "${CYAN}   SCRIPT SAKTI BRIDGE: BASE <-> SOLANA  ${NC}"
echo -e "${CYAN}   (Versi REVISI: Fix Decimal 18)        ${NC}"
echo -e "${CYAN}=========================================${NC}"
echo "1. Deposit (Solana -> Base)"
echo "2. Withdraw (Base -> Solana)"
echo "-----------------------------------------"
read -p "Pilih menu (1/2): " menu

if [ "$menu" == "1" ]; then
    # --- LOGIKA DEPOSIT ---
    echo -e "\n${GREEN}[MODE DEPOSIT: SOLANA -> BASE]${NC}"
    
    read -p "Masukkan Jumlah SOL (contoh: 0.01): " AMOUNT
    read -p "Masukkan Alamat Base Tujuan (0x...): " TO_ADDR
    
    echo -e "${CYAN}Sedang memproses deposit...${NC}"
    
    cd scripts || exit
    if [ ! -f "key.json" ]; then
        echo -e "${RED}File key.json tidak ditemukan di folder scripts!${NC}"
        exit 1
    fi
    
    yarn cli sol bridge bridge-sol --amount $AMOUNT --to $TO_ADDR
    
    echo -e "${GREEN}Selesai! Cek Metamask di Base Sepolia.${NC}"

elif [ "$menu" == "2" ]; then
    # --- LOGIKA WITHDRAW ---
    echo -e "\n${GREEN}[MODE WITHDRAW: BASE -> SOLANA]${NC}"
    
    read -p "Masukkan Jumlah wSOL (contoh: 0.001): " AMOUNT
    read -p "Masukkan Alamat Solana Tujuan (Phantom): " SOL_ADDR
    
    # --- 1. KALKULATOR 18 DESIMAL (FIXED) ---
    # Kita pakai Node.js buat ngitung biar aman dari error float bash
    # Rumus: Amount * 10^18 (Wei)
    RAW_AMOUNT=$(node -e "console.log(BigInt(Number('$AMOUNT') * 1e18).toString())")
    
    echo -e "${CYAN}------------------------------------------------${NC}"
    echo -e "${CYAN}Info: Input $AMOUNT wSOL${NC}"
    echo -e "${CYAN}      Dikirim ke Contract: $RAW_AMOUNT Wei${NC}"
    echo -e "${CYAN}------------------------------------------------${NC}"

    # --- 2. KONVERSI ALAMAT KE HEX ---
    echo -e "Sedang menerjemahkan alamat Solana ke Hex..."
    
    cd scripts || exit
    
    cat <<INNEREOF > temp_convert.ts
import * as bs58 from 'bs58';
try {
  const decode = bs58.decode || (bs58 as any).default?.decode;
  if (!decode) throw new Error("Fungsi decode tidak ditemukan");
  const address = "$SOL_ADDR";
  const decoded = decode(address);
  const hex = '0x' + Buffer.from(decoded).toString('hex');
  console.log(hex);
} catch (e) {
  console.error("ERROR_CONVERSION");
}
INNEREOF

    HEX_ADDR=$(yarn -s tsx temp_convert.ts)
    rm temp_convert.ts
    
    CLEAN_HEX=$(echo "$HEX_ADDR" | tail -n 1)

    if [[ $CLEAN_HEX == *"ERROR"* ]] || [[ -z "$CLEAN_HEX" ]] || [[ $CLEAN_HEX != 0x* ]]; then
        echo -e "${RED}Gagal konversi alamat! Cek alamat Solana kamu.${NC}"
        exit 1
    fi
    
    echo -e "   Alamat Asli: $SOL_ADDR"
    echo -e "   Alamat Hex : $CLEAN_HEX"
    
    # --- 3. EKSEKUSI ---
    echo -e "${CYAN}Mengirim perintah ke Smart Contract Base...${NC}"
    
    cd ../base || exit
    
    make bridge-sol-to-solana AMOUNT=$RAW_AMOUNT TO=$CLEAN_HEX
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ SUKSES BESAR! Token wSOL dibakar & OTW ke Solana.${NC}"
    else
        echo -e "${RED}❌ MASIH GAGAL! Cek pesan error di atas.${NC}"
    fi

else
    echo "Pilihan salah, Bang."
fi
