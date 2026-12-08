import { useState } from 'react';

import { parseClassnames } from '@incloodsolutions/react-toolkit/utilities';

import { CardLayoutComponent } from '@/components/ui/CardLayoutComponent';
import { managedModules, roles } from '@/data/users';
import { useUsersStore } from '@/store/users.store';

/** Pick a role, then tick the modules where it sees and acts on everyone's records. */
export function RoleAccessComponent() {
	const { moduleRoles, toggleModuleRole } = useUsersStore();
	const [role, setRole] = useState('IT support');

	return (
		<CardLayoutComponent variant="accent">
			<div>
				<h2 className="text-[30px] font-normal">What each role manages</h2>
				<p>Everyone can use a module for their own requests.</p>
			</div>
			<div role="group" aria-label="Role" className="flex flex-wrap gap-2">
				{roles.map((name) => (
					<button
						key={name}
						type="button"
						aria-pressed={name === role}
						onClick={() => setRole(name)}
						className={parseClassnames(
							'cursor-pointer rounded-full border border-on-accent px-4 py-2',
							{
								'bg-on-accent text-chip': name === role,
							},
						)}
					>
						{name}
					</button>
				))}
			</div>
			<ul className="flex flex-col gap-2.5">
				{managedModules.map((moduleName) => (
					<li key={moduleName}>
						<label className="flex cursor-pointer items-center justify-between rounded-full bg-chip py-3 pr-5 pl-6 text-on-chip">
							{moduleName}
							<input
								type="checkbox"
								aria-label={`${role} manages ${moduleName}`}
								checked={moduleRoles[moduleName]?.includes(role) ?? false}
								onChange={() => toggleModuleRole(moduleName, role)}
								className="size-6 accent-on-accent scheme-light"
							/>
						</label>
					</li>
				))}
			</ul>
		</CardLayoutComponent>
	);
}
