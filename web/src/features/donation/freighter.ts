import { getNetworkDetails, isConnected, requestAccess, signTransaction } from '@stellar/freighter-api';
import { Asset, BASE_FEE, Horizon, Memo, Operation, TransactionBuilder } from '@stellar/stellar-sdk';
import type { CreatedDonation } from './api';

/** Segundos en los que la transacción firmada puede entrar a la red. */
export const PAYMENT_TIMEOUT_S = 180;

/** El donante canceló la firma: la donación se rechaza. Cualquier otro error permite reintentar. */
export class SignatureDeclined extends Error {}

export interface SignedPayment {
  hash: string;
  submit(): Promise<void>;
}

/** true si la red respondió que la transacción no se aplicó (se puede volver a firmar). */
export function wasRefused(error: unknown): boolean {
  return (error as { response?: { status?: number } }).response?.status === 400;
}

/** HU-01: arma el pago con el código en el memo y lo firma en Freighter. */
export async function signPayment(donation: CreatedDonation): Promise<SignedPayment> {
  const { destination, horizonUrl, networkPassphrase } = donation.payment;

  if (!(await isConnected()).isConnected) {
    throw new Error('No encontramos Freighter. Instala la extensión y recarga la página.');
  }
  const access = await requestAccess();
  if (access.error) throw new Error('Freighter no dio acceso a tu cuenta. Ábrelo y autoriza esta página.');

  const network = await getNetworkDetails();
  if (network.networkPassphrase !== networkPassphrase) {
    throw new Error('Cambia Freighter a Test Net: esta demo no usa dinero real.');
  }
  if (access.address === destination) {
    throw new Error('Freighter está usando la cuenta de la fundación. Elige una cuenta de donante distinta.');
  }

  const server = new Horizon.Server(horizonUrl);
  const account = await server.loadAccount(access.address).catch(() => {
    throw new Error('Tu cuenta no tiene fondos en testnet. Fondéala con Friendbot.');
  });
  const transaction = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase })
    .addOperation(Operation.payment({ destination, asset: Asset.native(), amount: donation.amountXlm }))
    .addMemo(Memo.text(donation.memoCode))
    .setTimeout(PAYMENT_TIMEOUT_S)
    .build();

  const signature = await signTransaction(transaction.toXDR(), { networkPassphrase, address: access.address });
  if (signature.error) {
    const { code, message } = signature.error;
    if (code === -4 || /declined|rejected/i.test(message)) throw new SignatureDeclined();
    throw new Error(`Freighter no pudo firmar: ${message}`);
  }
  const signed = TransactionBuilder.fromXDR(signature.signedTxXdr, networkPassphrase);

  return {
    hash: Array.from(signed.hash(), (byte) => byte.toString(16).padStart(2, '0')).join(''),
    submit: async () => {
      await server.submitTransaction(signed);
    },
  };
}
