<script lang="ts">
	import { page } from '$app/stores';
	import { setCurrentStaff } from '$lib/stores';
	import type { LayoutData } from './$types';

	export let data: LayoutData;

	$: setCurrentStaff(data.staff);
	$: isLoginPage = $page.url.pathname === '/login';

	const navItems = [
		{ href: '/entri', label: 'Entri Harian', adminOnly: false },
		{ href: '/riwayat', label: 'Riwayat', adminOnly: false },
		{ href: '/laporan', label: 'Laporan', adminOnly: false },
		{ href: '/pengaturan', label: 'Pengaturan', adminOnly: true }
	];
</script>

{#if isLoginPage}
	<slot />
{:else}
	<div class="shell">
		<header class="topbar">
			<span class="brand">Satudata</span>
			<nav>
				{#each navItems as item (item.href)}
					{#if !item.adminOnly || data.staff?.role === 'admin'}
						<a href={item.href} class:active={$page.url.pathname.startsWith(item.href)}>
							{item.label}
						</a>
					{/if}
				{/each}
			</nav>
			<div class="account">
				{#if data.staff}
					<span class="staff-name">{data.staff.name ?? data.staff.username}</span>
					<form method="POST" action="/login?/logout">
						<button type="submit">Keluar</button>
					</form>
				{:else}
					<a href="/login">Masuk</a>
				{/if}
			</div>
		</header>
		<main>
			<slot />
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
		display: flex;
		align-items: center;
		gap: 1.5rem;
		padding: 0.75rem 1.5rem;
		background: var(--surface);
		border-bottom: 1px solid var(--border);
	}

	.brand {
		font-weight: 600;
		font-size: 1.05rem;
		color: var(--text);
		font-family: var(--font-mono);
		white-space: nowrap;
	}

	nav {
		display: flex;
		gap: 0.25rem;
		flex: 1;
		flex-wrap: wrap;
	}

	nav a {
		padding: 0.4rem 0.75rem;
		border-radius: var(--radius);
		color: var(--muted);
		text-decoration: none;
		font-size: 0.9rem;
	}

	nav a:hover {
		background: var(--background);
		color: var(--text);
	}

	nav a.active {
		background: var(--background);
		color: var(--accent);
		font-weight: 500;
	}

	.account {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.9rem;
		color: var(--muted);
		white-space: nowrap;
	}

	.staff-name {
		font-family: var(--font-mono);
	}

	.account form button,
	.account > a {
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--text);
		padding: 0.35rem 0.75rem;
		font-size: 0.85rem;
		cursor: pointer;
		text-decoration: none;
	}

	.account form button:hover,
	.account > a:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	main {
		flex: 1;
		width: 100%;
		max-width: 960px;
		margin: 0 auto;
		padding: 1.5rem;
		background: var(--background);
	}
</style>
