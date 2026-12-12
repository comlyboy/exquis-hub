import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { AuthLayoutComponent } from '@/components/AuthLayoutComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { AvatarComponent } from '@/components/ui/AvatarComponent';
import {
	getLastSignIns,
	removeLastSignIn,
	type ILastSignIn,
} from '@/database/auth.db';
import { landingPathFor } from '@/routes/route-guards';
import { loginSchema, type LoginValues } from '@/schemas/auth.schema';
import { getSession, useAuthStore } from '@/store/auth.store';
import { initUseForm } from '@/utils/initUseForm';

export function LoginPageComponent() {
	const navigate = useNavigate();
	const signIn = useAuthStore((state) => state.signIn);
	// Accounts this device remembers are read from IndexedDB, so the form waits a moment rather than flash empty fields.
	const [hasLoaded, setHasLoaded] = useState(false);
	const [rememberedAccounts, setRememberedAccounts] = useState<ILastSignIn[]>(
		[],
	);
	// The one account whose password is being asked for, once picked (or the only one remembered).
	const [activeAccount, setActiveAccount] = useState<ILastSignIn | null>(null);
	// Asked for the blank form instead of what the device remembers.
	const [wantsDifferentAccount, setWantsDifferentAccount] = useState(false);
	const { control, handleSubmit, formState, reset, setFocus } =
		initUseForm<LoginValues>({
			formSchema: loginSchema,
			defaultValues: { email: '', password: '' },
		});

	useEffect(() => {
		let isCancelled = false;
		getLastSignIns()
			.catch(() => [])
			.then((accounts) => {
				if (isCancelled) return;
				setRememberedAccounts(accounts);
				// Exactly one remembered account skips the picker and goes straight to its password.
				const soleAccount = accounts.length === 1 ? accounts[0] : undefined;
				if (soleAccount) {
					reset({ email: soleAccount.email, password: '' });
					setActiveAccount(soleAccount);
				}
				setHasLoaded(true);
			});
		return () => {
			isCancelled = true;
		};
	}, [reset]);

	useEffect(() => {
		if (activeAccount) setFocus('password');
	}, [activeAccount, setFocus]);

	const showPicker =
		!activeAccount && !wantsDifferentAccount && rememberedAccounts.length > 0;
	const canGoBackToAccounts =
		!activeAccount && wantsDifferentAccount && rememberedAccounts.length > 0;

	const selectAccount = (account: ILastSignIn) => {
		reset({ email: account.email, password: '' });
		setActiveAccount(account);
	};

	const forgetAccount = (email: string) => {
		void removeLastSignIn(email).catch(() => {});
		setRememberedAccounts((accounts) =>
			accounts.filter((account) => account.email !== email),
		);
	};

	/** "Not you?": back to the list (or the blank form when none is left), forgetting nothing. */
	const useDifferentAccount = () => {
		reset({ email: '', password: '' });
		setActiveAccount(null);
		setWantsDifferentAccount(rememberedAccounts.length < 2);
	};

	const showBlankForm = () => {
		reset({ email: '', password: '' });
		setActiveAccount(null);
		setWantsDifferentAccount(true);
	};

	const backToAccounts = () => {
		reset({ email: '', password: '' });
		setWantsDifferentAccount(false);
	};

	if (!hasLoaded) return null;

	return (
		<AuthLayoutComponent
			title={showPicker ? 'Pick an account' : 'Welcome back'}
			subtitle={
				activeAccount
					? 'Enter your password to continue.'
					: showPicker
						? 'Choose which account to continue with.'
						: 'Sign in with your work email.'
			}
		>
			{showPicker ? (
				<ul className="divide-y divide-rule overflow-hidden rounded-2xl border border-rule">
					{rememberedAccounts.map((account) => (
						<li key={account.email} className="flex items-stretch">
							<button
								type="button"
								onClick={() => selectAccount(account)}
								className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-chip"
							>
								<AvatarComponent name={account.name} tone="accent" />
								<span className="min-w-0 flex-1">
									<span className="block truncate font-medium">
										{account.name}
									</span>
									<span className="block truncate text-sm text-mute">
										{account.email}
									</span>
								</span>
							</button>
							<button
								type="button"
								onClick={() => forgetAccount(account.email)}
								aria-label={`Forget ${account.name}`}
								className="grid w-12 shrink-0 cursor-pointer place-items-center text-mute transition-colors hover:text-ink"
							>
								<span aria-hidden="true" className="text-2xl leading-none">
									&times;
								</span>
							</button>
						</li>
					))}
					<li>
						<button
							type="button"
							onClick={showBlankForm}
							className="flex w-full cursor-pointer items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-chip"
						>
							<span
								aria-hidden="true"
								className="grid size-10 shrink-0 place-items-center rounded-full border border-rule text-xl text-mute"
							>
								+
							</span>
							<span className="font-medium">Use another account</span>
						</button>
					</li>
				</ul>
			) : (
				<form
					noValidate
					onSubmit={handleSubmit(async ({ email, password }) => {
						const result = await signIn(email, password);
						if (result === 'signedIn') {
							const session = getSession();
							void navigate(session ? landingPathFor(session) : '/');
						}
						// The owner who registered but never entered the emailed code goes on to do it.
						if (result === 'unverified') {
							void navigate(`/verify-email?email=${encodeURIComponent(email)}`);
						}
					})}
				>
					{canGoBackToAccounts && (
						<button
							type="button"
							onClick={backToAccounts}
							className="mb-3 cursor-pointer text-sm font-medium text-link hover:underline"
						>
							&larr; Back to accounts
						</button>
					)}
					{activeAccount ? (
						<div className="mb-5 flex items-center gap-3 rounded-2xl border border-rule px-4 py-3">
							<AvatarComponent name={activeAccount.name} tone="accent" />
							<div className="min-w-0 flex-1">
								<p className="truncate font-medium">{activeAccount.name}</p>
								<p className="truncate text-sm text-mute">
									{activeAccount.email}
								</p>
							</div>
							<button
								type="button"
								// Pressing it must not blur the password field: the blur shows a "required" error, the
								// layout shifts, and the click would miss the button.
								onMouseDown={(event) => event.preventDefault()}
								onClick={useDifferentAccount}
								className="shrink-0 cursor-pointer text-sm font-medium text-link hover:underline"
							>
								Not you?
							</button>
						</div>
					) : (
						<FormTextInputComponent
							control={control}
							name="email"
							label="Work email"
							type="email"
							autoComplete="username"
						/>
					)}
					<FormTextInputComponent
						control={control}
						name="password"
						label="Password"
						type="password"
						autoComplete="current-password"
					/>
					<SubmitButtonComponent
						textContent={formState.isSubmitting ? 'Signing in' : 'Sign in'}
						isDisabled={!formState.isValid || formState.isSubmitting}
					/>
				</form>
			)}
			<p className="mt-5 text-center font-semibold">
				<Link to="/forgot-password" className="text-link hover:underline">
					I forgot my password
				</Link>
			</p>
			<p className="mt-3 text-center font-semibold">
				<Link to="/register" className="text-link hover:underline">
					Create an account
				</Link>
			</p>
			<p className="mt-3 text-center text-[13px] text-mute">
				Invited? Sign in with the temporary password from your invitation. You
				will choose your own next.
			</p>
		</AuthLayoutComponent>
	);
}
