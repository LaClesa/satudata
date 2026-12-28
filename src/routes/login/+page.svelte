<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	export let form: ActionData;
</script>

<svelte:head>
	<title>Masuk — Satudata</title>
</svelte:head>

<div class="login-wrap">
	<form class="login-card" method="POST" action="?/login" use:enhance>
		<h1>Satudata</h1>
		<p class="subtitle">Masuk untuk mencatat data harian puskesmas.</p>

		{#if form?.error}
			<p class="error" role="alert">{form.error}</p>
		{/if}

		<label for="username">Nama pengguna</label>
		<input
			id="username"
			name="username"
			type="text"
			autocomplete="username"
			value={form?.username ?? ''}
			required
		/>

		<label for="password">Kata sandi</label>
		<input
			id="password"
			name="password"
			type="password"
			autocomplete="current-password"
			required
		/>

		<button type="submit">Masuk</button>
	</form>
</div>

<style>
	.login-wrap {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #f4f3ef;
		font-family: 'IBM Plex Sans', sans-serif;
	}

	.login-card {
		width: 100%;
		max-width: 360px;
		background: #ffffff;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		padding: 2rem;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	h1 {
		margin: 0;
		color: #1f1d1a;
		font-size: 1.5rem;
	}

	.subtitle {
		margin: 0 0 1rem;
		color: #5c584f;
		font-size: 0.9rem;
	}

	label {
		color: #1f1d1a;
		font-size: 0.85rem;
		margin-top: 0.5rem;
	}

	input {
		font-family: 'IBM Plex Mono', monospace;
		padding: 0.5rem;
		border: 1px solid #c7c2b8;
		border-radius: 2px;
		background: #ffffff;
		color: #1f1d1a;
		font-size: 1rem;
	}

	input:focus {
		outline: 2px solid #8a3b1f;
		outline-offset: 1px;
	}

	button {
		margin-top: 1.25rem;
		padding: 0.6rem;
		background: #8a3b1f;
		color: #ffffff;
		border: none;
		border-radius: 2px;
		font-family: 'IBM Plex Sans', sans-serif;
		font-size: 1rem;
		cursor: pointer;
	}

	button:hover {
		opacity: 0.9;
	}

	.error {
		background: #f4f3ef;
		border: 1px solid #8a3b1f;
		color: #8a3b1f;
		padding: 0.5rem;
		border-radius: 2px;
		font-size: 0.85rem;
		margin: 0;
	}
</style>
