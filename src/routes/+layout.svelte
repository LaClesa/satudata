<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/stores';
	import { setCurrentStaff } from '$lib/stores';
	import type { LayoutData } from './$types';
	import ClipboardList from 'lucide-svelte/icons/clipboard-list';
	import History from 'lucide-svelte/icons/history';
	import FileBarChart2 from 'lucide-svelte/icons/file-bar-chart-2';
	import Settings from 'lucide-svelte/icons/settings';
	import LogOut from 'lucide-svelte/icons/log-out';
	import LogIn from 'lucide-svelte/icons/log-in';
	import UserIcon from 'lucide-svelte/icons/user';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();

	$effect(() => {
		setCurrentStaff(data.staff);
	});

	// Signing in and first-admin setup stand alone: the app's tabs mean nothing
	// to someone who is not signed in yet, and each route styles its own
	// centred surface to match the shared shell's visual language.
	let standalone = $derived(
		!data.staff || $page.url.pathname === '/login' || $page.url.pathname === '/setup'
	);

	const navItems = [
		{ href: '/entri', label: 'Entri Harian', icon: ClipboardList, adminOnly: false },
		{ href: '/riwayat', label: 'Riwayat', icon: History, adminOnly: false },
		{ href: '/laporan', label: 'Laporan', icon: FileBarChart2, adminOnly: false },
		{ href: '/pengaturan', label: 'Pengaturan', icon: Settings, adminOnly: true }
	];
</script>

{#if standalone}
	{@render children()}
{:else}
	<div class="shell">
		<header class="topbar">
			<div class="topbar-row">
				<span class="brand">Satudata</span>
				<div class="account">
					{#if data.staff}
						<span class="staff-name">
							<UserIcon size={14} />
							{data.staff.name ?? data.staff.username}
						</span>
						<form method="POST" action="/login?/logout">
							<button type="submit" class="btn-plain">
								<LogOut size={14} />
								Keluar
							</button>
						</form>
					{:else}
						<a href="/login" class="btn-plain">
							<LogIn size={14} />
							Masuk
						</a>
					{/if}
				</div>
			</div>
			<nav class="tabs">
				{#each navItems as item (item.href)}
					{#if !item.adminOnly || data.staff?.role === 'admin'}
						<a
							href={item.href}
							class={['tab', { active: $page.url.pathname.startsWith(item.href) }]}
						>
							<item.icon size={16} />
							<span>{item.label}</span>
						</a>
					{/if}
				{/each}
			</nav>
		</header>
		<main>
			{@render children()}
		</main>
	</div>
{/if}

<style>
	.shell {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.topbar {
		background: var(--surface);
		box-shadow: var(--elevation);
		border-bottom: 1px solid var(--border);
	}

	.topbar-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-3) 0;
		max-width: 1100px;
		margin: 0 auto;
	}

	.brand {
		font-family: var(--font-mono);
		font-weight: 500;
		font-size: var(--text-md);
		color: var(--accent);
		white-space: nowrap;
	}

	.account {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--text-xs);
		color: var(--muted);
		white-space: nowrap;
	}

	.staff-name {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		font-family: var(--font-mono);
	}

	.btn-plain {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--text);
		padding: var(--space-1) var(--space-2);
		min-height: 44px;
		font-size: var(--text-xs);
		cursor: pointer;
		text-decoration: none;
	}

	.btn-plain:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	.btn-plain:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	.tabs {
		display: flex;
		gap: var(--space-1);
		flex-wrap: wrap;
		max-width: 1100px;
		margin: 0 auto;
		padding: 0 var(--space-3);
	}

	.tab {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: var(--space-2) var(--space-2);
		min-height: 44px;
		border-bottom: 2px solid transparent;
		color: var(--muted);
		text-decoration: none;
		font-size: var(--text-sm);
	}

	.tab:hover {
		color: var(--text);
		background: var(--background);
	}

	.tab:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
	}

	.tab.active {
		color: var(--accent);
		border-bottom-color: var(--accent);
		font-weight: 500;
	}

	main {
		flex: 1;
		width: 100%;
		background: var(--background);
		padding: var(--space-4) var(--space-3) var(--space-5);
	}
</style>
