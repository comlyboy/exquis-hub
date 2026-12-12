import { useState } from 'react';
import { useNavigate } from 'react-router';

import { AppearanceSettingsComponent } from '@/components/account/AppearanceSettingsComponent';
import { BusinessesCardComponent } from '@/components/account/BusinessesCardComponent';
import { ChangePasswordComponent } from '@/components/account/ChangePasswordComponent';
import { DiscordSettingsComponent } from '@/components/account/DiscordSettingsComponent';
import { FormSelectInputComponent } from '@/components/forms/FormSelectInputComponent';
import { FormTextareaInputComponent } from '@/components/forms/FormTextareaInputComponent';
import { FormTextInputComponent } from '@/components/forms/FormTextInputComponent';
import { SubmitButtonComponent } from '@/components/forms/SubmitButtonComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { type IUser } from '@/data/users';
import { useProductTour } from '@/hooks/useProductTour';
import { toOptions } from '@/lib/options';
import { profileSchema, type ProfileValues } from '@/schemas/upskill.schema';
import { useAlertStore } from '@/store/alert.store';
import { useAuthStore, useCurrentUser } from '@/store/auth.store';
import { useDepartmentsStore } from '@/store/departments.store';
import { useUsersStore } from '@/store/users.store';
import { initUseForm } from '@/utils/initUseForm';

function ProfileFormComponent({ user }: { user: IUser }) {
	const departments = useDepartmentsStore((state) => state.departments);
	const addDepartment = useDepartmentsStore((state) => state.addDepartment);
	const updateUser = useUsersStore((state) => state.updateUser);
	const [photoUrl, setPhotoUrl] = useState('');
	const { control, handleSubmit, formState } = initUseForm<ProfileValues>({
		formSchema: profileSchema,
		defaultValues: {
			name: user.name,
			jobTitle: user.jobTitle,
			department: user.department,
			bio: user.bio ?? '',
		},
	});

	return (
		<form
			noValidate
			onSubmit={handleSubmit((values) => {
				updateUser(user.email, values);
				useAlertStore.getState().showSuccess('Profile saved');
			})}
		>
			<label className="mb-5 flex flex-wrap items-center gap-4 text-sm text-mute">
				{photoUrl ? (
					<img
						src={photoUrl}
						alt="Your new picture"
						className="size-20 rounded-full object-cover"
					/>
				) : (
					<span
						aria-hidden="true"
						className="grid size-20 place-items-center rounded-full bg-accent text-2xl text-on-accent"
					>
						{user.name.charAt(0)}
					</span>
				)}
				<span className="flex min-w-0 flex-1 flex-col gap-1">
					Profile picture
					<input
						type="file"
						accept="image/*"
						className="w-full max-w-full"
						onChange={(event) => {
							const file = event.target.files?.[0];
							if (file) setPhotoUrl(URL.createObjectURL(file));
						}}
					/>
				</span>
			</label>
			<FormTextInputComponent
				control={control}
				name="name"
				label="Display name"
			/>
			<FormTextInputComponent
				control={control}
				name="jobTitle"
				label="Job title"
			/>
			<FormSelectInputComponent
				control={control}
				name="department"
				label="Department"
				options={toOptions(departments)}
				onCreate={async (name) => {
					const created = addDepartment(name);
					return { value: created, label: created };
				}}
				createLabel={(name) => `Add department "${name}"`}
			/>
			<FormTextareaInputComponent
				control={control}
				name="bio"
				label="Short bio"
			/>
			<SubmitButtonComponent
				textContent="Save profile"
				isDisabled={!formState.isValid}
			/>
		</form>
	);
}

export function ProfilePageComponent() {
	const navigate = useNavigate();
	const startTour = useProductTour();
	const currentUser = useCurrentUser();
	const signOut = useAuthStore((state) => state.signOut);
	const users = useUsersStore((state) => state.users);
	const user = users.find((item) => item.email === currentUser.email);
	const manager = users.find((item) => item.email === user?.managerEmail);

	return (
		<>
			<PageHeaderComponent title="Your profile">
				<ButtonComponent size="compact" onClick={() => void startTour()}>
					Take a tour
				</ButtonComponent>
				<ButtonComponent
					size="compact"
					onClick={async () => {
						await signOut();
						navigate('/login');
					}}
				>
					Sign out
				</ButtonComponent>
			</PageHeaderComponent>
			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
				<CardLayoutComponent>
					{user && <ProfileFormComponent key={user.email} user={user} />}
				</CardLayoutComponent>
				<div className="flex flex-col gap-5">
					<CardLayoutComponent>
						<h2 className="text-2xl font-light">Reporting manager</h2>
						{manager ? (
							<p>
								{manager.name}
								<br />
								<span className="text-mute">{manager.jobTitle}</span>
							</p>
						) : (
							<p className="text-mute">Not set. Ask an Admin to set one.</p>
						)}
					</CardLayoutComponent>
					<BusinessesCardComponent />
					<AppearanceSettingsComponent />
					<DiscordSettingsComponent key={currentUser.email} />
					<CardLayoutComponent>
						<h2 className="text-2xl font-light">Account</h2>
						<p className="text-mute">{currentUser.email}</p>
					</CardLayoutComponent>
					<ChangePasswordComponent />
				</div>
			</div>
		</>
	);
}
