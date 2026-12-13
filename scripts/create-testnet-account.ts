// Crea la cuenta receptora de la fundación en testnet y la fondea con Friendbot.
// La clave secreta no se guarda ni se imprime: la app solo recibe pagos.
import { Keypair } from '@stellar/stellar-sdk';

const publicKey = Keypair.random().publicKey();
const response = await fetch(`https://friendbot.stellar.org?addr=${publicKey}`);
if (!response.ok) throw new Error(`Friendbot respondió ${response.status}`);

console.log('Cuenta creada en testnet. Agrega esta línea a tu archivo .env:');
console.log(`VITE_FOUNDATION_PUBLIC_KEY=${publicKey}`);
