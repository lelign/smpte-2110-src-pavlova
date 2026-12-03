// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
	integrations: [
		starlight({
			title: '2110 Toolkit',
			description: 'The practical reference for SMPTE ST 2110 — from SDI to IP',
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/Xpycode/2110-Toolkit' },
			],
			customCss: ['./src/styles/custom.css'],
			sidebar: [
				{
					label: 'Quick Start',
					items: [
						{ label: 'What is ST 2110?', slug: 'guides/what-is-st2110' },
						{ label: 'SDI vs IP Cheat Sheet', slug: 'guides/cheat-sheet' },
					],
				},
				{
					label: 'SDI → IP Mapping',
					items: [
						{ label: 'Signal & Transport', slug: 'mapping/signal-transport' },
						{ label: 'Audio', slug: 'mapping/audio' },
						{ label: 'Timing & Sync', slug: 'mapping/timing' },
						{ label: 'Routing & Switching', slug: 'mapping/routing' },
						{ label: 'Monitoring & Test', slug: 'mapping/monitoring' },
						{ label: 'Control & Management', slug: 'mapping/control' },
					],
				},
				{
					label: 'New in IP',
					items: [
						{ label: 'SDP Files', slug: 'new-in-ip/sdp' },
						{ label: 'Multicast & IGMP', slug: 'new-in-ip/multicast' },
						{ label: 'PTP Timing', slug: 'new-in-ip/ptp' },
						{ label: 'NMOS Discovery', slug: 'new-in-ip/nmos' },
						{ label: 'Traffic Shaping', slug: 'new-in-ip/traffic-shaping' },
						{ label: 'Network Architecture', slug: 'new-in-ip/network-architecture' },
					],
				},
				{
					label: 'Honest Comparison',
					items: [
						{ label: 'Where SDI is Simpler', slug: 'comparison/sdi-simpler' },
						{ label: 'Where IP Wins', slug: 'comparison/ip-wins' },
					],
				},
				{
					label: 'Reference',
					items: [
						{ label: 'Glossary', slug: 'reference/glossary' },
						{ label: 'Standards Map', slug: 'reference/standards-map' },
						{ label: 'Video Formats', slug: 'reference/video-formats' },
						{ label: 'Free Resources', slug: 'reference/free-resources' },
					],
				},
			],
		}),
	],
});
