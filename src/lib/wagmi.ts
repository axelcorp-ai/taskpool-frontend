import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { base, baseSepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'TaskPool',
  projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID || 'taskpool-dev',
  chains: [base, baseSepolia],
  ssr: true,
});
