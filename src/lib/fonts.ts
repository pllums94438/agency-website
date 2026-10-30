import { Geist, Geist_Mono } from 'next/font/google';

// §7 placeholder fonts. Shared by the (frontend) layout and global-not-found, which bypasses layouts.
const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });

export const fontVariables = `${geistSans.variable} ${geistMono.variable}`;
