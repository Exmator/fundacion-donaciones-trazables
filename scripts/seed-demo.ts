// Carga los datos ficticios de la demo con pagos reales en testnet.
// Uso: npm run demo:seed   (con docker compose arriba y la base sin donaciones)
// Todas las personas, empresas, documentos y correos son inventados.
import { Asset, BASE_FEE, Horizon, Keypair, Memo, Operation, TransactionBuilder } from '@stellar/stellar-sdk';

const API = process.env.API_URL ?? 'http://localhost:3000';

interface Seed {
  donor: { name: string; documentId: string; personType: 'NATURAL' | 'JURIDICA'; email: string };
  amountXlm: string;
  /** 'pendiente' no paga; 'rechazada' desiste. Sin valor, paga en testnet. */
  outcome?: 'pendiente' | 'rechazada';
  allocations?: [projectId: string, amountXlm: string][];
}

const maria = {
  name: 'María Fernanda Ríos',
  documentId: '1000000101',
  personType: 'NATURAL' as const,
  email: 'maria.rios@example.com',
};

// Se crean en este orden; el tablero muestra primero la más reciente.
const SEEDS: Seed[] = [
  {
    donor: { name: 'Julián Herrera', documentId: '1000000606', personType: 'NATURAL', email: 'julian.herrera@example.com' },
    amountXlm: '60',
    outcome: 'rechazada',
  },
  {
    donor: { name: 'Valentina Cruz', documentId: '1000000505', personType: 'NATURAL', email: 'valentina.cruz@example.com' },
    amountXlm: '20',
    outcome: 'pendiente',
  },
  {
    donor: { name: 'Andrés Felipe Gómez', documentId: '1000000303', personType: 'NATURAL', email: 'andres.gomez@example.com' },
    amountXlm: '45',
    allocations: [['servicios-adicionales', '45']],
  },
  {
    donor: { name: 'Ferretería La Sabana S.A.S.', documentId: '900000404', personType: 'JURIDICA', email: 'contacto@lasabana.example.com' },
    amountXlm: '150',
  },
  {
    donor: { name: 'Panadería El Trigal S.A.S.', documentId: '900000202', personType: 'JURIDICA', email: 'pagos@eltrigal.example.com' },
    amountXlm: '300',
    allocations: [['servicios-arriendo', '180'], ['salarios', '60']],
  },
  { donor: maria, amountXlm: '120', allocations: [['salarios', '70'], ['seguridad-social', '50']] },
  { donor: maria, amountXlm: '35' }, // queda sin asignar para repartirla en vivo
];

let cookie = '';

async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${API}/api${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), cookie },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
  cookie = response.headers.get('set-cookie')?.split(';')[0] ?? cookie;
  return (await response.json()) as T;
}

interface Registered {
  id: string;
  memoCode: string;
  payment: { destination: string; horizonUrl: string; networkPassphrase: string };
}

async function pay(donor: Keypair, { memoCode, payment }: Registered, amount: string): Promise<string> {
  const server = new Horizon.Server(payment.horizonUrl);
  const transaction = new TransactionBuilder(await server.loadAccount(donor.publicKey()), {
    fee: BASE_FEE,
    networkPassphrase: payment.networkPassphrase,
  })
    .addOperation(Operation.payment({ destination: payment.destination, asset: Asset.native(), amount }))
    .addMemo(Memo.text(memoCode))
    .setTimeout(180)
    .build();
  transaction.sign(donor);
  return (await server.submitTransaction(transaction)).hash;
}

const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
if (!email || !password) throw new Error('Define ADMIN_EMAIL y ADMIN_PASSWORD en .env');
await api('/admin/login', { email, password });
if ((await api<unknown[]>('/admin/donations')).length > 0) {
  throw new Error('La base ya tiene donaciones: no se mezclan con los datos de la demo');
}

// Las wallets se fondean antes de registrar nada: si Friendbot falla, no quedan datos a medias.
const wallets = new Map<string, Keypair>();
for (const { donor, outcome } of SEEDS) {
  if (outcome || wallets.has(donor.documentId)) continue;
  const wallet = Keypair.random();
  const funded = await fetch(`https://friendbot.stellar.org?addr=${wallet.publicKey()}`);
  if (!funded.ok) throw new Error(`Friendbot respondió ${funded.status}`);
  wallets.set(donor.documentId, wallet);
}

for (const { donor, amountXlm, outcome, allocations = [] } of SEEDS) {
  const donation = await api<Registered>('/donations', { ...donor, amountXlm });
  if (outcome === 'rechazada') await api(`/donations/${donation.id}/reject`, {});
  if (!outcome) {
    const txHash = await pay(wallets.get(donor.documentId)!, donation, amountXlm);
    await api(`/donations/${donation.id}/confirm`, { txHash });
    for (const [projectId, amount] of allocations) {
      await api(`/admin/donations/${donation.id}/allocations`, { projectId, amountXlm: amount });
    }
  }
  console.log(`${donor.name}: ${amountXlm} XLM ${outcome ?? 'recibida'}`);
}
console.log('Datos de la demo cargados.');
