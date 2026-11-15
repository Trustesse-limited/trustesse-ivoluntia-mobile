/**
 * A program link opened while logged out, e.g. an organization's invitation
 * (ivoluntia://programs/123?invite=INV-ABC, decision 33). The route guard sends the user
 * to Login, which would lose the link, so +native-intent keeps it here and the splash
 * opens it right after login.
 */
let pending: string | null = null;

export const setPendingLink = (path: string) => {
  pending = path;
};

/** Returns the saved link once, then forgets it. */
export const takePendingLink = () => {
  const p = pending;
  pending = null;
  return p;
};
