import { useState } from 'react';
import { useNavigate } from 'react-router';

import { ActiveItemsComponent } from '@/components/home/ActiveItemsComponent';
import { GuidelineTileComponent } from '@/components/home/GuidelineTileComponent';
import { HelpSearchComponent } from '@/components/home/HelpSearchComponent';
import { HomeListComponent } from '@/components/home/HomeListComponent';
import { HomeSectionLayoutComponent } from '@/components/home/HomeSectionLayoutComponent';
import { MyLearningComponent } from '@/components/home/MyLearningComponent';
import { MyTicketsComponent } from '@/components/home/MyTicketsComponent';
import { PostCarouselComponent } from '@/components/home/PostCarouselComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { DialogLayoutComponent } from '@/components/ui/DialogLayoutComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import {
	dummyEvents,
	dummyGuidelines,
	dummyOutToday,
	dummyPosts,
} from '@/data/home';
import { DefinedUserPermissions } from '@/data/permissions';
import { formatDate } from '@/lib/format';
import { notifyNotConnected } from '@/lib/not-connected';
import { useAssetsStore } from '@/store/assets.store';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useUsersStore } from '@/store/users.store';

/** What the reading dialog shows: a post or a guideline. */
interface IReading {
	title: string;
	body: string;
	byline: string;
}

export function HomePageComponent() {
	const navigate = useNavigate();
	const currentUser = useCurrentUser();
	const canRaise = useCanView([DefinedUserPermissions.ticket.add]);
	const canSeeTickets = useCanView([DefinedUserPermissions.ticket.view]);
	const canRequestLeave = useCanView([DefinedUserPermissions.leave.add]);
	const canClaim = useCanView([DefinedUserPermissions.expense.add]);
	const assets = useAssetsStore((state) => state.assets);
	const users = useUsersStore((state) => state.users);
	const manager = users.find(
		(user) =>
			user.email ===
			users.find((item) => item.email === currentUser.email)?.managerEmail,
	);
	const team = users.filter((user) => user.managerEmail === currentUser.email);
	const [reading, setReading] = useState<IReading | null>(null);

	const readPost = (post: (typeof dummyPosts)[number]) =>
		setReading({
			title: post.title,
			body: post.body,
			byline: `${post.author}, ${formatDate(post.date)}`,
		});
	const readGuideline = (guideline: (typeof dummyGuidelines)[number]) =>
		setReading({
			title: guideline.title,
			body: guideline.body,
			byline: guideline.owner,
		});

	return (
		<>
			<PageHeaderComponent
				title={`Good morning, ${currentUser.firstName}`}
				actionLabel={canRaise ? 'New ticket' : undefined}
				onAction={() => navigate('/help-desk?new=task')}
			>
				{canRequestLeave && (
					<ButtonComponent onClick={() => navigate('/hr')}>
						Request leave
					</ButtonComponent>
				)}
				{canClaim && (
					<ButtonComponent onClick={() => navigate('/expenses')}>
						Claim an expense
					</ButtonComponent>
				)}
			</PageHeaderComponent>

			<div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
				<PostCarouselComponent posts={dummyPosts} onOpen={readPost} />
				<div className="flex flex-col gap-5">
					{dummyGuidelines.slice(0, 2).map((guideline) => (
						<GuidelineTileComponent
							key={guideline.id}
							guideline={guideline}
							onOpen={readGuideline}
						/>
					))}
				</div>
			</div>

			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
				<div className="flex min-w-0 flex-col gap-5">
					<HelpSearchComponent
						guidelines={dummyGuidelines}
						onOpenGuideline={readGuideline}
					/>
					{canSeeTickets && <MyTicketsComponent />}
					<MyLearningComponent />
					<HomeSectionLayoutComponent title="Latest posts">
						<ul className="flex flex-col divide-y divide-rule">
							{dummyPosts.map((post) => (
								<li key={post.id}>
									<button
										type="button"
										onClick={() => readPost(post)}
										className="flex w-full cursor-pointer flex-col py-3 text-left hover:text-link"
									>
										<span className="text-[17px]">{post.title}</span>
										<span className="text-[13px] text-mute">
											{post.author} · {formatDate(post.date)}
										</span>
									</button>
								</li>
							))}
						</ul>
					</HomeSectionLayoutComponent>
					<HomeSectionLayoutComponent title="Coming up">
						<HomeListComponent
							emptyMessage="Nothing scheduled."
							items={[
								...dummyEvents.map((event) => ({
									key: event.title,
									title: event.title,
									detail: `${formatDate(event.date)} · ${event.detail}`,
								})),
								...dummyOutToday.map((person) => ({
									key: person.name,
									title: person.name,
									detail: `Out today · ${person.reason}`,
								})),
							]}
						/>
					</HomeSectionLayoutComponent>
				</div>

				<div className="flex min-w-0 flex-col gap-5">
					<ActiveItemsComponent />
					<HomeSectionLayoutComponent title="My manager">
						{manager ? (
							<div className="flex flex-wrap items-center justify-between gap-3">
								<span className="flex flex-col">
									<span className="text-lg">{manager.name}</span>
									<span className="text-[13px] text-mute">
										{manager.jobTitle}
									</span>
								</span>
								<ButtonComponent
									onClick={() => notifyNotConnected('Messaging')}
								>
									Message
								</ButtonComponent>
							</div>
						) : (
							<p className="text-mute">No reporting manager set.</p>
						)}
						<h3 className="text-sm text-mute">My team</h3>
						<HomeListComponent
							emptyMessage="No one reports to you."
							items={team.map((person) => ({
								key: person.email,
								title: person.name,
								detail: person.jobTitle,
							}))}
						/>
					</HomeSectionLayoutComponent>
					<HomeSectionLayoutComponent title="My equipment" to="/assets">
						<HomeListComponent
							emptyMessage="Nothing is assigned to you."
							items={assets
								.filter((asset) => asset.holder === currentUser.name)
								.map((asset) => ({
									key: asset.tag,
									title: asset.name,
									detail: asset.tag,
								}))}
						/>
					</HomeSectionLayoutComponent>
				</div>
			</div>

			<DialogLayoutComponent
				title={reading?.title ?? ''}
				isOpen={reading !== null}
				onClose={() => setReading(null)}
			>
				<p className="mb-3 text-sm text-mute">{reading?.byline}</p>
				<p className="leading-relaxed">{reading?.body}</p>
			</DialogLayoutComponent>
		</>
	);
}
