import { FaBitcoin, FaDiscord, FaEnvelope, FaFacebook, FaGithub, FaGlobe, FaInstagram, FaKickstarterK, FaLinkedin, FaPaypal, FaPinterest, FaReddit, FaSnapchat, FaSoundcloud, FaSpotify, FaSteam, FaTelegram, FaThreads, FaTiktok, FaTwitch, FaXTwitter, FaYoutube } from 'react-icons/fa6';
import { SiRoblox } from 'react-icons/si';

export const PLATFORM = {
  discord: ['Discord', FaDiscord, '#5865f2'], instagram: ['Instagram', FaInstagram, '#e1306c'], tiktok: ['TikTok', FaTiktok, '#ffffff'], youtube: ['YouTube', FaYoutube, '#ff0000'],
  x: ['X', FaXTwitter, '#ffffff'], github: ['GitHub', FaGithub, '#ffffff'], spotify: ['Spotify', FaSpotify, '#1db954'], steam: ['Steam', FaSteam, '#ffffff'], roblox: ['Roblox', SiRoblox, '#ffffff'],
  twitch: ['Twitch', FaTwitch, '#9146ff'], kick: ['Kick', FaKickstarterK, '#53fc18'], facebook: ['Facebook', FaFacebook, '#1877f2'], telegram: ['Telegram', FaTelegram, '#26a5e4'], snapchat: ['Snapchat', FaSnapchat, '#fffc00'],
  reddit: ['Reddit', FaReddit, '#ff4500'], pinterest: ['Pinterest', FaPinterest, '#e60023'], paypal: ['PayPal', FaPaypal, '#009cde'], soundcloud: ['SoundCloud', FaSoundcloud, '#ff5500'], linkedin: ['LinkedIn', FaLinkedin, '#0a66c2'],
  threads: ['Threads', FaThreads, '#ffffff'], bitcoin: ['Bitcoin', FaBitcoin, '#f7931a'], email: ['Email', FaEnvelope, '#ffffff'], website: ['Website', FaGlobe, '#ffffff'],
} as const;
export const platformInfo = (p: string) => PLATFORM[p as keyof typeof PLATFORM] ?? PLATFORM.website;
