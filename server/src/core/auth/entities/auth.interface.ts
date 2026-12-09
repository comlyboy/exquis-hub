/** What an access token carries. */
export interface UserJwtPayload {
	userId: string;
}

/** What a refresh token carries. It is signed with the same secret as access tokens, so `kind` is what keeps the two apart. */
export interface RefreshJwtPayload {
	userId: string;
	tokenId: string;
	kind: 'refresh';
}
