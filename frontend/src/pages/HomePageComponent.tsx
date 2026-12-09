import { Link } from 'react-router';

import { ActiveItemsComponent } from '@/components/home/ActiveItemsComponent';
import { GuidelineTileComponent } from '@/components/home/GuidelineTileComponent';
import { HelpSearchComponent } from '@/components/home/HelpSearchComponent';
import { HomeListComponent } from '@/components/home/HomeListComponent';
import { HomeSectionLayoutComponent } from '@/components/home/HomeSectionLayoutComponent';
import { MyLearningComponent } from '@/components/home/MyLearningComponent';
import { MyTicketsComponent } from '@/components/home/MyTicketsComponent';
import { NewsCarouselComponent } from '@/components/home/NewsCarouselComponent';
import { ButtonComponent } from '@/components/ui/ButtonComponent';
import { ButtonLinkComponent } from '@/components/ui/ButtonLinkComponent';
import { PageHeaderComponent } from '@/components/ui/PageHeaderComponent';
import { dummyEvents, dummyGuidelines, dummyOutToday } from '@/data/home';
import { dummyNews } from '@/data/news';
import { DefinedUserPermissions } from '@/data/permissions';
import { formatDate } from '@/lib/format';
import { notifyNotConnected } from '@/lib/not-connected';
import { useAssetsStore } from '@/store/assets.store';
import { useCanView, useCurrentUser } from '@/store/auth.store';
import { useUsersStore } from '@/store/users.store';

/** Newest first, so Home always leads with the latest. */
const latestNews = [...dummyNews].sort((a, b) => b.date.localeCompare(a.date));

export function HomePageComponent() {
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

	return (
		<>
			<PageHeaderComponent
				title={`Good morning, ${currentUser.firstName}`}
				actionLabel={canRaise ? 'New ticket' : undefined}
				actionTo="/help-desk?new=task"
			>
				{canRequestLeave && (
					<ButtonLinkComponent to="/hr">Request leave</ButtonLinkComponent>
				)}
				{canClaim && (
					<ButtonLinkComponent to="/expenses">
						Claim an expense
					</ButtonLinkComponent>
				)}
			</PageHeaderComponent>

			<div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
				<NewsCarouselComponent news={latestNews.slice(0, 3)} />
				<div className="flex flex-col gap-5">
					{dummyGuidelines.slice(0, 2).map((guideline) => (
						<GuidelineTileComponent key={guideline.id} guideline={guideline} />
					))}
				</div>
			</div>

			<div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
				<div className="flex min-w-0 flex-col gap-5">
					<HelpSearchComponent guidelines={dummyGuidelines} />
					{canSeeTickets && <MyTicketsComponent />}
					<MyLearningComponent />
					<HomeSectionLayoutComponent title="Latest news" to="/news">
						<ul className="flex flex-col divide-y divide-rule">
							{latestNews.slice(0, 5).map((story) => (
								<li key={story.id}>
									<Link
										to={`/news/${story.id}`}
										className="flex w-full cursor-pointer flex-col py-3 text-left hover:text-link"
									>
										<span className="text-[17px]">{story.title}</span>
										<span className="text-[13px] text-mute">
											{story.author} · {formatDate(story.date)}
										</span>
									</Link>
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
		</>
	);
}
