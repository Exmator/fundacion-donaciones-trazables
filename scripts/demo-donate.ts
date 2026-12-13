// Prueba de punta a punta sin navegador: registra, paga en testnet y confirma.
// Uso: npm run demo:donate            (contra la API en http://localhost:3000)
//      npm run demo:donate -- --sin-confirmar   (deja que la confirme el vigilante)
import { Asset, BASE_FEE, Horizon, Keypair, Memo, Operation, TransactionBuilder } from '@stellar/stellar-sdk';

const API = process.env.API_URL ?? 'http://localhost:3000';

async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API}/api${path}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
  return (await response.json()) as T;
}

interface Donation {
  id: string;
  memoCode: string;
  amountXlm: string;
  status: string;
  payment: { destination: string; horizonUrl: string; networkPassphrase: string };
}

const donation = await api<Donation>('/donations', {
  name: 'Donante de Prueba',
  documentId: '1000000001',
  personType: 'NATURAL',
  email: 'donante@example.com',
  amountXlm: '2.5',
});
console.log(`Registrada ${donation.memoCode} (${donation.status})`);

const donor = Keypair.random();
const funded = await fetch(`https://friendbot.stellar.org?addr=${donor.publicKey()}`);
if (!funded.ok) throw new Error(`Friendbot respondió ${funded.status}`);

const { destination, horizonUrl, networkPassphrase } = donation.payment;
const server = new Horizon.Server(horizonUrl);
const transaction = new TransactionBuilder(await server.loadAccount(donor.publicKey()), {
  fee: BASE_FEE,
  networkPassphrase,
})
  .addOperation(Operation.payment({ destination, asset: Asset.native(), amount: donation.amountXlm }))
  .addMemo(Memo.text(donation.memoCode))
  .setTimeout(180)
  .build();
transaction.sign(donor);
const { hash } = await server.submitTransaction(transaction);
console.log(`Pago enviado: https://stellar.expert/explorer/testnet/tx/${hash}`);

let status: string;
if (process.argv.includes('--sin-confirmar')) {
  status = donation.status;
  for (let i = 0; i < 12 && status !== 'RECIBIDA'; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    ({ status } = await api<Donation>(`/donations/${donation.id}`));
  }
} else {
  ({ status } = await api<Donation>(`/donations/${donation.id}/confirm`, { txHash: hash }));
}
console.log(`Estado final: ${status}`);
if (status !== 'RECIBIDA') process.exit(1);

type Delivery = { number: string; status: string } | null;
let certificate = null as Delivery;
for (let i = 0; i < 20 && certificate?.status !== 'ENVIADO'; i++) {
  await new Promise((resolve) => setTimeout(resolve, 2000));
  ({ certificate } = await api<{ certificate: Delivery }>(`/donations/${donation.id}`));
}
console.log(`Certificado ${certificate?.number}: ${certificate?.status}`);
if (certificate?.status !== 'ENVIADO') process.exit(1);
