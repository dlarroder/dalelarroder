interface UsesSection {
	title: string;
	items: { name: string; url: string; note: string }[];
}

export const usesSections: UsesSection[] = [
	{
		title: 'editor',
		items: [
			{
				name: 'Cursor',
				url: 'https://cursor.com/',
				note: 'with a giant pile of extensions.',
			},
			{
				name: 'Tokyo Night',
				url: 'https://marketplace.visualstudio.com/items?itemName=enkia.tokyo-night',
				note: 'theme.',
			},
		],
	},
	{
		title: 'terminal',
		items: [
			{
				name: 'Hyper',
				url: 'https://hyper.is/',
				note: 'on Ubuntu and Mac.',
			},
			{
				name: 'Windows Terminal',
				url: 'https://www.microsoft.com/en-us/p/windows-terminal/9n0dx20hk701',
				note: 'on Windows, with stock oh-my-zsh.',
			},
		],
	},
	{
		title: 'apps',
		items: [
			{
				name: 'Brave',
				url: 'https://brave.com/',
				note: 'browsing and development.',
			},
			{
				name: 'Postman',
				url: 'https://www.postman.com/',
				note: 'API work, along with Insomnia.',
			},
			{
				name: 'Figma',
				url: 'https://www.figma.com/',
				note: 'mainly for inspecting designs.',
			},
			{
				name: 'Slack',
				url: 'https://slack.com/',
				note: 'messages and calls, along with Discord.',
			},
			{
				name: 'Linear',
				url: 'https://linear.app/',
				note: 'issues, with Notion for notes.',
			},
			{
				name: 'Spotify',
				url: 'https://www.spotify.com/ph-en/',
				note: 'music.',
			},
		],
	},
	{
		title: 'desk',
		items: [
			{
				name: 'Mac Mini',
				url: 'https://www.apple.com/ph/shop/buy-mac/mac-mini/apple-m4-pro-chip-with-12-core-cpu-16-core-gpu-24gb-memory-512gb',
				note: 'M4 Pro, 64GB, 512GB.',
			},
			{
				name: 'MacBook Pro',
				url: 'https://www.apple.com/ph/shop/buy-mac/macbook-pro/16-inch',
				note: '16-inch, M1 Pro.',
			},
			{
				name: 'Asus TUF Gaming VG27AQ',
				url: 'https://www.asus.com/Displays-Desktops/Monitors/TUF-Gaming/TUF-Gaming-VG27AQ/',
				note: 'monitor.',
			},
		],
	},
	{
		title: 'pc',
		items: [
			{
				name: 'Ryzen 7 7700',
				url: 'https://www.amd.com/en/products/apu/amd-ryzen-7-7700',
				note: 'processor.',
			},
			{
				name: 'RTX 4070',
				url: 'https://www.msi.com/Graphics-Card/GeForce-RTX-4070-VENTUS-2X-12G-OC',
				note: 'MSI Ventus, 12GB.',
			},
			{
				name: 'MSI B650 Tomahawk',
				url: 'https://www.msi.com/Motherboard/MAG-B650-TOMAHAWK-WIFI',
				note: 'motherboard.',
			},
			{
				name: 'Corsair Dominator Platinum',
				url: 'https://www.corsair.com/us/en/Categories/Products/Memory/DOMINATOR-PLATINUM-RGB-DDR5-Memory---Black/p/CMT32GX5M2B5200C38',
				note: '32GB, 5200MHz.',
			},
			{
				name: 'NZXT Kraken Z63',
				url: 'https://nzxt.com/product/kraken-z63-rgb',
				note: 'cooler, black.',
			},
			{
				name: 'Lian Li O11 Dynamic Mini',
				url: 'https://lian-li.com/product/o11-dynamic-mini/',
				note: 'case, Der8auer Edition.',
			},
		],
	},
	{
		title: 'sound',
		items: [
			{
				name: 'SteelSeries Arctis 7',
				url: 'https://steelseries.com/gaming-headsets/arctis-7',
				note: 'gaming.',
			},
			{
				name: 'Sony WH-1000XM4',
				url: 'https://www.sony.com.ph/electronics/headband-headphones/wh-1000xm4',
				note: 'for chillin.',
			},
			{
				name: 'AirPods Pro',
				url: 'https://www.apple.com/ph/airpods-pro/',
				note: 'main earbuds.',
			},
		],
	},
	{
		title: 'keyboards',
		items: [
			{
				name: 'GMMK Pro',
				url: 'https://www.pcgamingrace.com/products/glorious-gmmk-pro-75-barebone-black',
				note: 'lubed and filmed Gazzew Boba U4T, Durock V2 stabilizers, Milkyway CMM BOW keycaps.',
			},
			{
				name: 'Keychron V1',
				url: 'https://www.keychron.com/products/keychron-v1-qmk-via-custom-mechanical-keyboard',
				note: 'Keychron K Pro Brown, the rest stock.',
			},
			{
				name: 'WEIKAV Sugar65',
				url: 'https://mechkeys.com/products/weikav-sugar65-aluminium-alloy-keyboard-kit?variant=44568168693983',
				note: 'Cotton Candy switches, Honeydew Melon keycaps.',
			},
			{
				name: 'WOBKEY Rainy 75',
				url: 'https://www.wobkey.com/products/rainy75',
				note: 'all stock.',
			},
		],
	},
];
