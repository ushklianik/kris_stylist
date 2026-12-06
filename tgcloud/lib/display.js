/**
 * "@username", or first_name when the user has no username.
 * @param {{ id?: number, first_name: string, username?: string }} user
 * @returns {string}
 */
export function displayName(user) {
  return user.username ? '@' + user.username : user.first_name;
}
