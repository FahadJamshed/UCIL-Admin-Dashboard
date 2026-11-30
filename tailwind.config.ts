import type { Config } from 'tailwindcss';
const config: Config = { content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { brand: '#F5B51B', 'brand-strong': '#E3A30B', 'brand-soft': '#FFF6DC', ink: '#1C1F24' } } }, plugins: [] };
export default config;
